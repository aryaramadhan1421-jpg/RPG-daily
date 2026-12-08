"""Package the shared local Web preview from the app's checked-in assets."""
import argparse
import json
import subprocess
from tempfile import TemporaryDirectory
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from inventory import ANDROID, ASSETS, Entry

BUNDLER = ANDROID.parents[2] / "tools" / "BundleAssets.java"


def verify_entry(assets):
    entry = Entry()
    entry.feed((assets/'index.html').read_text())
    manifest = json.loads((assets/'manifest.json').read_text())
    paths = [item['source'] for item in entry.scripts]
    paths += [item['href'] for item in entry.styles]
    paths += [item['src'] for item in manifest['icons']]
    for ref in paths:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        if not (assets/url.path.lstrip('/')).is_file():
            raise FileNotFoundError(ref)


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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--assets', type=Path, default=ASSETS, help='source asset tree with bundle markers')
    args = parser.parse_args()
    with TemporaryDirectory(prefix='rpg-web-assets-') as output:
        prepared = Path(output)
        subprocess.run(['java', str(BUNDLER), str(args.assets), str(prepared)], check=True)
        write_package(prepared, args.output)


if __name__ == '__main__':
    main()
