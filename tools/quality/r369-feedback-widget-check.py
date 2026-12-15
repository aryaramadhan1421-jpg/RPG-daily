from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,re,json,os
A=Path(sys.argv[1]);html=(A/'index.html').read_text();html=re.sub(r'<script src="([^"]+)"[^>]*>\s*</script>',lambda m:'<script>'+(A/m[1].split('?')[0]).read_text()+'</script>' if (A/m[1].split('?')[0]).is_file() else m[0],html);html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',lambda m:'<style>'+(A/m[1].split('?')[0]).read_text()+'</style>',html)
def storage(data):return '''<script>class S{constructor(){this.m=new Map(%s);this.failKey=''}getItem(k){return this.m.get(k)??null}setItem(k,v){if(k===this.failKey)throw Error('quota');this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,'localStorage',{value:new S()});</script>'''%json.dumps(data,ensure_ascii=True).replace('<','\\u003c')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);c=b.new_context(viewport={'width':320,'height':740},timezone_id='Asia/Jakarta');errors=[]
 def boot(data=[]):
  p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.set_content(html.replace('<head>','<head>'+storage(data),1),wait_until='domcontentloaded',timeout=20000);p.evaluate("()=>{gameState.player.name='QA';gameState.hunterRegistrationPending=false;document.getElementById('system-splash-screen').style.display='none';window.__v6ActiveLanguage='en';localStorage.setItem('system_rpg_lang','en');switchTab('status',true);SystemDialog.ask=async()=>true;}");return p
 def check(expr):assert p.evaluate(expr),expr
 def click(sel):p.evaluate('(s)=>{let e=document.querySelector(s);if(!e||e.disabled)throw Error("missing "+s);e.click()}',sel)
 def fill(sel,val):p.evaluate('([s,v])=>{const e=document.querySelector(s);if(!e)throw Error(s);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}',[sel,val])
 p=boot();p.evaluate("()=>{gameState.player.xp=0;gameState.v89Academy={rewards:{}};window.qaCoins=0;SoundFX.playCoin=()=>qaCoins++;}")
 check("V89Academy.kanaQuizReward(10,7).startsWith('Reward')&&qaCoins===0")
 check("V89Academy.kanaQuizReward(10,8).startsWith('+')&&qaCoins===1")
 check("V89Academy.kanaQuizReward(10,8).startsWith('+')&&qaCoins===2")
 check("!V89Academy.kanaQuizReward(10,8).startsWith('+')&&qaCoins===2")
 p.evaluate("gameState.v89Academy.rewards={};localStorage.failKey='system_rpg_productivity_offline_v2'");check("!V89Academy.kanaQuizReward(10,8).startsWith('+')&&qaCoins===2");p.evaluate("localStorage.failKey=''");print('PASS reward sound callback only for committed eligible claims',flush=True)
 p.evaluate("()=>{gameState.player.avatarType='evolution';gameState.player.avatarEvolutionId='kaze';window.AndroidBridge={updateGrowthWidgetStats:(raw,refresh)=>{window.qaWidget=JSON.parse(raw)}};r369SyncWidgetStats()}")
 check("qaWidget.avatar==='kaze-0'&&qaWidget.week.length===7&&qaWidget.gold===gameState.player.gold&&Number.isFinite(qaWidget.xpGoal)");p.evaluate("gameState.player.avatarType='photo';r369SyncWidgetStats()");check("qaWidget.avatar===''&&!('photo' in qaWidget)");print('PASS widget snapshot projection and photo exclusion (mock bridge)',flush=True)
 assert not errors,errors;b.close()
