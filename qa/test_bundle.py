"""Validate the shared build transform and its asset-preservation contract."""
import hashlib
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from inventory import ASSETS
from package_web import BUNDLER, verify_entry


class StartupBundleTest(unittest.TestCase):
    def test_shared_assets_are_deterministic_and_keep_entry_order(self):
        with TemporaryDirectory() as temporary:
            first = Path(temporary) / 'first'
            second = Path(temporary) / 'second'
            for output in (first, second):
                subprocess.run(['java', str(BUNDLER), str(ASSETS), str(output)], check=True)
                verify_entry(output)

            artifacts = {file.relative_to(first).as_posix(): file.read_bytes()
                         for file in first.rglob('*') if file.is_file()}
            self.assertEqual(artifacts, {file.relative_to(second).as_posix(): file.read_bytes()
                                        for file in second.rglob('*') if file.is_file()})

            source_html = (ASSETS/'index.html').read_text()
            shipped_html = artifacts['index.html'].decode()
            members = {'index.html'}
            restored_html = shipped_html
            for group, ext, attr in [('scripts','js','src'), ('styles','css','href')]:
                name, = [name for name in artifacts if re.fullmatch(rf'rpg-startup-[a-f0-9]{{16}}\.{ext}',name)]
                self.assertIn(hashlib.sha256(artifacts[name]).hexdigest()[:16],name)
                match = re.search(rf'(?m)^ +<!-- bundle:{group}:start -->[\s\S]+?^ +<!-- bundle:{group}:end -->',source_html)
                paths = [url.split('?')[0] for url in re.findall(rf'{attr}="([^"]+)"',match[0])]
                members.update(paths)
                content = artifacts[name].decode()
                sources = [(ASSETS/path).read_text() for path in paths]
                if ext == 'js':
                    self.assertEqual(content, '\n;\n'.join(sources))
                    for path, script in zip(paths, sources, strict=True):
                        start = re.sub(r'\A(?:\s+|//[^\n]*|/\*[\s\S]*?\*/)*', '', script)
                        self.assertNotRegex(start, r"""^['"]use strict['"]""", path)
                        self.assertNotIn('document.currentScript', script, path)
                else:
                    expected = ''.join(text.replace('url("../fonts/', 'url("fonts/')+'\n' for text in sources)
                    self.assertEqual(content,expected)
                runtime_tag = f'<script src="{name}"></script>' if ext=='js' else f'<link rel="stylesheet" href="{name}">'
                self.assertEqual(restored_html.count(runtime_tag),1)
                restored_html = restored_html.replace(f'    {runtime_tag}',match[0])
            self.assertEqual(restored_html,source_html)

            source = {file.relative_to(ASSETS).as_posix(): file.read_bytes()
                      for file in ASSETS.rglob('*') if file.is_file()}
            unchanged = {name for name in source if name not in members}
            self.assertEqual(set(artifacts)-unchanged,
                             {'index.html', *(name for name in artifacts if name.startswith('rpg-startup-'))})
            for name in unchanged:
                self.assertEqual(source[name],artifacts[name],name)


if __name__ == '__main__':
    unittest.main()
