package com.systemrpg.productivity.discipline;
/** Shared, Android-independent mapping of host theme/font preferences. */
final class NativeAppearance {
    private NativeAppearance() {}
    static String color(String value) {
        if (value == null) return null;
        String v = value.trim();
        if (v.matches("#[0-9a-fA-F]{3}")) return "#" + v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3);
        if (v.matches("#[0-9a-fA-F]{6}")) return v;
        // CSS #RGBA / #RRGGBBAA -> Android #AARRGGBB.
        if (v.matches("#[0-9a-fA-F]{4}")) return "#"+v.charAt(4)+v.charAt(4)+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3);
        if (v.matches("#[0-9a-fA-F]{8}")) return "#"+v.substring(7,9)+v.substring(1,7);
        return null;
    }
    static String font(String family, boolean heading) {
        if ("cyber".equals(family)||"hunter".equals(family)) return "outfit";
        if (heading && ("tactical".equals(family)||"techno".equals(family))) return "monospace";
        if (heading && "elegant".equals(family)) return "serif";
        return "sans-serif";
    }
}
