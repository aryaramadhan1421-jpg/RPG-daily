"""Package the shared local Web preview from the app's checked-in assets."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from inventory import ASSETS, Entry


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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--assets', type=Path, default=ASSETS)
    args = parser.parse_args()
    verify_entry(args.assets)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    files = sorted(file for file in args.assets.rglob('*') if file.is_file())
    with ZipFile(args.output,'w') as package:
        for file in files:
            entry = ZipInfo(file.relative_to(args.assets).as_posix(), (1980,1,1,0,0,0))
            package.writestr(entry,file.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(args.output) as package:
        assert package.testzip() is None
    print(f'{args.output} | {len(files)} files | {args.output.stat().st_size} bytes')


if __name__ == '__main__':
    main()
