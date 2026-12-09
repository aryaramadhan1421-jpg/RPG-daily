"""Package the shared local Web preview from the app's checked-in assets."""
import argparse
import hashlib
import json
import subprocess
from tempfile import TemporaryDirectory
from pathlib import Path
from html.parser import HTMLParser
import os
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

PROJECT = Path(__file__).resolve().parents[1] / "SystemRPG-Android-Project/SystemRPG-Android"
ASSETS = PROJECT / "app/src/main/assets"
BUNDLER = PROJECT / "tools/BundleAssets.java"


class Entry(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'script' and 'src' in values:
            self.paths.append(values['src'])
        if tag == 'link' and 'href' in values:
            self.paths.append(values['href'])


def verify_entry(assets):
    entry = Entry()
    entry.feed((assets/'index.html').read_text())
    manifest = json.loads((assets/'manifest.json').read_text())
    paths = [*entry.paths, *(item['src'] for item in manifest['icons'])]
    for ref in paths:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        if not (assets/url.path.lstrip('/')).is_file():
            raise FileNotFoundError(ref)


def prepare_offline(assets):
    # Web output only; the Android bundle and its native bridge are unchanged.
    index = assets / "index.html"
    html = index.read_text()
    registration = """<script>if('serviceWorker' in navigator && !window.AndroidBridge){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(e=>console.warn('Offline setup unavailable',e)));}</script>"""
    if '</body>' not in html:
        raise ValueError('Missing body end for Web offline registration')
    index.write_text(html.replace('</body>', registration + '\n</body>', 1))
    files = sorted(file for file in assets.rglob('*') if file.is_file())
    template = (Path(__file__).with_name('web_offline_worker.js')).read_text()
    digest = hashlib.sha256(template.encode())
    paths = []
    for file in files:
        path = file.relative_to(assets).as_posix()
        paths.append(path)
        digest.update(path.encode() + b'\0' + file.read_bytes())
    worker = template.replace('__R344_VERSION__', json.dumps('r344-' + digest.hexdigest()[:20])).replace('__R344_FILES__', json.dumps(paths, ensure_ascii=False))
    (assets / 'sw.js').write_text(worker)


def write_package(assets, output):
    verify_entry(assets)
    output.parent.mkdir(parents=True, exist_ok=True)
    files = sorted(file for file in assets.rglob('*') if file.is_file())
    with ZipFile(output, 'w') as package:
        for file in files:
            entry = ZipInfo(file.relative_to(assets).as_posix(), (1980,1,1,0,0,0))
            package.writestr(entry,file.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(output) as package:
        bad_file = package.testzip()
        if bad_file is not None:
            raise ValueError(f'ZIP verification failed for {bad_file}')
    print(f'{output} | {len(files)} files | {output.stat().st_size} bytes')


def java_command():
    java_home = os.environ.get('JAVA_HOME')
    return str(Path(java_home) / 'bin/java') if java_home else 'java'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--assets', type=Path, default=ASSETS, help='source asset tree with bundle markers')
    args = parser.parse_args()
    with TemporaryDirectory(prefix='rpg-web-assets-') as output:
        prepared = Path(output)
        subprocess.run([java_command(), str(BUNDLER), str(args.assets), str(prepared)], check=True)
        prepare_offline(prepared)
        write_package(prepared, args.output)


if __name__ == '__main__':
    main()
