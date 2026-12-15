from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys,os
A=Path(sys.argv[1]).resolve();errors=[]
html=(A/'index.html').read_text()
html=re.sub(r'<script src="([^"]+)"[^>]*>\s*</script>',lambda m:'<script>'+(A/m[1].split('?')[0]).read_text()+'</script>' if (A/m[1].split('?')[0]).is_file() else m[0],html)
html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',lambda m:'<style>'+(A/m[1].split('?')[0]).read_text()+'</style>',html)
html=html.replace('<head>','<head><script>class TestStorage{constructor(){this.m=new Map();this.fail=false}getItem(k){return this.m.get(k)??null}setItem(k,v){if(this.fail&&k==="system_rpg_notes_v1")throw Error("test quota");this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,"localStorage",{value:new TestStorage()});</script>',1)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);p=b.new_page(viewport={'width':320,'height':640});p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content(html,wait_until='domcontentloaded',timeout=15000)
 p.evaluate("()=>{gameState.player.name='QA Hunter';gameState.hunterRegistrationPending=false;document.getElementById('system-splash-screen').style.display='none';window.__v6ActiveLanguage='en';localStorage.setItem('system_rpg_lang','en');switchTab('status',true);}")
 # seed an existing note and verify list header geometry
 p.evaluate("()=>{localStorage.setItem('system_rpg_notes_v1',JSON.stringify([{id:'n_fixture',kind:'text',state:'active',color:'cyan',pin:false,title:'QA Note',body:Array.from({length:130},(_,i)=>'Line '+i+' test content').join('\\n'),items:[],created:1,updated:2}]));RPGUnified.openNotes();}")
 p.wait_for_timeout(150)
 assert p.evaluate("()=>{const h=document.querySelector('#unified-notes header'),back=h.querySelector('button'),title=h.querySelector('strong');return title.getBoundingClientRect().top>=back.getBoundingClientRect().bottom-1&&h.scrollWidth<=h.clientWidth+1}")
 print('PASS notes title own row at 320',flush=True)
 p.evaluate("document.querySelector('#unified-notes .unified-note-card').click()")
 p.evaluate("document.querySelector('#unified-notes header button[aria-label=Edit]').click()")
 p.evaluate("()=>{const f=document.querySelector('#unified-notes textarea');f.value+='\\nUpdated';f.dispatchEvent(new Event('input',{bubbles:true}));f.scrollTop=f.scrollHeight;document.querySelector('#unified-notes header button[aria-label=Done]').click()}")
 p.wait_for_timeout(200)
 assert p.evaluate("()=>{const d=document.getElementById('unified-notes'),s=d.querySelector('.writing-scroll');return d.dataset.screen==='read'&&!!d.querySelector('.r364-note-saved')&&s.scrollTop>0&&JSON.parse(localStorage.getItem('system_rpg_notes_v1'))[0].body.endsWith('Updated')}")
 print('PASS saved note toast and preserved scroll',flush=True)
 if os.getenv('PREVIEW'):p.screenshot(path=os.environ['PREVIEW'])
 p.evaluate("()=>{document.querySelector('#unified-notes header button[aria-label=Edit]').click();document.querySelector('#unified-notes header button[aria-label=Done]').click()}")
 assert not p.locator('.r364-note-saved').count();print('PASS no toast for unchanged note',flush=True)
 p.evaluate("()=>{document.querySelector('#unified-notes header button[aria-label=Edit]').click();localStorage.fail=true;const f=document.querySelector('#unified-notes textarea');f.value+=' fail';f.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#unified-notes header button[aria-label=Done]').click()}")
 assert p.evaluate("document.getElementById('unified-notes').dataset.screen==='edit'&&!document.querySelector('.r364-note-saved')&&!JSON.parse(localStorage.getItem('system_rpg_notes_v1'))[0].body.endsWith(' fail')")
 p.evaluate("()=>{localStorage.fail=false;document.querySelector('#unified-notes header button[aria-label=Done]').click()}")
 assert p.evaluate("document.getElementById('unified-notes').dataset.screen==='read'&&!!document.querySelector('.r364-note-saved')&&JSON.parse(localStorage.getItem('system_rpg_notes_v1'))[0].body.endsWith(' fail')")
 print('PASS failed save blocks exit, retry succeeds',flush=True)
 p.evaluate("()=>{document.querySelector('#unified-notes header button').click();document.querySelector('#unified-notes header button').click();switchTab('dungeon',true);switchDungeonSubMode('kana');R352Kana.open('h');}")
 for width,lang in [(320,'ja'),(360,'id'),(412,'en')]:
  p.set_viewport_size({'width':width,'height':800});p.evaluate("lang=>{window.__v6ActiveLanguage=lang;localStorage.setItem('system_rpg_lang',lang);document.documentElement.dataset.rpgTextScale='large';R352Kana.refresh()}",lang)
  for mode in ['dark','light']:
   p.evaluate("mode=>document.documentElement.dataset.mode=mode",mode)
   for accent in ['on','off']:
    p.evaluate("x=>document.documentElement.dataset.r344Accent=x",accent)
    assert p.evaluate("()=>{const root=document.querySelector('#r352-kana-root'),a=root.querySelector('[data-act=h]'),b=root.querySelector('[data-act=k]');return root.clientWidth>0&&root.scrollWidth<=root.clientWidth+1&&getComputedStyle(a).borderColor!==getComputedStyle(b).borderColor}")
  print('PASS Kana selected 4 combinations',width,lang,flush=True)
 p.evaluate("()=>{switchDungeonSubMode('shadow');document.querySelector('[data-v96=shadow-route][data-id=custom]').click();document.querySelector('[data-v96=new-shadow]').click()}")
 p.wait_for_timeout(100)
 for accent in ['on','off']:
  p.evaluate("x=>document.documentElement.dataset.r344Accent=x",accent)
  assert p.evaluate("()=>{const b=document.querySelector('#v96-shadow-form [data-motivation]');if(!b)return false;const unselected=getComputedStyle(b).borderColor;b.click();const yes=b.getAttribute('aria-pressed')==='true'&&getComputedStyle(b).borderColor!==unselected;b.click();return yes&&b.getAttribute('aria-pressed')==='false'}")
 print('PASS Conquest real motivation selected and deselected, both accent modes',flush=True)
 p.evaluate("document.getElementById('v96-dialog').close()")
 p.evaluate("()=>{window.__v6ActiveLanguage='en';localStorage.setItem('system_rpg_lang','en');window.dispatchEvent(new Event('system-language-changed'));R3512Combat.sync?.();}")
 assert p.evaluate("document.getElementById('r364-effects-hint').textContent.includes('glow')")
 assert not errors,errors
 print('PASS localized visual hint; zero page errors',flush=True);b.close()
