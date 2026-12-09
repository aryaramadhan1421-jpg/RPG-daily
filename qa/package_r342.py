"""Build the two R342 delivery ZIPs from the committed application files."""
import argparse
import io
from pathlib import Path
import subprocess
import zipfile

ANDROID = 'SystemRPG-Android-Project/SystemRPG-Android'
ASSETS = f'{ANDROID}/app/src/main/assets'
BASELINE = '56901d14366a1f93c8b9b6aeef8b9befee0d5cc1'


def git(*args):
    return subprocess.check_output(['git', *args])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    parser.add_argument('--base', default=BASELINE)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)

    base = git('rev-parse', '--verify', args.base).decode().strip()
    head = git('rev-parse', 'HEAD').decode().strip()
    changed = git('diff', '--name-only', '--diff-filter=ACMRT', '-z',
                  base, head, '--', ANDROID).decode().split('\0')
    deleted = git('diff', '--name-only', '--diff-filter=D', '-z',
                  base, head, '--', ANDROID).decode().split('\0')
    with zipfile.ZipFile(args.output / 'SYSTEM-RPG-R342-Android-Incremental.zip', 'w',
                         compression=zipfile.ZIP_DEFLATED) as archive:
        for path in filter(None, changed):
            archive.writestr(path, git('show', f'{head}:{path}'))
        note = (
            f'SYSTEM RPG R342\nBaseline R341: {base}\nR342 commit: {head}\n\n'
            'Ekstrak di root checkout R341, timpa file dengan path yang sama.\n'
            'Build dengan proyek Android yang sudah ada. Gunakan signing key rilis yang sama untuk update APK.\n'
        )
        removed = list(filter(None, deleted))
        if removed:
            note += '\nHapus file berikut dari checkout R341:\n' + '\n'.join(removed) + '\n'
        archive.writestr('README-R342-Android.txt', note)
    with zipfile.ZipFile(io.BytesIO(git('archive', '--format=zip', f'{head}:{ASSETS}'))) as web:
        assert 'index.html' in web.namelist() and web.testzip() is None
        path = args.output / 'SYSTEM-RPG-R342-Web-Netlify.zip'
        path.write_bytes(web.fp.getvalue())


if __name__ == '__main__':
    main()
