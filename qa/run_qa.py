"""SYSTEM RPG browser QA. No changes to the app, repo or user profile."""
import argparse, functools, html, http.server, json, os, re, threading, time, traceback
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'
REPORT = ROOT / 'qa-report'
TRACES = ROOT / 'qa-traces'
EVIDENCE = "light"
LAYOUT = []
CLICK_LOG = []
URL = 'https://system-rpg.netlify.app/'
PROFILES = [('desktop-en',1366,768,'en','normal'), ('small-id',320,640,'id','small'), ('mobile-ja',412,915,'ja','large')]
RESULTS=[]
KEY='system_rpg_productivity_offline_v2'

class QuietServer(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

# Hit testing checks actual pointer delivery, including fixed navigation and modal overlays.
HIT_JS = r"""el=>{
 const r=el.getBoundingClientRect(), w=innerWidth,h=innerHeight;
 const describe=e=>e?`${e.tagName.toLowerCase()}${e.id?'#'+e.id:''}${typeof e.className==='string'&&e.className?' .'+e.className.split(/\s+/).slice(0,3).join('.'):''}`:null;
 const points=[];
 for(const fy of [.5,.25,.75])for(const fx of [.5,.25,.75]){
  const x=r.left+r.width*fx,y=r.top+r.height*fy;
  if(x<0||y<0||x>=w||y>=h)continue;
  const top=document.elementFromPoint(x,y);points.push({x,y,hit:describe(top),ok:!!top&&(top===el||el.contains(top))});
 }
 return {rect:{x:r.x,y:r.y,width:r.width,height:r.height},points};
}"""

def pointer_target(p, loc, label):
    expect(loc).to_be_visible(timeout=12000)
    # Center within nested scroll containers without changing CSS or removing overlays.
    loc.evaluate("el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
    p.wait_for_timeout(160)
    info=loc.evaluate(HIT_JS)
    center=next((x for x in info['points'] if x['ok']),None)
    CLICK_LOG.append({'label':label,**info,'selected':center})
    assert center, f'No reachable pointer point for {label}; possible layout obstruction: {info}'
    return center

def real_click(p, loc, label):
    point=pointer_target(p,loc,label)
    p.mouse.click(point['x'],point['y'])

def scan_layout(p, name):
    # Heuristic warnings, not proof of bugs. Skip intentionally disabled controls and offscreen elements.
    findings=p.evaluate("""()=>{
      const out=[]; const W=innerWidth,H=innerHeight;
      const identify=e=>({tag:e.tagName,id:e.id||'',text:(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,90)});
      for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')){
        if(e.disabled||!e.getClientRects().length)continue;
        const r=e.getBoundingClientRect(),s=getComputedStyle(e);
        if(s.visibility!=='visible'||s.pointerEvents==='none'||r.width<2||r.height<2||r.right<=0||r.bottom<=0||r.left>=W||r.top>=H)continue;
        if(r.left>=0&&r.right<=W&&r.top>=0&&r.bottom<=H){
          const x=r.left+r.width/2,y=r.top+r.height/2,top=document.elementFromPoint(x,y);
          if(top&&top!==e&&!e.contains(top))out.push({type:'center-occluded',element:identify(e),cover:identify(top)});
        }
        if(e.tagName==='BUTTON'&&e.clientWidth>0&&e.scrollWidth-e.clientWidth>4)out.push({type:'button-horizontal-overflow',element:identify(e),pixels:e.scrollWidth-e.clientWidth});
        if(out.length>=40)break;
      }
      return out;
    }""")
    if findings:LAYOUT.append({'screenshot':name,'findings':findings})

def shot(p, name):
    # Preserve native viewport resolution; JPEG only changes encoding.
    path=name.with_suffix('.jpg')
    p.screenshot(path=str(path),type='jpeg',quality=78,animations='disabled',timeout=8000)
    try:scan_layout(p,path.name)
    except Exception as e:LAYOUT.append({'screenshot':path.name,'scan_error':str(e)})

def dismiss_install(p, out=None):
    dlg=p.locator('#web-install-dialog[open]')
    if dlg.is_visible():
        if out:shot(p,out/'pwa-install-offer.jpg')
        dlg.locator('#web-install-dismiss').click(timeout=7000)
        expect(dlg).to_be_hidden(timeout=7000)
        return True
    return False

def dismiss(p):
    for _ in range(4):
        dismiss_install(p)
        for sel in ['#sft-skip','#v7-motivation-start']:
            x=p.locator(sel).first
            if x.is_visible(): x.click(timeout=3000)
        p.wait_for_timeout(180)

def unlock(p):
    pad=p.locator('#btn-fingerprint-auth')
    point=pointer_target(p,pad,'fingerprint hold')
    p.mouse.move(point['x'],point['y'])
    p.mouse.down()
    try:p.wait_for_timeout(1150)
    finally:p.mouse.up()
    expect(p.locator('#system-splash-screen')).to_be_hidden(timeout=15000)

def open_page(p,url,out):
    r=p.goto(url,wait_until='domcontentloaded',timeout=30000)
    assert r and r.ok, f'HTTP response: {r.status if r else "none"}'
    expect(p.locator('#btn-fingerprint-auth')).to_be_visible(timeout=12000)
    # Web RC4 opens the install dialog at startup, before fingerprint interaction.
    # Wait for the app scripts, not for full network-idle (audio/cache can continue).
    p.wait_for_function("""()=>document.readyState!=='loading'&&typeof gameState!=='undefined'""",timeout=12000)
    dismiss_install(p,out)
    unlock(p)

def tab(p,k):
    p.locator('#nav-'+k).click(); dismiss(p)
    expect(p.locator('#tab-'+k)).to_be_visible()

def drawer_route(p, name):
    p.locator('#ma-menu-button').click()
    p.locator(f'#ma-menu [data-r3-route="{name}"]').click()


def focus_raid(p):
    tab(p,'dungeon')
    expect(p.locator('[data-dungeon-page="gateway"]')).to_be_visible()
    p.locator('#dungeon-subtab-focus').click()
    expect(p.locator('[data-dungeon-page="focus"]')).to_be_visible()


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
    assert reg.evaluate("""el => {
        const style=getComputedStyle(el);
        const opaque=style.backgroundColor.startsWith('rgb(') && style.opacity==='1';
        const background=[...document.querySelectorAll('[data-r3-app-chrome]')];
        const hit=document.elementFromPoint(innerWidth/2,innerHeight/2);
        const oldScroll=document.scrollingElement.scrollTop;
        document.scrollingElement.scrollTop=200;
        return opaque && style.position==='fixed' && el.contains(hit) &&
            background.every(node=>node.inert&&getComputedStyle(node).display==='none') &&
            document.scrollingElement.scrollTop===oldScroll;
    }"""), 'Registration does not cover and isolate the app shell'
    shot(p,out/'registration.png')
    p.locator('#hr-name').fill('QA Hunter')
    p.locator('#hr-lang').select_option(lang)
    p.locator('#hr-begin').click()
    expect(reg).to_be_hidden(timeout=10000)
    expect(p.locator('#player-name-display')).to_have_text('QA Hunter')
    expect(p.locator('#nav-status')).to_be_visible()
    # Record the first tutorial if offered; do not claim full tutorial coverage.
    p.wait_for_timeout(1700)
    if p.locator('#sft-next').is_visible():
        shot(p,out/'tutorial-first.png');p.locator('#sft-next').click()
        shot(p,out/'tutorial-next.png')
    dismiss(p)
    assert not p.locator('.r3-navigation').evaluate('e=>e.inert')
    shot(p,out/'status.png')

def layout(p,sel):
    # Heuristic, not a pixel-perfect comparison; report only document/visible panel horizontal overflow.
    return p.locator(sel).evaluate('''el=>({width:el.clientWidth,scroll:el.scrollWidth,overflow:Math.max(0,el.scrollWidth-el.clientWidth)})''')

def nav_case(p,out):
    metrics={}
    for k in ['status','quests','dungeon','shop','treasury']:
        tab(p,k)
        p.wait_for_function("document.scrollingElement.scrollTop <= 1 && document.querySelector('main.r3-main').scrollTop <= 1")
        shot(p,out/f'{k}.png')
        metrics[k]={'document':layout(p,'html'),'panel':layout(p,'#tab-'+k)}
        p.evaluate("document.scrollingElement.scrollTop=600;document.querySelector('main.r3-main').scrollTop=600")
    (out/'layout.json').write_text(json.dumps(metrics,indent=2))
    bad=[k for k,m in metrics.items() if m['document']['overflow']>4]
    panels=[k for k,m in metrics.items() if m['panel']['overflow']>4]
    if panels:LAYOUT.append({'screenshot':'navigation','findings':[{'type':'panel-horizontal-overflow','panel':k,'pixels':metrics[k]['panel']['overflow']} for k in panels]})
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
    # Insufficient Gold is aria-disabled but intentionally pointer-clickable in RC4.
    # Never force a click, remove aria-disabled, or invoke buyShopItem directly.
    # Observe the actual original toast immediately, even if it disappears quickly.
    p.evaluate("""()=>{
      const c=document.querySelector('#floating-container');if(!c)throw Error('Toast container missing');
      window.__qaToast=[]; const capture=()=>{for(const e of c.children){const t=e.textContent.trim();if(t&&!window.__qaToast.includes(t))window.__qaToast.push(t)}};
      const observer=new MutationObserver(capture);observer.observe(c,{childList:true,subtree:true,characterData:true});
      window.__qaStopToast=()=>observer.disconnect();
    }""")
    try:
        real_click(p,buy,'Freeze buy / insufficient Gold')
        expect(p.locator('#tab-shop')).to_be_visible()
        p.wait_for_function("""()=>window.__qaToast.some(t=>/Gold tidak mencukupi|Not enough Gold|ゴールドが不足/i.test(t))""",timeout=3500)
        assert persisted(p,KEY)['player']['gold']==0
        shot(p,out/'shop-insufficient.png')
    finally:
        (out/'toast-observed.json').write_text(json.dumps(p.evaluate('()=>window.__qaToast||[]'),ensure_ascii=False,indent=2))
        p.evaluate('()=>window.__qaStopToast?.()')
    p.wait_for_timeout(2000)
    p.evaluate('''()=>{gameState.player.gold=10000;saveState();renderAll()}''')
    real_click(p,buy,'Freeze buy / sufficient Gold'); p.wait_for_timeout(300)
    expect(p.locator('#tab-shop')).to_be_visible()
    s=persisted(p,KEY)['player']; assert s['shields']==1 and s['gold']<10000, 'Freeze purchase not saved'
    shot(p,out/'shop-purchased.png')

def notes_case(p,out):
    tab(p,'status');drawer_route(p,'notes')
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
    focus_raid(p);p.locator('#v6-library-entry').click()
    expect(p.locator('#v6-overlay')).to_be_visible();shot(p,out/'library-list.png')
    header=p.locator('#v6-heading');expected=header.inner_text()
    expect(header).to_have_text(re.compile('KNOWLEDGE LIBRARY|PERPUSTAKAAN PENGETAHUAN|知識ライブラリー',re.I))
    p.locator('[data-ec-bookmark="atomic"]').click();p.locator('#v6-category').select_option('__bookmarked')
    expect(p.locator('.ec-library-book')).to_have_count(1)
    expect(p.locator('[data-ec-bookmark="atomic"] svg')).to_be_visible()
    p.locator('#v6-category').select_option('All')
    p.locator('#v6-body button[onclick="V6.openArticle(\'atomic\')"]').first.click()
    expect(p.locator('#ec-reader-nav')).to_be_visible()
    expect(p.locator('#v6-complete')).to_have_count(0)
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
    expect(p.locator('#v7-bookmark-chapter svg')).to_be_visible()
    # Short dwell at the end must not complete a long chapter.
    end=p.locator('#ec-reading-end');end.scroll_into_view_if_needed();p.wait_for_timeout(1200)
    assert p.locator('#ec-reader-progress').evaluate('e=>e.value')==before,'Fast scroll marked chapter complete'
    # Simulate a returning reader who has already accumulated enough foreground reading time.
    # This verifies completion/persistence, not actual elapsed-time calculation (component test covers that).
    p.locator('#v6-header-back').click();expect(header).to_have_text(expected)
    p.evaluate("""()=>{const k='system_rpg_v6_library',all=JSON.parse(localStorage.getItem(k)||'{}');all.atomic={...all.atomic,readingSeconds:{...all.atomic?.readingSeconds,0:120}};localStorage.setItem(k,JSON.stringify(all));}""")
    p.locator('.v7-library-continue button').click();end=p.locator('#ec-reading-end');end.scroll_into_view_if_needed()
    expect(end).to_have_class(re.compile('is-complete'),timeout=6000)
    assert p.locator('#ec-reader-progress').evaluate('e=>e.value')==before+1
    shot(p,out/'reader-auto-complete.png');p.locator('#v6-header-back').click();expect(header).to_have_text(expected)
    p.locator('.v7-library-continue button').click();assert p.locator('#ec-reader-progress').evaluate('e=>e.value')==before+1

def journal_case(p,out):
    tab(p,'status');drawer_route(p,'journal')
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
    tab(p,'treasury');p.locator('[data-ma-treasury="record"]').click()
    p.locator('[data-ma-tx-type="income"]').click()
    record=p.locator('[data-treasury-page="record"]')
    expect(record.locator('[data-ma-tx-type="income"]')).to_have_attribute('aria-pressed','true')
    record.locator('.ma-tx-calc').click()
    calc=p.locator('#ma-treasury-calculator')
    expect(calc).to_be_visible()
    for key in ('1','000','+','2'):
        calc.locator(f"""button[onclick="calcInput('{key}')"]""").click()
    calc.locator('button[onclick="calcEquals()"]').click()
    calc.locator('#v87-apply').click()
    expect(calc).to_be_hidden()
    expect(record.locator('#tx-amount')).to_have_value('1.002')
    p.locator('#tx-amount').fill('12345');p.locator('#tx-note').fill('QA income')
    shot(p,out/'treasury-form.png');p.locator('form[onsubmit="handleAddTreasuryTx(event)"] button[type=submit]').click()
    expect(record.locator('#v87-undo')).to_be_visible()
    assert p.evaluate('ensureTreasuryState().transactions.some(tx=>tx.note==="QA income" && tx.amount===12345)')
    record.locator('[data-ma-treasury="summary"]').click()
    expect(p.locator('#tr-transaction-list')).to_contain_text('QA income');shot(p,out/'treasury-saved.png')
    p.locator('[data-ma-treasury="record"]').click()
    record.locator('#v87-undo').click()
    record.locator('[data-ma-treasury="summary"]').click()
    expect(p.locator('#tr-transaction-list')).not_to_contain_text('QA income')

def dungeon_case(p,out):
    focus_raid(p);p.locator('#btn-start-dungeon').click()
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

def modal_and_guide_case(p,out):
    p.locator('#btn-font-settings').click()
    settings=p.locator('#font-settings-modal')
    expect(settings).to_be_visible()
    assert settings.evaluate("""el => {
      const panel = el.querySelector('.v941-settings');
      return getComputedStyle(panel).backgroundColor.startsWith('rgb(') &&
          document.querySelector('main').inert;
    }""")
    panel = settings.locator('.v941-settings')
    bounds = panel.bounding_box()
    assert bounds, 'Settings panel has no layout box'
    p.mouse.move(bounds['x'] + bounds['width'] / 2, min(bounds['y'] + 180, p.viewport_size['height'] - 25))
    p.mouse.wheel(0, 500)
    p.wait_for_function("""() => {
      const modal = document.getElementById('font-settings-modal');
      return modal.scrollTop > 0 || [...modal.querySelectorAll('.v941-settings')].some(panel => panel.scrollTop > 0);
    }""")
    real_click(p, settings.locator('summary').filter(has=p.locator('#v941-data-title')), 'Settings data disclosure')
    expect(settings.locator('[data-backup-label="restore"]')).to_be_visible()
    pointer_target(p, settings.locator('[data-backup-label="restore"]'), 'Settings restore control')
    p.keyboard.press('Escape')
    expect(settings).to_be_hidden()
    assert not p.locator('main').evaluate('e=>e.inert')
    drawer_route(p,'guide')
    expect(p.locator('#hunter-health-guide-modal')).to_be_visible()
    assert p.locator('.hunter-guide-card').evaluate("e=>getComputedStyle(e).backgroundColor.startsWith('rgb(')")
    shot(p,out/'survival-guide.png')
    p.keyboard.press('Escape')
    expect(p.locator('#hunter-health-guide-modal')).to_be_hidden()
    drawer_route(p,'tutorial')
    tour=p.locator('#sysrpg-force-tutorial')
    expect(tour.locator('#sft-next')).to_be_visible()
    expect(tour.locator('#sft-spotlight')).to_be_visible()
    assert p.locator('main').evaluate('e=>e.inert')
    tour.locator('#sft-next').click()
    expect(tour.locator('#sft-prev')).to_be_visible()
    shot(p,out/'tutorial.png')
    tour.locator('#sft-skip').click()
    expect(tour).to_be_hidden()


def personal_and_components_case(p,out):
    tab(p,'status')
    assert p.locator('#tab-status #unified-history-content,#tab-status #unified-habits,#tab-status #v82-sanctuary-entry').count()==0
    assert p.locator('.ma-stat-row .stat-badge').evaluate_all("""nodes=>nodes.length===4 && nodes.every(e=>
      getComputedStyle(e).whiteSpace==='nowrap' && e.scrollWidth<=e.clientWidth+1)""")
    assert p.locator('.ma-stat-value [id$="-xp"]').evaluate_all("""nodes=>nodes.length===4 && nodes.every(e=>
      e.getBoundingClientRect().height <= parseFloat(getComputedStyle(e).lineHeight)+1)""")
    drawer_route(p,'habit')
    expect(p.locator('#tab-habit')).to_be_visible()
    assert p.locator('#v86-history-filter input').evaluate('e=>e.getBoundingClientRect().width')>100
    p.locator('#habit-heatmap button').first.click()
    expect(p.locator('#habit-heatmap button').last).to_have_attribute('aria-pressed','true')
    shot(p,out/'habit-history.png')
    p.keyboard.press('Escape');expect(p.locator('#tab-status')).to_be_visible()
    drawer_route(p,'analytics')
    expect(p.locator('#tab-analytics')).to_be_visible()
    p.locator('[data-unified-habit="weekly"]').click()
    expect(p.locator('#unified-habit-weekly')).to_be_visible()
    drawer_route(p,'sanctuary')
    expect(p.locator('#tab-sanctuary #v8-room-theme')).to_be_visible()
    focus_raid(p)
    p.locator("""button[onclick="switchDungeonSubMode('pdf')"]""").click()
    expect(p.locator('[data-dungeon-page="pdf"]')).to_be_visible()
    p.keyboard.press('Escape');expect(p.locator('[data-dungeon-page="focus"]')).to_be_visible()
    p.keyboard.press('Escape');expect(p.locator('[data-dungeon-page="gateway"]')).to_be_visible()
    p.locator('#dungeon-subtab-flashcard').click()
    expect(p.locator('[data-dungeon-page="flashcard"]')).to_be_visible()
    p.locator('#fc-deck-jp').click()
    expect(p.locator('#fc-deck-jp')).to_have_attribute('aria-pressed','true')
    p.locator('#v89-academy-nav [data-mode="quiz"]').click()
    expect(p.locator('#v89-academy-panel')).to_be_visible()
    p.keyboard.press('Escape');expect(p.locator('[data-dungeon-page="gateway"]')).to_be_visible()
    p.locator('#dungeon-subtab-weekly').click()
    expect(p.locator('[data-dungeon-page="weekly"]')).to_be_visible()
    p.keyboard.press('Escape');expect(p.locator('[data-dungeon-page="gateway"]')).to_be_visible()


def click_feedback_case(p,out):
    p.evaluate("""()=>{window.r330TapCount=0;SoundFX.triggerHaptic=type=>{if(type==='tap')window.r330TapCount++};}""")
    def one(locator):
        count=p.evaluate('window.r330TapCount')
        locator.click()
        p.wait_for_function('(n)=>window.r330TapCount>=n',arg=count+1)
        assert p.evaluate('window.r330TapCount')==count+1
    one(p.locator('#nav-quests'))
    one(p.locator('.r3-quest-tools > summary'))
    one(p.locator('#ma-menu-button'))
    one(p.locator('#ma-menu-close'))
    one(p.locator('#btn-font-settings'))
    assert p.locator('main').evaluate('e=>e.inert')
    p.keyboard.press('Escape')
    p.wait_for_timeout(100)
    count=p.evaluate('window.r330TapCount')
    p.evaluate("renderAll();SoundFX.playClick()")
    p.wait_for_timeout(150)
    assert p.evaluate('window.r330TapCount')==count,'Render or script emitted click feedback'


CASES=[('navigation',nav_case),('quest-create-search-complete',quest_case),('dungeon-start-tick',dungeon_case),('shop-freeze-toast',shop_case),('notes-popup-color',notes_case),('reader',library_case),('journal',journal_case),('treasury',treasury_case),('settings',settings_case),('surfaces-and-tutorial',modal_and_guide_case),('personal-pages-and-components',personal_and_components_case),('click-feedback',click_feedback_case)]

def run_case(browser,url,profile,target,name,fn,storage=None):
    label,w,h,lang,scale=profile;out=REPORT/target/label/name;out.mkdir(parents=True,exist_ok=True)
    LAYOUT.clear();CLICK_LOG.clear()
    logs=[];errors=[];asset_errors=[];start=time.monotonic();state=None
    ctx=browser.new_context(viewport={'width':w,'height':h},locale={'en':'en-US','id':'id-ID','ja':'ja-JP'}[lang],timezone_id='Asia/Jakarta',storage_state=storage,accept_downloads=False,permissions=[])
    if EVIDENCE=='diagnostic':ctx.tracing.start(screenshots=False,snapshots=True,sources=False)
    p=ctx.new_page();p.set_default_timeout(7000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:logs.append({'type':m.type,'text':m.text}) if m.type in ['error','warning'] else None)
    origin=urlparse(url).netloc
    p.on('response',lambda r:asset_errors.append(f'{r.status} {r.url}') if r.status>=400 and urlparse(r.url).netloc==origin else None)
    p.on('requestfailed',lambda r:logs.append({'type':'requestfailed','text':f'{r.url}: {r.failure}'}))
    status='PASS';detail=''
    try:
        open_page(p,url,out)
        if storage is None:
            register(p,lang,out);seed(p,lang,scale);dismiss(p);state=ctx.storage_state()
        else:
            dismiss(p);fn(p,out)
        if errors or asset_errors:raise AssertionError(f'Browser errors: {errors}; HTTP asset errors: {asset_errors}')
    except Exception as e:
        status='FAIL';state=None;detail=str(e);(out/'error.txt').write_text(traceback.format_exc())
        try:shot(p,out/'failure.png')
        except Exception:pass
    finally:
        (out/'browser-log.json').write_text(json.dumps({'page_errors':errors,'asset_errors':asset_errors,'console':logs},ensure_ascii=False,indent=2))
        (out/'layout-warnings.json').write_text(json.dumps(LAYOUT,ensure_ascii=False,indent=2))
        if CLICK_LOG:(out/'pointer-checks.json').write_text(json.dumps(CLICK_LOG,ensure_ascii=False,indent=2))
        (out/'page-info.json').write_text(json.dumps({'requested_url':url,'final_url':p.url,'viewport':{'width':w,'height':h},'language':lang,'font':scale},ensure_ascii=False,indent=2))
        try:
            if EVIDENCE=='diagnostic':
                if status=='FAIL':
                    dest=TRACES/target/label/name/'trace.zip';dest.parent.mkdir(parents=True,exist_ok=True);ctx.tracing.stop(path=str(dest))
                else:ctx.tracing.stop()
        finally:ctx.close()
    RESULTS.append({'target':target,'profile':label,'case':name,'status':status,'seconds':round(time.monotonic()-start,1),'detail':detail,'path':str(out.relative_to(REPORT)),'layout_warnings':sum(len(x.get('findings',[])) for x in LAYOUT)})
    print(f'{status} {target} {label} {name}: {detail[:180]}',flush=True)
    return state

def report():
    REPORT.mkdir(exist_ok=True);(REPORT/'run-info.json').write_text(json.dumps({'qa_version':'RC3','evidence':EVIDENCE,'github_sha':os.environ.get('GITHUB_SHA'),'github_ref':os.environ.get('GITHUB_REF')},indent=2));(REPORT/'results.json').write_text(json.dumps(RESULTS,ensure_ascii=False,indent=2))
    esc=lambda v:html.escape(str(v))
    rows=[]
    for r in RESULTS:
        folder=REPORT/r['path']; links=' · '.join(f'<a href="{esc(str(f.relative_to(REPORT)))}">{esc(f.name)}</a>' for f in sorted(folder.glob('*')) if f.is_file())
        rows.append('<tr>'+''.join(f'<td>{esc(r[k])}</td>' for k in ['target','profile','case','status','seconds','detail'])+f'<td>{r.get("layout_warnings",0)}</td>'+f'<td>{links}</td></tr>')
    counts={s:sum(r['status']==s for r in RESULTS) for s in ['PASS','FAIL','BLOCKED']}
    (REPORT/'index.html').write_text('<!doctype html><meta charset="utf-8"><title>SYSTEM RPG QA</title><style>body{font:15px system-ui;margin:30px;color:#182235}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}td:nth-child(6){max-width:420px}a{color:#076a88}</style><h1>SYSTEM RPG — Browser QA</h1><p>'+esc(counts)+'</p><p>JPEG evidence, layout warnings are heuristic and require review. Optional diagnostic traces are a separate artifact. Native Android features not tested. Profiles use synthetic local data. BLOCKED means setup failed, not a passed test.</p><table><tr><th>Target</th><th>Profile</th><th>Case</th><th>Status</th><th>Seconds</th><th>Detail</th><th>Layout flags</th><th>Evidence</th></tr>'+''.join(rows)+'</table>')
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:f.write(f'## SYSTEM RPG QA\n\n{counts}\n\nDownload artifact for HTML report and screenshots. Native Android not tested.\n')

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--target',choices=['android-assets','netlify','both','local-web'],default='android-assets');ap.add_argument('--coverage',choices=['quick','full'],default='quick');ap.add_argument('--web-root',type=Path);ap.add_argument('--android-assets-root',type=Path,default=ASSETS,help='prepared APK assets or the modular source fixture');ap.add_argument('--browser-executable');ap.add_argument('--evidence',choices=['light','diagnostic'],default='light');args=ap.parse_args()
    global EVIDENCE
    EVIDENCE=args.evidence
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
                        root=args.android_assets_root if target=='android-assets' else args.web_root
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
