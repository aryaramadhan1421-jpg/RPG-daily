import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Prepares the same classic-script and stylesheet bundles for Android and static Web builds. */
public class BundleAssets {
    private static final Pattern STYLESHEET = Pattern.compile("<link rel=\"stylesheet\" href=\"([^\"]+)\">");
    private static final Pattern SCRIPT = Pattern.compile("<script src=\"([^\"]+)\"></script>");
    private static final Pattern CSS_URL = Pattern.compile(
        "url\\(\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s)]+))\\s*\\)", Pattern.CASE_INSENSITIVE
    );

    public static void main(String[] args) throws Exception {
        if (args.length != 2) {
            throw new IllegalArgumentException("Usage: java BundleAssets.java <asset source> <empty output>");
        }

        Path source = Path.of(args[0]).toRealPath();
        Path output = Path.of(args[1]).toAbsolutePath().normalize();
        if (output.startsWith(source) || source.startsWith(output)) {
            throw new IllegalArgumentException("Source and output directories must be separate");
        }
        Files.createDirectories(output);
        try (var entries = Files.list(output)) {
            if (entries.findAny().isPresent()) {
                throw new IllegalArgumentException("Output directory must be empty: " + output);
            }
        }

        Set<Path> bundled = new HashSet<>();
        String html = Files.readString(source.resolve("index.html"));
        html = bundleGroup(source, output, html, bundled, "styles", STYLESHEET, "css");
        html = bundleGroup(source, output, html, bundled, "scripts", SCRIPT, "js");

        // Keep every other asset byte-for-byte, including assets addressed at runtime.
        try (var files = Files.walk(source)) {
            for (Path file : files.filter(Files::isRegularFile).toList()) {
                Path relative = source.relativize(file);
                if (relative.equals(Path.of("index.html")) || bundled.contains(relative)) continue;
                Path destination = output.resolve(relative);
                Files.createDirectories(destination.getParent());
                Files.copy(file, destination);
            }
        }
        Files.writeString(output.resolve("index.html"), html);
    }

    private static String bundleGroup(Path source, Path output, String html, Set<Path> bundled,
                                      String name, Pattern tag, String extension) throws Exception {
        Pattern group = Pattern.compile(
            "(?m)^([ \\t]*)<!-- bundle:" + name + ":start -->\\R([\\s\\S]*?)"
                + "^[ \\t]*<!-- bundle:" + name + ":end -->"
        );
        Matcher marker = group.matcher(html);
        if (!marker.find()) throw new IllegalArgumentException("Missing bundle markers for " + name);

        String indent = marker.group(1);
        StringBuilder content = new StringBuilder();
        for (String line : marker.group(2).lines().map(String::strip).filter(s -> !s.isEmpty()).toList()) {
            Matcher entry = tag.matcher(line);
            if (!entry.matches()) throw new IllegalArgumentException("Unexpected " + name + " entry: " + line);

            String reference = entry.group(1);
            URI target = URI.create(reference);
            if (target.isAbsolute() || target.getAuthority() != null || target.getFragment() != null) {
                throw new IllegalArgumentException("Expected a local asset: " + reference);
            }
            Path relative = Path.of(target.getPath()).normalize();
            if (relative.isAbsolute() || relative.startsWith("..") || !relative.toString().endsWith("." + extension)) {
                throw new IllegalArgumentException("Unexpected input for " + name + ": " + reference);
            }
            if (!bundled.add(relative)) throw new IllegalArgumentException("Repeated bundle input: " + reference);

            String original = Files.readString(source.resolve(relative));
            if (extension.equals("css")) {
                content.append(rebaseStylesheet(original, relative.getParent()));
                content.append('\n');
            } else {
                // Keep top-level declarations in the classic script scope. The
                // separator prevents a leading expression from continuing the prior file.
                if (!content.isEmpty()) content.append("\n;\n");
                content.append(original);
            }
        }
        if (content.isEmpty()) throw new IllegalArgumentException("Empty bundle group for " + name);

        byte[] bytes = content.toString().getBytes(StandardCharsets.UTF_8);
        String digest = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        String assetName = "rpg-startup-" + digest.substring(0, 16) + "." + extension;
        Files.write(output.resolve(assetName), bytes);
        String replacement = indent + (extension.equals("css")
            ? "<link rel=\"stylesheet\" href=\"" + assetName + "\">"
            : "<script src=\"" + assetName + "\"></script>");
        String result = html.substring(0, marker.start()) + replacement + html.substring(marker.end());
        if (group.matcher(result).find()) throw new IllegalArgumentException("Repeated bundle group for " + name);
        return result;
    }

    private static String rebaseStylesheet(String css, Path directory) throws IOException {
        if (directory == null) return css;
        Matcher matcher = CSS_URL.matcher(css);
        StringBuilder rewritten = new StringBuilder();
        while (matcher.find()) {
            String url = matcher.group(1) != null ? matcher.group(1)
                : matcher.group(2) != null ? matcher.group(2) : matcher.group(3);
            if (url.isEmpty() || url.startsWith("/") || url.startsWith("#")
                    || url.matches("^[A-Za-z][A-Za-z0-9+.-]*:[\\s\\S]*")) continue;

            String base = directory.toString().replace('\\', '/');
            URI origin = URI.create("https://assets.invalid/" + base + "/");
            URI rebased = origin.resolve(URI.create(url)).normalize();
            String path = rebased.getRawPath();
            if (path == null || path.startsWith("/../")) {
                throw new IOException("CSS URL escapes the asset root: " + url);
            }
            String href = path.substring(1);
            if (rebased.getRawQuery() != null) href += "?" + rebased.getRawQuery();
            if (rebased.getRawFragment() != null) href += "#" + rebased.getRawFragment();
            matcher.appendReplacement(rewritten, Matcher.quoteReplacement("url(\"" + href + "\")"));
        }
        return matcher.appendTail(rewritten).toString();
    }
}
