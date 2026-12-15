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
  st='''<script>class TestStorage{constructor(){this.m=new Map(%s)}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,'localStorage',{value:new TestStorage()});window.confirm=()=>true;window.alert=()=>{};</script>'''%json.dumps(storage,ensure_ascii=True).replace('<','\\u003c')
  p.set_content(base.replace('<head>','<head>'+st,1),wait_until='domcontentloaded',timeout=15000);p.wait_for_timeout(100)
  p.evaluate("()=>{gameState.player.name='QA Hunter';gameState.hunterRegistrationPending=false;switchTab('dungeon',true)}")
  return p
 def restart(p):
  saved=p.evaluate('Array.from(localStorage.m.entries())');p.close();return boot(saved)
 def click(p,selector):p.evaluate('(s)=>{const b=document.querySelector(s);if(!b||b.disabled)throw Error("missing "+s);b.click()}',selector)
 def check(p,expr):assert p.evaluate(expr),expr
 p=boot();p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");click(p,'#r352-kana-root [data-act=start-quiz]');click(p,'#r352-kana-root [data-act=answer-0]');
 checkpoint_before=p.evaluate('JSON.stringify(gameState.r352Kana)')
 p.evaluate("()=>{const orig=saveState;saveState=()=>false;try{if(switchDungeonSubMode('academy')!==false||R352Kana.sessionPaused()||gameState.r363AcademySessions)throw Error('failed pause')}finally{saveState=orig;}}")
 print('PASS failed checkpoint blocks navigation and retains active session',flush=True)
 check(p,"switchDungeonSubMode('academy')");check(p,"!!gameState.r363AcademySessions.kana");p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");check(p,'R352Kana.sessionPaused()');check(p,'!!document.querySelector("#r352-kana-root [data-act=r363-resume]")');
 assert p.evaluate('JSON.stringify(gameState.r352Kana)')==checkpoint_before
 p.evaluate("()=>{const orig=saveState;saveState=()=>false;try{document.querySelector('#r352-kana-root [data-act=r363-resume]').click();if(!R352Kana.sessionPaused()||!gameState.r363AcademySessions.kana)throw Error('failed resume')}finally{saveState=orig;}}")
 print('PASS failed consume blocks resume',flush=True)
 click(p,'#r352-kana-root [data-act=r363-resume]');check(p,'!gameState.r363AcademySessions?.kana');check(p,'!!document.querySelector("#r352-kana-root [data-act=next]")');assert p.evaluate('JSON.stringify(gameState.r352Kana)')==checkpoint_before
 click(p,'#r352-kana-root [data-act=next]');check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");click(p,'#r352-kana-root [data-act=r363-discard]');check(p,'!R352Kana.sessionActive()&&!gameState.r363AcademySessions?.kana');print('PASS Kana restart, answered state, re-checkpoint and discard',flush=True)
 # Word combined checkpoint after first answer
 p.evaluate("()=>{switchDungeonSubMode('kana-words');R355Words.open('h');const sel=document.querySelector('#r355-word-root [data-setting=mode]');sel.value='combined';sel.dispatchEvent(new Event('change',{bubbles:true}));}");click(p,'#r355-word-root [data-act=start]');p.evaluate("()=>{const f=document.querySelector('#r355-word-form');f.querySelector('input').value='test';f.requestSubmit()}");check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana-words');R355Words.open('h')}");check(p,'R355Words.sessionPaused()');click(p,'#r355-word-root [data-act=r363-resume]');check(p,'!!document.querySelector("#r355-word-root [data-act=next]")');click(p,'#r355-word-root [data-act=next]');check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana-words');R355Words.open('h')}");check(p,'R355Words.sessionPaused()');click(p,'#r355-word-root [data-act=r363-discard]');print('PASS Word combined answer and second-step checkpoint',flush=True)
 # Vocabulary normal quiz
 p.evaluate("async()=>{switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');document.querySelector('#v89-academy-nav [data-mode=quiz]').click();document.querySelector('#v89-academy-panel [data-act=quiz-start]').click();document.querySelector('#v89-academy-panel [data-act=answer]').click()}");progress=p.evaluate("document.querySelector('#v89-academy-panel progress').value");check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard')}");check(p,'V89Academy.sessionPaused()');click(p,'#v89-academy-panel [data-act=r363-resume]');assert p.evaluate("document.querySelector('#v89-academy-panel progress').value")==progress;check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard')}");click(p,'#v89-academy-panel [data-act=r363-discard]');check(p,'!V89Academy.sessionActive()');print('PASS Vocabulary restart, answer retained, discard',flush=True)
 # matching with Set round trip
 p.evaluate("()=>{const sel=document.querySelector('#v89-kind');sel.value='match';sel.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#v89-academy-panel [data-act=quiz-start]').click()}");click(p,'#v89-academy-panel [data-act=match-word][data-i="0"]');click(p,'#v89-academy-panel [data-act=match-meaning][data-i="0"]');check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard')}");check(p,'V89Academy.sessionPaused()');click(p,'#v89-academy-panel [data-act=r363-resume]');check(p,'document.querySelector("#v89-academy-panel [data-act=match-word][data-i=\\"0\\"]").disabled');check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard')}");click(p,'#v89-academy-panel [data-act=r363-discard]');print('PASS Vocabulary matching Set recovery',flush=True)
 # Kanji due session with real in-app confirmation
 p.evaluate("()=>{switchDungeonSubMode('academy-review');gameState.v89Academy.kanji={...gameState.v89Academy.kanji,[V89Kanji[0].char]:{first:'2026-01-01',due:'2026-01-02',level:1}};R352Gateway.refresh();document.querySelector('#r352-review-root [data-r352-route=kanji-due]').click()}");p.locator('.v92-dialog [data-yes]').wait_for(state='attached',timeout=3000);click(p,'.v92-dialog [data-yes]');p.wait_for_timeout(100);check(p,'V89Academy.sessionActive()');check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('kanji');switchDungeonSubMode('flashcard')}");check(p,'V89Academy.sessionPaused()');click(p,'#v89-academy-panel [data-act=r363-resume]');check(p,'V89Academy.sessionActive()');check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("async()=>{await V89Academy.openGroup('kanji');switchDungeonSubMode('flashcard')}");click(p,'#v89-academy-panel [data-act=r363-discard]');print('PASS Kanji due restart and discard',flush=True)
 # malformed snapshot cannot resurrect
 p.evaluate("()=>{gameState.r363AcademySessions={kana:{version:1,data:{ids:['BAD']}}};switchDungeonSubMode('kana');R352Kana.open('h')}");check(p,'!R352Kana.sessionActive()');print('PASS malformed checkpoint ignored',flush=True)
 # Next-review uses fresh due counts and routes to next real deck.
 p.evaluate("""async()=>{switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');for(const l of ['en','jp']){const deck=flashcardState.decks[l];for(const c of deck){c.status='new';c.dueAt=Date.now()-1000;}deck[0].status='review';deck[0].rewardClaimed=true;}r363OpenVocabularyReview('en');rateCurrentFlashcard('remember');}""")
 check(p,"!document.getElementById('fc-empty-state').classList.contains('hidden')&&!document.getElementById('r363-next-vocab-review').hidden")
 click(p,'#r363-next-vocab-review');p.wait_for_timeout(150);check(p,"flashcardState.activeDeck==='jp'&&r363ReviewDeck==='jp'&&getFilteredActiveQueueIds().length===1");print('PASS Next review from EN to JP using current due counts',flush=True)
 # Recovered quiz completion must consume checkpoint and not reappear after restart.
 p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");click(p,'#r352-kana-root [data-act=start-quiz]')
 mapping={x['h']:x['r'] for x in json.loads(re.search(r'const DATA=(\[.*?\]);const \$',(A/'modules/kana-training.js').read_text()).group(1))}
 for i in range(10):
  glyph=p.locator('#r352-kana-root .glyph').inner_text()
  p.evaluate("a=>[...document.querySelectorAll('#r352-kana-root [data-act^=answer-]')].find(b=>b.textContent===a).click()",mapping[glyph])
  if i<9:click(p,'#r352-kana-root [data-act=next]')
 check(p,"switchDungeonSubMode('academy')");p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");click(p,'#r352-kana-root [data-act=r363-resume]');before=p.evaluate('gameState.player.gold');click(p,'#r352-kana-root [data-act=next]');after=p.evaluate('gameState.player.gold');assert after>before;check(p,'!gameState.r363AcademySessions?.kana');p=restart(p);p.evaluate("()=>{switchDungeonSubMode('kana');R352Kana.open('h')}");check(p,'!R352Kana.sessionActive()');assert p.evaluate('gameState.player.gold')==after;print('PASS recovered final answer rewards once, no checkpoint after restart',flush=True)
 print('page errors',errors,flush=True);assert not errors
 b.close()
