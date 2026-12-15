"""Targeted R363A browser fixture; actual inline source, synthetic storage, no HTTP/native. Run with an optional path to the asset directory."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,re,json,os
A=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'; errs=[]
STORAGE='''<script>class TestStorage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,'localStorage',{value:new TestStorage()});</script>'''
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}),headless=True,args=['--no-sandbox']);c=b.new_context(viewport={'width':320,'height':640},timezone_id='Asia/Jakarta',service_workers='block');p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)))
 html=(A/'index.html').read_text()
 def sub(m):
  f=A/m[1].split('?')[0];return '<script>'+f.read_text()+'</script>' if f.is_file() else m[0]
 html=re.sub(r'<script src="([^"]+)"[^>]*>\s*</script>',sub,html).replace('<head>','<head>'+STORAGE,1)
 p.set_content(html,wait_until='domcontentloaded',timeout=15000);p.wait_for_timeout(500)
 print('startup',p.evaluate('typeof gameState'),errs,flush=True)
 print(p.evaluate('typeof R363Academy'),flush=True)
 print(p.evaluate("({player:gameState.player.name, state:typeof flashcardState,nav:typeof switchTab,lang:gameState.language})"),flush=True)
 p.evaluate("""()=>{window.confirm=()=>true;switchTab('dungeon',true);switchDungeonSubMode('kana');R352Kana.open('h');}""")
 print(p.locator('#r352-kana-root').inner_text()[:900],flush=True)
 p.evaluate("document.querySelector('#r352-kana-root [data-act=start-quiz]').click()")
 print(p.locator('#r352-kana-root').inner_text()[:300],flush=True)
 p.evaluate("""()=>{window.confirm=()=>false;const r=switchDungeonSubMode('academy');if(r!==false||!R352Kana.sessionActive()||R352Kana.sessionPaused())throw Error('cancel');window.confirm=()=>true;if(!switchDungeonSubMode('academy')||!R352Kana.sessionPaused())throw Error('pause');switchDungeonSubMode('kana');R352Kana.open('h');if(!document.querySelector('#r352-kana-root [data-act=r363-resume]'))throw Error('resume view');document.querySelector('#r352-kana-root [data-act=r363-resume]').click();if(!R352Kana.sessionActive()||R352Kana.sessionPaused())throw Error('resume');}""")
 print('PASS Kana pause/cancel/resume',flush=True)
 # Use the actual Kana catalogue to answer all questions in the UI.
 data=json.loads(re.search(r'const DATA=(\[.*?\]);const \$',(A/'modules/kana-training.js').read_text()).group(1))
 mapping={x['h']:x['r'] for x in data}
 p.evaluate("""()=>{gameState.player.name='QA Hunter'; if(!saveState())throw Error('fixture save');}""")
 for i in range(3):
  if i:p.evaluate("document.querySelector('#r352-kana-root [data-act=kana]').click();document.querySelector('#r352-kana-root [data-act=start-quiz]').click()")
  before_stats=p.evaluate('[gameState.player.xp,gameState.player.gold,gameState.player.statXp.INT]');before=before_stats[1]
  for n in range(10):
   glyph=p.locator('#r352-kana-root .glyph').inner_text()
   p.evaluate("""a=>{const b=[...document.querySelectorAll('#r352-kana-root [data-act^=answer-]')].find(b=>b.textContent===a);if(!b)throw Error('missing choice');b.click();document.querySelector('#r352-kana-root [data-act=next]').click();}""",mapping[glyph])
  after=p.evaluate('gameState.player.gold')
  print('Kana completed',i+1,'delta gold',after-before,p.locator('#r352-kana-root').inner_text()[-200:],flush=True)
  assert (after>before if i<2 else after==before)
  if i==2:assert p.evaluate('[gameState.player.xp,gameState.player.gold,gameState.player.statXp.INT]')==before_stats
 assert p.evaluate('gameState.v89Academy.rewards[formatDateKey(new Date())].quiz')==2
 print('PASS full quiz completion, shared quota, no third claim',flush=True)
 # Vocabulary session pause, resume, and discard.
 p.evaluate("""async()=>{switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');document.querySelector('#v89-academy-nav [data-mode=quiz]').click();document.querySelector('#v89-academy-panel [data-act=quiz-start]').click();if(!V89Academy.sessionActive())throw Error('vocab start');document.querySelector('#v89-academy-panel [data-act=answer]').click();const progress=document.querySelector('#v89-academy-panel progress').value;window.confirm=()=>false;if(switchTab('status')!==false)throw Error('cancel tab');window.confirm=()=>true;switchTab('status');if(!V89Academy.sessionPaused())throw Error('pause vocab');switchTab('dungeon',true);switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');document.querySelector('#v89-academy-panel [data-act=r363-resume]').click();if(document.querySelector('#v89-academy-panel progress').value!==progress)throw Error('lost answer');switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');document.querySelector('#v89-academy-panel [data-act=r363-discard]').click();if(V89Academy.sessionActive())throw Error('discard');}""")
 print('PASS Vocabulary tab cancel, answer retained, resume, discard',flush=True)
 # Due-only Vocabulary queue with future, new and due cards.
 p.evaluate("""async()=>{switchDungeonSubMode('academy');await V89Academy.openGroup('vocab');switchDungeonSubMode('flashcard');const a=flashcardState.decks.en;for(const c of a){c.status='new';c.dueAt=Date.now()-1000;}a[0].status='review';a[1].status='mastered';a[1].dueAt=Date.now()+86400000;r363OpenVocabularyReview('en');const ids=getFilteredActiveQueueIds();if(ids.length!==1||ids[0]!==a[0].id)throw Error('due-only '+ids.length);switchDungeonSubMode('academy-review');if(document.querySelector('#r352-review-root [data-r352-route=en]').disabled)throw Error('due disabled');if(document.querySelector('#r352-review-root [data-r352-route=jp]').disabled!==!flashcardState.decks.jp.some(c=>c.status!=='new'&&c.dueAt<=Date.now()))throw Error('jp');}""")
 print('PASS due-only queue and review controls',flush=True)
 # Word Training actual typed proof: pause with first answer still recorded, then finish with shared cap exhausted.
 p.evaluate("""()=>{switchDungeonSubMode('kana');R352Kana.open('h');document.querySelector('#r352-kana-root [data-act=words]').click();document.querySelector('#r355-word-root [data-act=start]').click();if(!R355Words.sessionActive())throw Error('word start');}""")
 word_before=p.evaluate('[gameState.player.xp,gameState.player.gold,gameState.player.statXp.INT]')
 for n in range(10):
  glyph=p.locator('#r355-word-root .r355-word-glyph').inner_text()
  answer=p.evaluate("""g=>{const row=R355_KANA_READINGS.find(x=>x[1]===g);if(!row)throw Error('catalog '+g);return DEFAULT_JP_VOCAB_RAW[row[0]-1][1];}""",glyph)
  p.evaluate("""a=>{const f=document.querySelector('#r355-word-form');f.querySelector('input').value=a;f.requestSubmit();}""",answer)
  if n==0:
   p.evaluate("""()=>{if(!R3Navigation.back()||!R355Words.sessionPaused())throw Error('word pause');switchDungeonSubMode('kana-words');R355Words.open('h');document.querySelector('#r355-word-root [data-act=r363-resume]').click();if(!document.querySelector('#r355-word-root [data-act=next]'))throw Error('word answer not retained');}""")
  p.evaluate("document.querySelector('#r355-word-root [data-act=next]').click()")
 assert not p.evaluate('R355Words.sessionActive()')
 assert p.evaluate('[gameState.player.xp,gameState.player.gold,gameState.player.statXp.INT]')==word_before
 assert 'Daily reward limit reached' in p.locator('#r355-word-root').inner_text()
 print('PASS word typing, answer retention, shared cap across modes',flush=True)
 # Kanji due review route, use real in-app review confirmation.
 p.evaluate("""()=>{switchDungeonSubMode('academy-review');gameState.v89Academy.kanji={...gameState.v89Academy.kanji,[V89Kanji[0].char]:{first:'2026-01-01',due:'2026-01-02',level:1}};R352Gateway.refresh();document.querySelector('#r352-review-root [data-r352-route=kanji-due]').click();}""")
 p.locator('.v92-dialog [data-yes]').wait_for(state='attached',timeout=3000)
 p.evaluate("document.querySelector('.v92-dialog [data-yes]').click()")
 p.wait_for_timeout(100)
 assert p.evaluate('V89Academy.sessionActive()')
 print('PASS Kanji due review starts directly',flush=True)
 # Invalid accuracy/short quiz no reward and daily counter untouched.
 p.evaluate("""()=>{const before=JSON.stringify(gameState.player);V89Academy.kanaQuizReward(9,9);V89Academy.kanaQuizReward(10,7);if(JSON.stringify(gameState.player)!==before)throw Error('ineligible reward');}""")
 print('PASS incomplete and low accuracy blocked',flush=True)
 # Reward pipeline failure: mock failed save and verify the player and shared ledger are rolled back.
 p.evaluate("""()=>{const day=formatDateKey(new Date());gameState.v89Academy.rewards[day].quiz=0;const before=JSON.stringify(gameState.player),ledger=JSON.stringify(gameState.v89Academy.rewards);const orig=saveState;saveState=()=>false;try{const text=V89Academy.kanaQuizReward(10,10);if(text.startsWith('+')||JSON.stringify(gameState.player)!==before||JSON.stringify(gameState.v89Academy.rewards)!==ledger)throw Error('reward rollback');}finally{saveState=orig;}}""")
 print('PASS simulated reward save failure restores player and shared ledger',flush=True)
 print('errs',errs,flush=True);assert not errs
 b.close()
