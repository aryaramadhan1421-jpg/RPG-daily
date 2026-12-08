"""Alternate fresh Chromium contexts to reduce ordering bias in local HTTP startup measurements."""
import argparse
import json
import re
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

from foundation_checks import FIXED_TIME, serve


def trial(browser, url):
    with browser.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Jakarta') as ctx:
        ctx.add_init_script("""(() => {
            let seed = 42;
            Math.random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2**32);
        })();""")
        page = ctx.new_page()
        page.clock.set_fixed_time(FIXED_TIME)
        # Block only remote traffic. Intercepting each localhost file adds
        # automation overhead to the candidate's additional module requests.
        page.route(re.compile(r'^https?://(?!127\.0\.0\.1:)'), lambda route: route.abort())
        page.goto(url, wait_until='load')
        page.wait_for_function('''() => typeof gameState !== 'undefined' && !!window.R3Surfaces &&
            performance.getEntriesByName('first-contentful-paint').length > 0''')
        return page.evaluate('''() => {
            const timing = performance.getEntriesByType('navigation')[0];
            const samples = Array.from({length:16}, () => {
                const start = performance.now();
                renderAll();
                return performance.now() - start;
            });
            const startup = performance.getEntriesByType('resource')
                .filter(item => item.responseEnd <= timing.domContentLoadedEventEnd);
            return {fcp:performance.getEntriesByName('first-contentful-paint')[0].startTime,
                    domReady:timing.domContentLoadedEventEnd,
                    render:samples.slice(1).reduce((sum,value)=>sum+value,0)/15,
                    scripts:startup.filter(item => item.initiatorType==='script').length,
                    styles:startup.filter(item => item.initiatorType==='link' && new URL(item.name).pathname.endsWith('.css')).length};
        }''')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('before',type=Path)
    parser.add_argument('after',type=Path)
    parser.add_argument('--reference',type=Path,help='interleave a third asset tree in the same run')
    parser.add_argument('--browser-executable')
    parser.add_argument('--samples',type=int,default=10)
    args = parser.parse_args()
    if args.samples < 1:
        parser.error('--samples must be positive')
    roots = {'before':args.before,'after':args.after}
    if args.reference:
        roots['reference'] = args.reference
    servers = {}
    try:
        for label, root in roots.items():
            servers[label] = serve(root)
        with sync_playwright() as playwright:
            launch = {'executable_path':args.browser_executable} if args.browser_executable else {}
            browser = playwright.chromium.launch(**launch)
            results = {label:[] for label in servers}
            labels = list(servers)
            for sample in range(args.samples+1):
                offset = sample % len(labels)
                for label in labels[offset:] + labels[:offset]:
                    result = trial(browser, servers[label][1])
                    if sample:
                        results[label].append(result)
            browser.close()
        print(json.dumps({label:{
            'median_ms':{key:round(median(x[key] for x in values),2) for key in ('fcp','domReady','render')},
            'median_startup_requests':{key:median(x[key] for x in values) for key in ('scripts','styles')},
            'samples':values,
        } for label,values in results.items()},indent=2))
    finally:
        for server, _ in servers.values():
            server.shutdown()
            server.server_close()


if __name__ == '__main__':
    main()
