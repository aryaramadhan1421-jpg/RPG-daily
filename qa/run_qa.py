"""SYSTEM RPG browser QA. No changes to the app, repo or user profile."""
import argparse, functools, html, http.server, json, os, re, threading, time, traceback
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'
REPORT = ROOT / 'qa-report'
URL = 'https://system-rpg.netlify.app/'
PROFILES = [('desktop-en',1366,768,'en','normal'), ('small-id',320,640,'id','small'), ('mobile-ja',412,915,'ja','large')]
RESULTS=[]
KEY='system_rpg_productivity_offline_v2'

class QuietServer(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

def shot(p, name):
    p.screenshot(path=str(name), animations='disabled', timeout=8000)

def dismiss(p):
    for _ in range(4):
        for sel in ['#sft-skip','#v7-motivation-start','#web-install-dismiss']:
            x=p.locator(sel).first
            if x.is_visible(): x.click(timeout=3000)
        p.wait_for_timeout(180)

def unlock(p):
    pad=p.locator('#btn-fingerprint-auth')
    expect(pad).to_be_visible(timeout=12000)
    pad.scroll_into_view_if_needed()
    b=pad.bounding_box(); assert b, 'Fingerprint has no bounding box'
    p.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
    p.mouse.down(); p.wait_for_timeout(1150); p.mouse.up()
    expect(p.locator('#system-splash-screen')).to_be_hidden(timeout=12000)

def open_page(p,url):
    r=p.goto(url,wait_until='domcontentloaded',timeout=30000)
    assert r and r.ok, f'HTTP response: {r.status if r else "none"}'
    unlock(p)

def tab(p,k):
    p.locator('#nav-'+k).click(); dismiss(p)
    expect(p.locator('#tab-'+k)).to_be_visible()

def persisted(p,key):
    return p.evaluate('(k)=>JSON.parse(localStorage.getItem(k)||"null")',key)

def seed(p,lang,scale):
    # Explicit synthetic fixture; not a UI test of settings or a real hunter account.
    p.evaluate('''([lang,scale])=>{
      gameState.contextTutorialTabs={status:true,quests:true,dungeon:true,shop:true,treasury:true};
      delete gameState.firstTutorialPendingRC3;
      localStorage.setItem('sysrpg_tutorial_v2','true');
      setAppLanguage(lang,true);setAppFontScale(scale);saveState();
    }''',[lang,scale])

def register(p,lang,out):
    reg=p.locator('#hunter-registration')
    expect(reg).to_be_visible(timeout=12000)
    shot(p,out/'registration.png')
    p.locator('#hr-name').fill('QA Hunter')
    p.locator('#hr-lang').select_option(lang)
    p.locator('#hr-begin').click()
    expect(reg).to_be_hidden(timeout=10000)
    expect(p.locator('#player-name-display')).to_have_text('QA Hunter')
    # Record the first tutorial if offered; do not claim full tutorial coverage.
    p.wait_for_timeout(1700)
    if p.locator('#sft-next').is_visible():
        shot(p,out/'tutorial-first.png');p.locator('#sft-next').click()
        shot(p,out/'tutorial-next.png')
    dismiss(p)
    shot(p,out/'status.png')

def layout(p,sel):
    # Heuristic, not a pixel-perfect comparison; report only document/visible panel horizontal overflow.
    return p.locator(sel).evaluate('''el=>({width:el.clientWidth,scroll:el.scrollWidth,overflow:Math.max(0,el.scrollWidth-el.clientWidth)})''')

def nav_case(p,out):
    metrics={}
    for k in ['status','quests','dungeon','shop','treasury']:
        tab(p,k);p.evaluate('window.scrollTo(0,0)');shot(p,out/f'{k}.png')
        metrics[k]={'document':layout(p,'html'),'panel':layout(p,'#tab-'+k)}
    (out/'layout.json').write_text(json.dumps(metrics,indent=2))
    bad=[k for k,m in metrics.items() if m['document']['overflow']>4]
    assert not bad, f'Horizontal page overflow: {bad}'

def quest_case(p,out):
    tab(p,'quests')
    p.locator('#tab-quests button[onclick="toggleQuestForm()"]').first.click()
    expect(p.locator('#quest-form')).to_be_visible()
    p.locator('#q-title').fill('QA Reading Quest')
    shot(p,out/'quest-form.png')
    p.locator('#quest-form button[type=submit]').click()
    expect(p.locator('#quest-form')).to_be_hidden()
    p.locator('#quest-search-input').fill('QA Reading Quest')
    expect(p.locator('#quest-list')).to_contain_text('QA Reading Quest')
    s=persisted(p,KEY); assert any(q['title']=='QA Reading Quest' for q in s['quests'])
    shot(p,out/'quest-created.png')
    q=next(q for q in s['quests'] if q['title']=='QA Reading Quest')
    complete=p.locator(f'button[onclick="toggleQuest(\'{q["id"]}\')"]')
    expect(complete).to_be_enabled();complete.click()
    shot(p,out/'quest-completed.png')
    assert p.evaluate('(id)=>gameState.quests.find(q=>q.id===id)?.completed===true',q['id']), 'Quest completion not reflected in state'

def shop_case(p,out):
    # Fixtures ensure both insufficient and sufficient paths without grinding or spending real data.
    p.evaluate('''()=>{gameState.player.gold=0;gameState.player.shields=0;saveState();renderAll()}''')
    tab(p,'shop')
    fold=p.locator('details[data-base-shop=survival]')
    if not fold.evaluate('e=>e.open'):fold.locator('summary').click()
    card=p.locator('.ec-freeze-card'); expect(card).to_be_visible()
    buy=card.locator('button.ec-buy-original'); expect(buy).to_be_visible()
    # aria-disabled is used for insufficient funds; a real pointer click must still reach the old toast.
    buy.scroll_into_view_if_needed(); b=buy.bounding_box(); assert b
    p.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
    expect(p.locator('#floating-container')).to_contain_text(re.compile('Gold tidak mencukupi|Not enough Gold|ゴールドが不足'),timeout=2500)
    assert persisted(p,KEY)['player']['gold']==0
    shot(p,out/'shop-insufficient.png')
    p.wait_for_timeout(2000)
    p.evaluate('''()=>{gameState.player.gold=10000;saveState();renderAll()}''')
    buy.click(); p.wait_for_timeout(300)
    s=persisted(p,KEY)['player']; assert s['shields']==1 and s['gold']<10000, 'Freeze purchase not saved'
    shot(p,out/'shop-purchased.png')

def notes_case(p,out):
    tab(p,'status');p.locator('#ref-notes-entry button').click()
    d=p.locator('#unified-notes');expect(d).to_be_visible()
    opt=d.locator('.unified-note-header button[aria-expanded]')
    before=d.locator('.writing-scroll').bounding_box();opt.click()
    expect(d.locator('.ec-notes-popup')).to_be_visible()
    after=d.locator('.writing-scroll').bounding_box()
    shot(p,out/'notes-menu.png')
    assert before and after and abs(before['y']-after['y'])<=3,'Popup shifts notes body'
    opt.click();d.locator('.writing-add').click()
    d.locator('.polish-new-grid button').first.click()
    d.locator('input:not([type=checkbox])').first.fill('QA Note')
    d.locator('textarea').fill('QA saved text')
    shot(p,out/'notes-editor.png')
    d.locator('.ec-note-back').click();d.locator('.ec-note-back').click()
    card=d.locator('.unified-note-card').filter(has_text='QA Note');expect(card).to_be_visible()
    card.focus();card.press('Shift+F10')
    d.locator('.writing-actions button').filter(has_text=re.compile('Warna|Color|色')).click()
    d.locator('.polish-swatches button[data-color="orange"]').click()
    expect(d.locator('.polish-note-palette')).to_have_count(0)
    notes=persisted(p,'system_rpg_notes_v1');n=next(n for n in notes if n['title']=='QA Note')
    assert n['color']=='orange' and n['body']=='QA saved text'
    shot(p,out/'notes-color.png')
    d.locator('.writing-actions button').filter(has_text=re.compile('Sematkan|Pin|固定')).click()
    assert next(n for n in persisted(p,'system_rpg_notes_v1') if n['title']=='QA Note')['pin'] is True

def library_case(p,out):
    tab(p,'dungeon');p.locator('#v6-library-entry button').click()
    expect(p.locator('#v6-overlay')).to_be_visible();shot(p,out/'library-list.png')
    p.locator('#v6-body button[onclick="V6.openArticle(\'atomic\')"]').first.click()
    expect(p.locator('#ec-reader-nav')).to_be_visible()
    before=p.locator('#ec-reader-progress').evaluate('e=>e.value')
    shot(p,out/'reader-start.png');p.locator('#v6-next').click()
    assert p.locator('#ec-reader-progress').evaluate('e=>e.value')==before,'Next changed completion'
    p.locator('#ec-toc-toggle').click();expect(p.locator('#ec-reader-toc')).to_be_visible()
    shot(p,out/'reader-toc.png');p.locator('#ec-reader-toc [data-chapter="0"]').click()
    mark=p.locator('#v7-bookmark-chapter');mark.click();expect(mark).to_have_attribute('aria-pressed','true')
    p.locator('details.ec-reader-details').filter(has=p.locator('#v6-notes')).locator('summary').click()
    p.locator('#v6-notes').fill('QA reading reflection');p.locator('#v6-note-save').click()
    p.locator('#ec-immersive').click();expect(p.locator('#v6-overlay')).to_have_class(re.compile('ec-reader-immersive'))
    shot(p,out/'reader-immersive.png');p.locator('#v6-body h4').click()
    p.locator('#v6-header-back').click();shot(p,out/'library-resume.png')
    p.locator('.v7-library-continue button').click()
    assert p.locator('#v6-notes').input_value()=='QA reading reflection'
    expect(p.locator('#v7-bookmark-chapter')).to_have_attribute('aria-pressed','true')

def journal_case(p,out):
    tab(p,'status');p.locator('#v6-journal-entry button').click()
    expect(p.locator('#v6-overlay')).to_be_visible();shot(p,out/'journal.png')
    # Journal editor selectors are version-specific; screenshot baseline remains useful if editor changes.
    edit=p.locator('#v6-body [data-j="edit"]').first
    if edit.is_visible(): edit.click()
    field=p.locator('#v6-body [data-field="body"]')
    if not field.is_visible():p.locator('#v6-body [data-j=free]').click()
    expect(field).to_be_visible();field.fill('QA journal reflection')
    shot(p,out/'journal-editor.png');p.locator('#v6-body [data-j="save"]').first.click()
    assert 'QA journal reflection' in json.dumps(persisted(p,'system_rpg_v6_journal'),ensure_ascii=False)

def treasury_case(p,out):
    tab(p,'treasury');p.locator('#tx-type').select_option('income')
    p.locator('#tx-amount').fill('12345');p.locator('#tx-note').fill('QA income')
    shot(p,out/'treasury-form.png');p.locator('form[onsubmit="handleAddTreasuryTx(event)"] button[type=submit]').click()
    expect(p.locator('#tr-transaction-list')).to_contain_text('QA income');shot(p,out/'treasury-saved.png')

def dungeon_case(p,out):
    tab(p,'dungeon');p.locator('#btn-start-dungeon').click()
    expect(p.locator('#sysrpg-dungeon-entry-warning')).to_be_visible();shot(p,out/'dungeon-warning.png')
    p.locator('#sysrpg-dungeon-entry-confirm').click()
    expect(p.locator('#btn-abort-dungeon')).to_be_visible()
    first=p.locator('#dungeon-timer-text').inner_text();p.wait_for_timeout(2200)
    assert p.locator('#dungeon-timer-text').inner_text()!=first,'Timer did not tick'
    shot(p,out/'dungeon-running.png')
    # Context is discarded; this checks start/tick, not clear rewards or OS notification.

def settings_case(p,out):
    p.locator('#btn-font-settings').click();expect(p.locator('#font-settings-modal')).to_be_visible()
    for scale in ['small','normal','large']:
        b=p.locator('#font-scale-'+scale);b.evaluate('e=>{const d=e.closest("details");if(d)d.open=true}')
        b.click();assert persisted(p,KEY)['fontScale']==scale
        shot(p,out/f'font-{scale}.png')
    for lang in ['id','en','ja']:
        b=p.locator('#lang-btn-'+lang);b.evaluate('e=>{const d=e.closest("details");if(d)d.open=true}')
        b.click();assert persisted(p,KEY)['language']==lang
        shot(p,out/f'language-{lang}.png')

CASES=[('navigation',nav_case),('quest-create-search-complete',quest_case),('dungeon-start-tick',dungeon_case),('shop-freeze-toast',shop_case),('notes-popup-color',notes_case),('reader',library_case),('journal',journal_case),('treasury',treasury_case),('settings',settings_case)]

def run_case(browser,url,profile,target,name,fn,storage=None):
    label,w,h,lang,scale=profile;out=REPORT/target/label/name;out.mkdir(parents=True,exist_ok=True)
    logs=[];errors=[];asset_errors=[];start=time.monotonic();state=None
    ctx=browser.new_context(viewport={'width':w,'height':h},locale={'en':'en-US','id':'id-ID','ja':'ja-JP'}[lang],timezone_id='Asia/Jakarta',storage_state=storage,accept_downloads=False,permissions=[])
    ctx.tracing.start(screenshots=True,snapshots=True,sources=False)
    p=ctx.new_page();p.set_default_timeout(7000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:logs.append({'type':m.type,'text':m.text}) if m.type in ['error','warning'] else None)
    origin=urlparse(url).netloc
    p.on('response',lambda r:asset_errors.append(f'{r.status} {r.url}') if r.status>=400 and urlparse(r.url).netloc==origin else None)
    p.on('requestfailed',lambda r:logs.append({'type':'requestfailed','text':f'{r.url}: {r.failure}'}))
    status='PASS';detail=''
    try:
        open_page(p,url)
        if storage is None:
            register(p,lang,out);seed(p,lang,scale);dismiss(p);state=ctx.storage_state()
        else:
            dismiss(p);fn(p,out)
        if errors or asset_errors:raise AssertionError(f'Browser errors: {errors}; HTTP asset errors: {asset_errors}')
    except Exception as e:
        status='FAIL';detail=str(e);(out/'error.txt').write_text(traceback.format_exc())
        try:shot(p,out/'failure.png')
        except Exception:pass
    finally:
        (out/'browser-log.json').write_text(json.dumps({'page_errors':errors,'asset_errors':asset_errors,'console':logs},ensure_ascii=False,indent=2))
        if status=='FAIL':ctx.tracing.stop(path=str(out/'trace.zip'))
        else:ctx.tracing.stop()
        ctx.close()
    RESULTS.append({'target':target,'profile':label,'case':name,'status':status,'seconds':round(time.monotonic()-start,1),'detail':detail,'path':str(out.relative_to(REPORT))})
    print(f'{status} {target} {label} {name}: {detail[:180]}',flush=True)
    return state

def report():
    REPORT.mkdir(exist_ok=True);(REPORT/'results.json').write_text(json.dumps(RESULTS,ensure_ascii=False,indent=2))
    esc=lambda v:html.escape(str(v))
    rows=[]
    for r in RESULTS:
        folder=REPORT/r['path']; links=' · '.join(f'<a href="{esc(str(f.relative_to(REPORT)))}">{esc(f.name)}</a>' for f in sorted(folder.glob('*')) if f.is_file())
        rows.append('<tr>'+''.join(f'<td>{esc(r[k])}</td>' for k in ['target','profile','case','status','seconds','detail'])+f'<td>{links}</td></tr>')
    counts={s:sum(r['status']==s for r in RESULTS) for s in ['PASS','FAIL','BLOCKED']}
    (REPORT/'index.html').write_text('<!doctype html><meta charset="utf-8"><title>SYSTEM RPG QA</title><style>body{font:15px system-ui;margin:30px;color:#182235}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}td:nth-child(6){max-width:420px}a{color:#076a88}</style><h1>SYSTEM RPG — Browser QA</h1><p>'+esc(counts)+'</p><p>Native Android features not tested. Profiles use synthetic local data. BLOCKED means setup failed, not a passed test.</p><table><tr><th>Target</th><th>Profile</th><th>Case</th><th>Status</th><th>Seconds</th><th>Detail</th><th>Evidence</th></tr>'+''.join(rows)+'</table>')
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:f.write(f'## SYSTEM RPG QA\n\n{counts}\n\nDownload artifact for HTML report and screenshots. Native Android not tested.\n')

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--target',choices=['android-assets','netlify','both','local-web'],default='android-assets');ap.add_argument('--coverage',choices=['quick','full'],default='quick');ap.add_argument('--web-root',type=Path);ap.add_argument('--browser-executable');args=ap.parse_args()
    targets=['android-assets','netlify'] if args.target=='both' else [args.target]
    REPORT.mkdir(exist_ok=True)
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(headless=True,**({'executable_path':args.browser_executable} if args.browser_executable else {}))
            for target in targets:
                server=None
                try:
                    if target=='netlify':url=URL
                    else:
                        root=ASSETS if target=='android-assets' else args.web_root
                        if root is None or not (root/'index.html').is_file():raise FileNotFoundError(f'App index missing at {root}')
                        server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietServer,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/index.html'
                    for profile in PROFILES[:1] if args.coverage=='quick' else PROFILES:
                        storage=run_case(b,url,profile,target,'onboarding',None)
                        for name,fn in CASES:
                            if storage is not None:run_case(b,url,profile,target,name,fn,storage)
                            else:RESULTS.append({'target':target,'profile':profile[0],'case':name,'status':'BLOCKED','seconds':0,'detail':'Onboarding failed; no test executed','path':f'{target}/{profile[0]}/{name}'})
                finally:
                    if server:server.shutdown();server.server_close()
            b.close()
    except Exception as e:
        RESULTS.append({'target':'runner','profile':'-','case':'setup','status':'FAIL','seconds':0,'detail':str(e),'path':'.'});(REPORT/'runner-error.txt').write_text(traceback.format_exc())
    finally:report()
    return 0 if RESULTS and all(r['status']=='PASS' for r in RESULTS) else 1

if __name__=='__main__':raise SystemExit(main())
