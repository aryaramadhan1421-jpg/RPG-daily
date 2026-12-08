"""Alternate fresh Chromium contexts to reduce ordering bias in local HTTP startup measurements."""
import argparse
import json
import re
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

from foundation_checks import serve


def trial(browser, url):
    with browser.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Jakarta') as ctx:
        page = ctx.new_page()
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
            return {fcp:performance.getEntriesByName('first-contentful-paint')[0].startTime,
                    domReady:timing.domContentLoadedEventEnd,
                    render:samples.slice(1).reduce((sum,value)=>sum+value,0)/15};
        }''')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('before',type=Path)
    parser.add_argument('after',type=Path)
    parser.add_argument('--browser-executable')
    parser.add_argument('--samples',type=int,default=10)
    args = parser.parse_args()
    before, first_url = serve(args.before)
    after, next_url = serve(args.after)
    try:
        with sync_playwright() as playwright:
            launch = {'executable_path':args.browser_executable} if args.browser_executable else {}
            browser = playwright.chromium.launch(**launch)
            results = {'before':[],'after':[]}
            urls = {'before':first_url,'after':next_url}
            for sample in range(args.samples+1):
                for label in (urls if sample%2 else reversed(urls)):
                    result = trial(browser, urls[label])
                    if sample:
                        results[label].append(result)
            browser.close()
        print(json.dumps({label:{
            'median_ms':{key:round(median(x[key] for x in values),2) for key in values[0]},
            'samples_ms':values,
        } for label,values in results.items()},indent=2))
    finally:
        for server in (before,after):
            server.shutdown()
            server.server_close()


if __name__ == '__main__':
    main()
