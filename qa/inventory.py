"""Print an index of inline handlers, listeners, storage and Android bridge symbols."""
from collections import defaultdict
from html.parser import HTMLParser
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
ANDROID = ROOT / 'SystemRPG-Android-Project/SystemRPG-Android/app/src/main'
ASSETS = ANDROID / 'assets'

PATTERNS = {
    'listeners': r"""\baddEventListener\(\s*['"]([\w:-]+)['"]""",
    'assigned_handlers': r'\.on([a-z][a-z0-9_]+)\s*=(?!=)',
    'storage_literals': r"""(?:localStorage|sessionStorage|indexedDB)\.(?:getItem|setItem|removeItem|open)\(\s*['"]([^'"]+)['"]""",
    'storage_aliases': r"""\b(?:localStorage|sessionStorage|indexedDB)\.(?:getItem|setItem|removeItem|open)\(\s*([A-Za-z_$][\w.$]*)""",
    'bridge_calls': r'\b(?:AndroidBridge|AndroidBackground|SystemWidget)(?:(?:\?\.)|\.)([A-Za-z_$][\w$]*)',
}
BRIDGE = re.compile(r'@JavascriptInterface\s*(?:[\w]+\s+)*fun\s+(\w+)')


class Entry(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.styles = []
        self.handlers = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        line, _ = self.getpos()
        if tag == 'script' and attrs.get('src'):
            self.scripts.append({'line':line,'source':attrs['src']})
        if tag == 'link' and attrs.get('rel') == 'stylesheet':
            self.styles.append({'line':line,'href':attrs['href']})
        for key, value in attributes:
            if key.startswith('on'):
                self.handlers.append({'line':line,'event':key,'tag':tag,'id':attrs.get('id'),'code':value})


def symbols():
    found = {group:defaultdict(list) for group in PATTERNS}
    for file in sorted(ASSETS.rglob('*.js')):
        ref = str(file.relative_to(ASSETS))
        for line_number, line in enumerate(file.read_text().splitlines(), start=1):
            for group, pattern in PATTERNS.items():
                for name in re.findall(pattern,line):
                    pointer = f'{ref}:{line_number}'
                    if not found[group][name] or found[group][name][-1] != pointer:
                        found[group][name].append(pointer)
    return found


def main():
    entry = Entry()
    entry.feed((ASSETS/'index.html').read_text())
    bridges = []
    for file in sorted(ANDROID.rglob('*.kt')):
        code = file.read_text()
        for match in BRIDGE.finditer(code):
            line = code.count('\n',0,match.start()) + 1
            bridges.append({'method':match.group(1),'location':f'{file.relative_to(ANDROID)}:{line}'})
    report = {
        'entry_scripts':entry.scripts, 'stylesheets':entry.styles, 'html_handlers':entry.handlers,
        'javascript_interfaces':bridges, **symbols()
    }
    print(json.dumps(report,ensure_ascii=False,indent=2))


if __name__ == '__main__':
    main()
