"""Chromium checks of deterministic gameplay, a JSON round-trip, and visual parity."""
import argparse
from base64 import b64encode
import functools
import http.server
import json
from datetime import datetime, timezone
from pathlib import Path
import threading

from playwright.sync_api import expect, sync_playwright

import run_qa as qa

THEMES = ('cyber', 'crimson', 'cobalt', 'solar', 'cursed', 'emerald', 'monarch')
SCALES = ('small', 'normal', 'large')
TABS = ('status', 'quests', 'dungeon', 'shop', 'treasury')
FIXED_TIME = datetime(2026, 12, 8, 5, 0, tzinfo=timezone.utc)
JOURNAL_KEY = 'system_rpg_v6_journal'
PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII='
PDF = b"%PDF-1.4\n1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj\n2 0 obj <</Type /Pages /Count 0 /Kids []>> endobj\n%%EOF\n"


def serve(root):
    server = http.server.ThreadingHTTPServer(
        ('127.0.0.1', 0), functools.partial(qa.QuietServer, directory=str(root))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f'http://127.0.0.1:{server.server_port}/index.html'


def open_fixture(browser, profile, url, report, downloads=False):
    label, width, height, lang, scale = profile
    ctx = browser.new_context(
        viewport={'width': width, 'height': height}, timezone_id='Asia/Jakarta',
        locale={'en':'en-US', 'id':'id-ID', 'ja':'ja-JP'}[lang],
        reduced_motion='reduce', accept_downloads=downloads,
    )
    ctx.route('**/*', lambda route: route.continue_() if route.request.url.startswith(
        ('http://127.0.0.1:', 'blob:', 'data:')
    ) else route.abort())
    ctx.add_init_script('''(() => {
        let seed = 42;
        Math.random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2**32);
    })();''')
    page = ctx.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.clock.set_fixed_time(FIXED_TIME)
    qa.open_page(page, url, report)
    qa.register(page, lang, report)
    qa.seed(page, lang, scale)
    assert not errors, (label, errors)
    return ctx, page, errors


def game_rules(browser, url, report):
    with browser.new_context(timezone_id='Asia/Jakarta') as ctx:
        page = ctx.new_page()
        page.clock.set_fixed_time(FIXED_TIME)
        page.goto(url)
        outcomes = page.evaluate('''() => ({
            hp: [0,.49,.5,.69,.70,.79,.80,.89,.90,.99,1].map(r=>evaluateDailyTier(r,100).rawDamage),
            xp: [1,9,10,24,25,49,50].map(getRequiredXP),
            defaultThreshold: getStreakThresholdPct(),
            freezeWeek: v97FreezeWeek('2026-12-13'),
            nextFreezeWeek: v97FreezeWeek('2026-12-14'),
            weeklyLimit: V97_FREEZE_WEEKLY_LIMIT,
            deathGold: [1,2,3].map(count=>deathGoldLoss(10000,count)),
        })''')
        assert outcomes == {
            'hp':[25,25,20,20,15,15,10,10,5,5,0],
            'xp':[970,8919,10314,35957,38156,102191,105273],
            'defaultThreshold':70, 'freezeWeek':'2026-12-07',
            'nextFreezeWeek':'2026-12-14', 'weeklyLimit':2, 'deathGold':[500,1000,1500],
        }, outcomes
        legacy = page.evaluate('''key => {
            const state = structuredClone(gameState);
            state.player.name = 'Synthetic legacy';
            delete state.streakThresholdPct;
            delete state.activeDayThresholdPct;
            localStorage.setItem(key, JSON.stringify(state));
            const missing = loadState();
            state.streakThresholdPct = 76;
            state.activeDayThresholdPct = 72;
            localStorage.setItem(key, JSON.stringify(state));
            const configured = loadState();
            return [missing.player.name, missing.streakThresholdPct, missing.activeDayThresholdPct,
                    configured.streakThresholdPct, configured.activeDayThresholdPct];
        }''', qa.KEY)
        assert legacy == ['Synthetic legacy',80,80,76,72], legacy
    (report/'gameplay.json').write_text(json.dumps({'rules':outcomes,'legacy':legacy},indent=2))


def seed_media(page):
    page.evaluate("""async ([journalKey, photo, pdf]) => {
        const store = {'2026-12-08': {photos: [{id:'synthetic-photo', caption:'QA'}]}};
        localStorage.setItem(journalKey,JSON.stringify(store));
        await V85Journal.restorePhotos({[journalKey]:JSON.stringify(store)},{'synthetic-photo':photo});
        const bytes = Uint8Array.from(atob(pdf), character=>character.charCodeAt(0));
        await grimoireRestoreBackup({
            version:1,
            books:[{key:'synthetic-book',name:'Fixture.pdf',page:1,totalPages:1,marks:[1],
                    updatedAt:1,size:bytes.length,cover:''}],
            files:[{key:'synthetic-book',data:pdf}]
        });
    }""",[JOURNAL_KEY,PHOTO,b64encode(PDF).decode()])


def remove_fixture_media(page):
    page.evaluate("""async journalKey => {
        localStorage.removeItem(journalKey);
        await grimoireTransaction(['books','files'],'readwrite',tx=>{
            tx.objectStore('books').delete('synthetic-book');
            tx.objectStore('files').delete('synthetic-book');
        });
        await new Promise((resolve,reject)=>{
            const request=indexedDB.open('system-rpg-journal-v85',1);
            request.onerror=()=>reject(request.error);
            request.onsuccess=()=>{
                const db=request.result;
                const tx=db.transaction('photos','readwrite');
                tx.objectStore('photos').delete('synthetic-photo');
                tx.oncomplete=()=>{db.close();resolve();};
                tx.onabort=tx.onerror=()=>{db.close();reject(tx.error);};
            };
        });
    }""",JOURNAL_KEY)


def backup_roundtrip(browser, url, report):
    ctx, page, errors = open_fixture(browser, qa.PROFILES[0], url, report, downloads=True)
    try:
        before = page.evaluate('''() => {
            v94SetAppearance('emerald','light');
            return {name:gameState.player.name,gold:gameState.player.gold,ids:gameState.quests.map(q=>q.id)};
        }''')
        seed_media(page)
        qa.drawer_route(page,'backup')
        page.locator('#daily-backup-now').click()
        with page.expect_download() as started:
            page.locator('[data-backup-label="export"]').click()
        payload = started.value.path().read_bytes()
        exported = json.loads(payload)
        assert exported['format'] == 'system-rpg-v6-backup'
        assert exported['journalMedia']['synthetic-photo'] == PHOTO
        assert exported['grimoireMedia']['files'] == [{'key':'synthetic-book','data':b64encode(PDF).decode()}]
        remove_fixture_media(page)
        page.evaluate('''() => {
            gameState.player.name = 'Mutation after export';
            gameState.player.gold = 842;
            if (saveState() !== true) throw Error('Fixture write failed');
        }''')
        with page.expect_navigation(wait_until='domcontentloaded'):
            page.locator('#sysrpg-backup-import').set_input_files(
                {'name':'synthetic.json','mimeType':'application/json','buffer':payload}
            )
            page.locator('#sysrpg-save-overlay').get_by_role('button', name='YES, CONTINUE', exact=True).click()
        qa.dismiss_install(page)
        qa.unlock(page)
        qa.dismiss(page)
        expect(page.locator('#player-name-display')).to_have_text(before['name'])
        restored = page.evaluate('''() => ({
            name:gameState.player.name,gold:gameState.player.gold,ids:gameState.quests.map(q=>q.id),
            theme:gameState.uiTheme,mode:gameState.uiMode
        })''')
        assert restored == {**before,'theme':'emerald','mode':'light'}, restored
        media = page.evaluate('''async journalKey => ({
            journal: await V85Journal.backupPhotos({[journalKey]:localStorage.getItem(journalKey)}),
            pdf: await grimoireCaptureBackup(true)
        })''', JOURNAL_KEY)
        assert media['journal'] == exported['journalMedia']
        assert media['pdf']['files'] == exported['grimoireMedia']['files']
        assert media['pdf']['books'][0]['marks'] == [1]
        assert not errors, errors
        (report/'backup.json').write_text(json.dumps({
            'format':'system-rpg-v6-backup','restored':restored,'restoredPhotoAndPdf':True,
        },indent=2))
    finally:
        ctx.close()


def mock_android_bridge(browser, url, report):
    # Chromium over local HTTP with Android interface stubs.
    with browser.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Jakarta') as ctx:
        ctx.add_init_script("""(() => {
            window.bridgeCalls = [];
            window.AndroidBridge = {
                skipNotesAwakeningAudio: () => false,
                loadAutoBackup: () => '',
                startFingerprintScanning: () => bridgeCalls.push('scan:start'),
                stopFingerprintScanning: () => bridgeCalls.push('scan:stop'),
                hapticFeedback: () => {},
                saveAutoBackup: raw => bridgeCalls.push(['save', JSON.parse(raw).player.name])
            };
        })();""")
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.clock.set_fixed_time(FIXED_TIME)
        page.goto(url,wait_until='domcontentloaded')
        assert page.evaluate("""() => typeof gameState === 'object' &&
            ['rpgFingerprintLifecycle','requestFirstNotificationPermission','systemReaderBack','rpgOpenQuickNotes',
             'sysrpgExportBackup'].every(name => typeof window[name] === 'function') &&
            typeof window.R3Surfaces.resume === 'function' &&
            typeof window.V96.openWidget === 'function'""")
        page.evaluate("window.rpgFingerprintLifecycle(false,true)")
        assert not page.evaluate("fpNativeForeground")
        page.evaluate("window.rpgFingerprintLifecycle(true,true);window.R3Surfaces.resume()")
        assert page.evaluate("fpNativeForeground")
        qa.dismiss_install(page)
        qa.unlock(page)
        evidence = report/'mock-android-bridge'
        evidence.mkdir(exist_ok=True)
        qa.register(page,'en',evidence)
        qa.seed(page,'en','normal')
        qa.drawer_route(page,'backup')
        expect(page.locator('#font-settings-modal')).to_be_visible()
        assert page.evaluate("window.systemReaderBack()")
        expect(page.locator('#font-settings-modal')).to_be_hidden()
        calls = page.evaluate('window.bridgeCalls')
        assert calls.count('scan:start')==calls.count('scan:stop')==1, calls
        assert ['save','QA Hunter'] in calls, calls
        assert not errors,errors
        (report/'mock-android-bridge.json').write_text(json.dumps({
            'runtime':'Chromium local HTTP with stubbed AndroidBridge',
            'fingerprintLifecycle':True, 'nativeBackCallback':True, 'saveBridge':True,
        },indent=2))


def visual_samples(browser, url, report):
    largest_overflow = 0
    for profile in qa.PROFILES:
        profile_report = report/profile[0]
        profile_report.mkdir(parents=True, exist_ok=True)
        ctx, page, errors = open_fixture(browser, profile, url, profile_report)
        try:
            page.evaluate('document.fonts.ready')
            for index, theme in enumerate(THEMES):
                for mode_index, mode in enumerate(('dark','light')):
                    scale = SCALES[(index*2+mode_index)%len(SCALES)]
                    page.evaluate('''([theme,mode,scale]) => {
                        if (v94SetAppearance(theme,mode) !== true) throw Error('Theme save failed');
                        setAppFontScale(scale);
                    }''', [theme,mode,scale])
                    expect(page.locator('html')).to_have_attribute('data-theme',theme)
                    expect(page.locator('html')).to_have_attribute('data-mode',mode)
                    expect(page.locator('html')).to_have_css('font-size',{'small':'14.25px','normal':'15px','large':'15.75px'}[scale])
                    tab = TABS[index%len(TABS)]
                    qa.tab(page,tab)
                    overflow = page.evaluate('document.documentElement.scrollWidth - innerWidth')
                    largest_overflow = max(largest_overflow, overflow)
                    assert overflow <= 4, (profile[0],theme,mode,tab,overflow)
                    page.screenshot(path=str(profile_report/f'{theme}-{mode}-{scale}-{tab}.png'),animations='disabled')
            assert not errors, errors
        finally:
            ctx.close()
    return largest_overflow


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--assets', type=Path, default=qa.ASSETS)
    parser.add_argument('--report', type=Path, required=True)
    parser.add_argument('--browser-executable')
    parser.add_argument('--visual', action='store_true')
    args = parser.parse_args()
    args.report.mkdir(parents=True, exist_ok=True)
    server, url = serve(args.assets)
    try:
        with sync_playwright() as playwright:
            launch = {'executable_path':args.browser_executable} if args.browser_executable else {}
            browser = playwright.chromium.launch(**launch)
            game_rules(browser,url,args.report)
            backup_roundtrip(browser,url,args.report)
            mock_android_bridge(browser,url,args.report)
            print('PASS gameplay, legacy normalization, JSON round-trip and mocked AndroidBridge',flush=True)
            if args.visual:
                print(f'PASS 42 viewport/palette/font screenshots; maximum document overflow {visual_samples(browser,url,args.report)} px',flush=True)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
