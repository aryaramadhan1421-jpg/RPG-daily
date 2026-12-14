"""Component checks against current repository JS, in synthetic browser contexts.
Not full app, native Android, backup import/export UI, or deployed Web tests.
"""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'

def data_checks(browser):
    # Synthetic storage adapter fixture; no browser origin or user data.
    p=browser.new_page(timezone_id='Asia/Jakarta')
    p.set_content('<html><body></body></html>')
    p.add_script_tag(content='''class QAStorage {constructor(){this.data=new Map()} getItem(k){return this.data.get(k)??null} setItem(k,v){this.data.set(k,String(v))}} Object.defineProperty(window,'localStorage',{value:new QAStorage()});''')
    p.add_script_tag(content='''let gameState={player:{streak:1,shields:2},v97Freeze:{purchases:{},uses:{}},history:{evaluations:{}}};const V97_FREEZE_WEEKLY_LIMIT=2;function formatDateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}window.SystemDialog={notice(){}};''')
    for name in ['engines/health.js','engines/streak.js','storage/history.js']:
        p.add_script_tag(path=str(ASSETS/name))
    result=p.evaluate('''()=>{
      const pass=[];function check(ok,label){if(!ok)throw Error(label);pass.push(label)}
      for(const [pct,damage] of [[0,25],[49,25],[50,20],[69,20],[70,15],[79,15],[80,10],[89,10],[90,5],[99,5],[100,0]])check(evaluateDailyTier(pct/100,100).rawDamage===damage,'HP boundary '+pct);
      for(const [streak,multiplier] of [[0,1],[1,1.05],[10,1.5],[50,1.5]]){gameState.player.streak=streak;check(getStreakMultiplier()===multiplier,'streak multiplier '+streak)}
      gameState.player.streak=1;const sunday='2026-12-13',monday='2026-12-14';
      check(v97FreezeWeek(sunday)==='2026-12-07'&&v97FreezeWeek(monday)===monday,'Monday boundary');
      for(let i=0;i<3;i++)v97FreezeLog('purchases',v97FreezeWeek(sunday));
      check(v97FreezePurchaseCount(sunday)===2&&v97FreezeBought(sunday)&&!v97FreezeBought(monday),'weekly ledger cap and reset');
      check(v97CanUseFreeze(monday),'eligible freeze');v97FreezeLog('uses',monday);check(!v97CanUseFreeze(monday),'no repeated use');
      gameState.player.shields=0;check(!v97CanUseFreeze('2026-12-15'),'no shield no use');
      const s={player:{name:'QA',gold:12345},quests:[{id:'q1'}],futureField:{preserve:true},history:{logs:[{dateStr:'2026-10-01',id:'a'},{dateStr:'2026-10-01',id:'a'},{dateStr:monday,id:'b'}],growthEvents:[{date:'2026-10-01',id:'c'}]}};
      V84History.archive(s,monday);check(V84History.count(s,'logs')===3&&V84History.count(s,'growthEvents')===1,'archive retains records including repeated ID');
      const raw=JSON.stringify(s);V84History.archive(s,monday);check(JSON.stringify(s)===raw,'archive idempotent');
      const key='system_rpg_productivity_offline_v2';check(V84History.validRaw(raw)&&!V84History.validRaw('{')&&!V84History.validRaw(JSON.stringify({player:{},quests:[{}]})),'reject invalid save schema');
      check(V84History.write(key,raw)==='local'&&V84History.read(key)===raw,'mock local exact round trip');
      let rejected=false;try{V84History.write(key,'{}',true)}catch(e){rejected=true}check(rejected&&V84History.read(key)===raw,'invalid restore preserves old save');
      const orig=QAStorage.prototype.setItem;QAStorage.prototype.setItem=function(){throw Error('QA injected write failure')};rejected=false;try{V84History.write(key,raw+' ')}catch(e){rejected=true}finally{QAStorage.prototype.setItem=orig}check(rejected&&V84History.read(key)===raw,'failed write preserves old save');
      localStorage.setItem(key,V84History.marker);rejected=false;try{V84History.read(key)}catch(e){rejected=true}check(rejected&&V84History.isBlocked(),'missing native state locks storage');
      rejected=false;try{V84History.write(key,raw)}catch(e){rejected=true}check(rejected&&localStorage.getItem(key)===V84History.marker,'blocked save cannot overwrite marker');
      window.AndroidBridge={loadLargeState:()=>raw,saveLargeState:()=>false};rejected=false;try{V84History.write(key,raw,true)}catch(e){rejected=true}check(rejected&&localStorage.getItem(key)===V84History.marker,'native restore failure preserves marker');
      window.AndroidBridge.saveLargeState=()=>true;check(V84History.write(key,raw,true)==='native'&&!V84History.isBlocked()&&V84History.read(key)===raw,'explicit valid restore unlocks mock native storage');
      return pass;
    }''')
    for label in result:print('PASS',label,flush=True)
    p.close()

def layout_checks(browser):
    p=browser.new_page(viewport={'width':320,'height':640})
    p.set_content('''<style>button{position:absolute;width:100px;height:40px;left:20px;top:20px}#overlay{position:fixed;inset:0;background:#fff}#inside{top:70px}#blocker{position:absolute;top:70px;left:20px;width:100px;height:40px;background:red}#player-portrait-btn{top:160px;overflow:visible} .v973-layer-frame{position:absolute;inset:-9px;pointer-events:none}#long{top:250px;width:50px;white-space:nowrap;overflow:hidden}</style><button id="background">Behind</button><div id="overlay" aria-modal="true"><button id="inside">Inside</button><div id="blocker"></div><button id="player-portrait-btn" class="v973-has-frame"><span class="v973-layer-frame"></span>Avatar</button><button id="long">LongLongLongLongLong</button></div>''')
    js=(ROOT/'qa/layout_scan.js').read_text()
    r=p.evaluate(js); flags={(x['element']['id'],x['type']):x['classification'] for x in r}
    expected={('background','center-occluded'):'expected-background-candidate',('inside','center-occluded'):'review',('player-portrait-btn','button-horizontal-overflow'):'expected-decoration-candidate',('long','button-horizontal-overflow'):'review'}
    for key,value in expected.items():
        assert flags.get(key)==value,(key,value,r)
        print('PASS',key,value,flush=True)
    p.locator('#player-portrait-btn').evaluate("e=>e.append(document.createTextNode(' LongLongLongLongLongLongLongLongLongLongLongLong'))")
    r=p.evaluate(js);assert any(x['element']['id']=='player-portrait-btn' and x['type']=='button-horizontal-overflow' and x['classification']=='review' for x in r),r
    print('PASS real portrait content overflow still review',flush=True);p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        opts={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
        browser=pw.chromium.launch(headless=True,**opts)
        try:
            {'data':data_checks,'layout':layout_checks}[sys.argv[1]](browser)
        finally:browser.close()
