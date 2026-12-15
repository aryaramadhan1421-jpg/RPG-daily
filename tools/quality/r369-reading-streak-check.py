from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys,os,json
A=Path(sys.argv[1]).resolve();errors=[]
html=(A/'index.html').read_text()
html=re.sub(r'<script src="([^"]+)"[^>]*>\s*</script>',lambda m:'<script>'+(A/m[1].split('?')[0]).read_text()+'</script>' if (A/m[1].split('?')[0]).is_file() else m[0],html)
html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',lambda m:'<style>'+(A/m[1].split('?')[0]).read_text()+'</style>',html)
def storage(data):return '''<script>class TestStorage{constructor(){this.m=new Map(%s);this.failKey=''}getItem(k){return this.m.get(k)??null}setItem(k,v){if(this.failKey===k)throw Error('test quota');this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,'localStorage',{value:new TestStorage()});</script>'''%json.dumps(data,ensure_ascii=True).replace('<','\\u003c')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);c=b.new_context(viewport={'width':320,'height':640},timezone_id='Asia/Jakarta')
 def boot(data=[]):
  p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_content(html.replace('<head>','<head>'+storage(data),1),wait_until='domcontentloaded',timeout=20000)
  p.evaluate("()=>{gameState.player.name='QA Hunter';gameState.hunterRegistrationPending=false;document.getElementById('system-splash-screen').style.display='none';window.__v6ActiveLanguage='en';localStorage.setItem('system_rpg_lang','en');switchTab('status',true);}");return p
 def check(expr):assert p.evaluate(expr),expr
 def click(sel):p.evaluate('(s)=>{let e=document.querySelector(s);if(!e||e.disabled||e.hidden)throw Error("missing "+s);e.click()}',sel)
 p=boot();p.evaluate("()=>{V6.openLibrary();V6.openArticle('7-habits',0)}");p.wait_for_timeout(150)
 print('reader',p.evaluate("()=>({n:document.querySelectorAll('.ec-reader-article>p.v6-chapter-text').length,h:document.querySelector('#v6-body').scrollHeight,client:document.querySelector('#v6-body').clientHeight})"),flush=True)
 p.evaluate("()=>{let b=document.querySelector('#v6-body'),n=document.querySelectorAll('.ec-reader-article>p.v6-chapter-text')[2];b.scrollTop+=n.getBoundingClientRect().top-b.getBoundingClientRect().top-10}");p.wait_for_timeout(450)
 check("JSON.parse(localStorage.getItem('system_rpg_v6_library'))['7-habits'].readerAnchors[0].index===2")
 click('#ec-toc-toggle');check("getComputedStyle(document.querySelector('#ec-reader-toc')).backgroundColor!=='rgba(0, 0, 0, 0)'");click('.r369-paragraph-pick summary');click('.r369-paragraph-pick button:nth-of-type(3)');click('.system-dialog-accept');p.wait_for_timeout(80);check("document.querySelectorAll('.r365-marked-paragraph').length===1&&JSON.parse(localStorage.getItem('system_rpg_v6_library'))['7-habits'].paragraphMarks['0:en'].index===2")
 click('#v7-bookmark-chapter');check("JSON.parse(localStorage.getItem('system_rpg_v6_library'))['7-habits'].chapterMarks.includes(0)")
 if os.getenv('READER_PREVIEW'):p.screenshot(path=os.environ['READER_PREVIEW'])
 click('#v6-next');p.wait_for_timeout(100);click('#v6-prev');p.wait_for_timeout(150);check("document.querySelector('#v6-body').scrollTop>50&&document.querySelectorAll('.r365-marked-paragraph').length===1");print('PASS explicit chapter route, paragraph and chapter bookmarks independent',flush=True)
 p.evaluate("V6.back()");p.evaluate("V6.openArticle('7-habits')");p.wait_for_timeout(100);check("document.querySelector('#v6-body').scrollTop>50");print('PASS library resume',flush=True)
 saved=p.evaluate('Array.from(localStorage.m.entries())');p.close();p=boot(saved);p.set_viewport_size({'width':412,'height':800});p.evaluate("()=>{V6.openLibrary();V6.openArticle('7-habits')}");p.wait_for_timeout(150)
 check("()=>{const b=document.querySelector('#v6-body'),n=document.querySelectorAll('.ec-reader-article>p.v6-chapter-text')[2];return Math.abs(n.getBoundingClientRect().top-b.getBoundingClientRect().top)<=30}");print('PASS restart and changed width anchor',flush=True)
 p.evaluate("document.querySelector('#v6-body').scrollTop=0");p.wait_for_timeout(400);click('#ec-toc-toggle');click('#r365-jump-paragraph');check("document.querySelector('#v6-body').scrollTop>50");print('PASS jump to marker',flush=True)
 click('#ec-toc-toggle');p.evaluate("localStorage.failKey='system_rpg_v6_library'");click('#r365-clear-paragraph');check("!!JSON.parse(localStorage.getItem('system_rpg_v6_library'))['7-habits'].paragraphMarks['0:en']&&!!document.querySelector('.r365-marked-paragraph')");p.evaluate("localStorage.failKey=''");click('#r365-clear-paragraph');check("!document.querySelector('.r365-marked-paragraph')&&!JSON.parse(localStorage.getItem('system_rpg_v6_library'))['7-habits'].paragraphMarks['0:en']");print('PASS marker failure and retry',flush=True)
 # Existing pixel-only saves remain readable.
 p.evaluate("()=>{V6.close();let s=JSON.parse(localStorage.getItem('system_rpg_v6_library'));s['7-habits'].readerPositions[0]=130;delete s['7-habits'].readerAnchors;localStorage.setItem('system_rpg_v6_library',JSON.stringify(s));V6.openLibrary();V6.openArticle('7-habits',0)}");p.wait_for_timeout(150);check("Math.abs(document.querySelector('#v6-body').scrollTop-130)<3");print('PASS legacy pixel fallback',flush=True)
 # Stress TOC controls and body at three profiles with actual rendered locale.
 for width,lang in [(320,'ja'),(360,'id'),(412,'en')]:
  p.set_viewport_size({'width':width,'height':640});p.evaluate("l=>{V6.close();window.__v6ActiveLanguage=l;localStorage.setItem('system_rpg_lang',l);document.documentElement.dataset.rpgTextScale='large';V6.openLibrary();V6.openArticle('7-habits',0);document.querySelector('#ec-toc-toggle').click()}",lang);p.wait_for_timeout(100)
  check("()=>{let t=document.querySelector('#ec-reader-toc'),b=document.querySelector('#v6-body');return t.scrollWidth<=t.clientWidth+1&&b.scrollWidth<=b.clientWidth+1}")
 print('PASS reader TOC 3 profiles, Large',flush=True)
 p.wait_for_timeout(3800)
 p.evaluate("()=>{V6.close();window.__v6ActiveLanguage='en';localStorage.setItem('system_rpg_lang','en');switchTab('quests',true);gameState.player.streak=6;gameState.player.longestStreak=6;gameState.lastStreakDate=null;gameState.activeDayThresholdPct=70;gameState.streakThresholdPct=70;gameState.quests=Array.from({length:1},(_,i)=>({id:'qa_'+i,title:'QA daily',category:'Daily Quest',timeSlot:'Fleksibel',stat:'INT',xp:10,gold:10,trackingType:'check',activeDays:[0,1,2,3,4,5,6],completed:false}));saveState();renderAll()}")
 p.evaluate("gameState.player.xp=0");check("toggleQuest('qa_0')===true&&gameState.player.streak===7");p.wait_for_timeout(550);check("document.querySelector('#r365-streak-feedback.is-large .r365-streak-counter').textContent==='7'");check("document.querySelectorAll('#r365-streak-feedback .r365-streak-counter b').length===1")
 p.wait_for_timeout(480)
 if os.getenv('STREAK_PREVIEW'):p.screenshot(path=os.environ['STREAK_PREVIEW'])
 check("toggleQuest('qa_0')===true&&gameState.player.streak===6");p.wait_for_timeout(550);check("document.querySelector('#r365-streak-feedback.is-large.is-down .r365-streak-counter').textContent==='6'")
 check("toggleQuest('qa_0')===true&&gameState.player.streak===7");p.wait_for_timeout(550);check("document.querySelector('#r365-streak-feedback.is-large.is-up .r365-streak-counter').textContent==='7'");print('PASS actual quest check/uncheck/recheck, one number, large repeat',flush=True)
 p.wait_for_timeout(1900);check("!document.querySelector('#r365-streak-feedback')");p.evaluate("localStorage.failKey='system_rpg_productivity_offline_v2'");check("toggleQuest('qa_0')===false&&gameState.player.streak===7&&!document.querySelector('#r365-streak-feedback')");p.evaluate("localStorage.failKey=''");print('PASS failed quest commit no streak notification',flush=True)
 p.evaluate("document.documentElement.dataset.r331Motion='off'");check("toggleQuest('qa_0')===true&&document.querySelector('#r365-streak-feedback .r365-streak-counter b').getAnimations().length===0");print('PASS motion Off',flush=True)
 p.emulate_media(reduced_motion='reduce');p.evaluate("document.documentElement.dataset.r331Motion='smooth'");check("toggleQuest('qa_0')===true&&document.querySelector('#r365-streak-feedback .r365-streak-counter b').getAnimations().length===0");print('PASS reduced motion',flush=True)
 assert not errors,errors;print('PASS zero page errors',flush=True);b.close()
