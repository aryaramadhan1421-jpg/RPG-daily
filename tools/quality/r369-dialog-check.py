from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,re,json,os
A=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'; errors=[]
base=(A/'index.html').read_text()
def sub(m):
 f=A/m[1].split('?')[0];return '<script>'+f.read_text()+'</script>' if f.is_file() else m[0]
base=re.sub(r'<script src="([^"]+)"[^>]*>\s*</script>',sub,base)
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}),headless=True,args=['--no-sandbox']);c=b.new_context(viewport={'width':360,'height':800},timezone_id='Asia/Jakarta',service_workers='block')
 def boot(storage=[]):
  p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  st='''<script>class TestStorage{constructor(){this.m=new Map(%s)}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,'localStorage',{value:new TestStorage()});window.confirm=()=>{throw Error("native confirm")};window.alert=()=>{throw Error("native alert")};</script>'''%json.dumps(storage,ensure_ascii=True).replace('<','\\u003c')
  p.set_content(base.replace('<head>','<head>'+st,1),wait_until='domcontentloaded',timeout=15000);p.wait_for_timeout(100)
  p.evaluate("()=>{gameState.player.name='QA Hunter';gameState.hunterRegistrationPending=false;switchTab('dungeon',true)}")
  return p
 def restart(p):
  saved=p.evaluate('Array.from(localStorage.m.entries())');p.close();return boot(saved)
 def click(p,selector):p.evaluate('(s)=>{const b=document.querySelector(s);if(!b||b.disabled)throw Error("missing "+s);b.click()}',selector)
 def accept(p):
  p.locator(".system-dialog-accept").wait_for(state="attached",timeout=3000);click(p,".system-dialog-accept");p.wait_for_timeout(100)
 def leave(p):
  assert p.evaluate("switchDungeonSubMode('academy')") is False;accept(p)
 def check(p,expr):assert p.evaluate(expr),expr
 p=boot();p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");click(p,'#r352-kana-root [data-act=start-quiz]');click(p,'#r352-kana-root [data-act=answer-0]');
 checkpoint_before=p.evaluate('JSON.stringify(gameState.r352Kana)')
 p.evaluate("()=>{window.qaSave=saveState;saveState=()=>false;switchDungeonSubMode('academy')}");accept(p);check(p,"!R352Kana.sessionPaused()&&!gameState.r363AcademySessions");p.evaluate("saveState=window.qaSave");accept(p)
 p.evaluate("switchDungeonSubMode('academy')");click(p,'.system-dialog-cancel');check(p,"R352Kana.sessionActive()&&!R352Kana.sessionPaused()")
 print('PASS failed checkpoint blocks navigation and retains active session',flush=True)
 leave(p);check(p,"!!gameState.r363AcademySessions.kana");p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");check(p,'R352Kana.sessionPaused()');check(p,'!!document.querySelector("#r352-kana-root [data-act=r363-resume]")');
 assert p.evaluate('JSON.stringify(gameState.r352Kana)')==checkpoint_before
 p.evaluate("()=>{const orig=saveState;saveState=()=>false;try{document.querySelector('#r352-kana-root [data-act=r363-resume]').click();if(!R352Kana.sessionPaused()||!gameState.r363AcademySessions.kana)throw Error('failed resume')}finally{saveState=orig;}}")
 accept(p)
 print('PASS failed consume blocks resume',flush=True)
 click(p,'#r352-kana-root [data-act=r363-resume]');check(p,'!gameState.r363AcademySessions?.kana');check(p,'!!document.querySelector("#r352-kana-root [data-act=next]")');assert p.evaluate('JSON.stringify(gameState.r352Kana)')==checkpoint_before
 click(p,'#r352-kana-root [data-act=next]');leave(p);p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");click(p,'#r352-kana-root [data-act=r363-discard]');accept(p);check(p,'!R352Kana.sessionActive()&&!gameState.r363AcademySessions?.kana');print('PASS Kana restart, answered state, re-checkpoint and discard',flush=True)
 # Word combined checkpoint after first answer
 p.evaluate("()=>{switchDungeonSubMode('kana-words');R355Words.open('h');const sel=document.querySelector('#r355-word-root [data-setting=mode]');sel.value='combined';sel.dispatchEvent(new Event('change',{bubbles:true}));}");click(p,'#r355-word-root [data-act=start]');p.evaluate("()=>{const f=document.querySelector('#r355-word-form');f.querySelector('input').value='test';f.requestSubmit()}");leave(p);p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana-words');R355Words.open('h')}");check(p,'R355Words.sessionPaused()');click(p,'#r355-word-root [data-act=r363-resume]');check(p,'!!document.querySelector("#r355-word-root [data-act=next]")');click(p,'#r355-word-root [data-act=next]');leave(p);p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana-words');R355Words.open('h')}");check(p,'R355Words.sessionPaused()');click(p,'#r355-word-root [data-act=r363-discard]');accept(p);print('PASS Word combined answer and second-step checkpoint',flush=True)
 # Vocabulary normal quiz
 p.evaluate("async()=>{switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');document.querySelector('#v89-academy-nav [data-mode=quiz]').click();document.querySelector('#v89-academy-panel [data-act=quiz-start]').click();document.querySelector('#v89-academy-panel [data-act=answer]').click()}");progress=p.evaluate("document.querySelector('#v89-academy-panel progress').value");leave(p);p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard')}");check(p,'V89Academy.sessionPaused()');click(p,'#v89-academy-panel [data-act=r363-resume]');assert p.evaluate("document.querySelector('#v89-academy-panel progress').value")==progress;leave(p);p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard')}");click(p,'#v89-academy-panel [data-act=r363-discard]');accept(p);check(p,'!V89Academy.sessionActive()');print('PASS Vocabulary restart, answer retained, discard',flush=True)
 print('page errors',errors,flush=True);assert not errors
 b.close()
