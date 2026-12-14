"""Compare Phase 1 and Phase 2 actual source with inline scripts and synthetic storage.
No HTTP, CSS/media loading, native bridge, real user data, or full browser QA claim.
Pass four asset directories: baseline raw, candidate raw, baseline bundled, candidate bundled.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys,os
STORAGE='''<script>class TestStorage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}key(n){return Array.from(this.m.keys())[n]??null}get length(){return this.m.size}}Object.defineProperty(window,'localStorage',{value:new TestStorage()});</script>'''
CHECK='''()=>{const out={}; const check=(ok,name)=>{if(!ok)throw Error(name)};
const names=['getAllQuotesPool','pickContextualOracleIndex','renderOracle','nextOracleQuote','claimDailyOracle','openAddQuoteModal','handleAddCustomQuote','syncArmoryExpirations','formatRemainingRelicTime','getEquippedRelics','getRelicPassiveBonuses','getDiscountedShopCost','statusLocale','statusText','updateStatusLocaleNodes','openTitlesModal','selectActiveTitle','cycleActiveTitle','openEditNameModal','savePlayerName'];
check(names.every(n=>typeof window[n]==='function'),'global handlers');
check(typeof gameState==='object','startup state');
for(const lang of ['id','en','ja']){window.__v6ActiveLanguage=lang;localStorage.setItem('system_rpg_lang',lang);renderOracle();updateStatusLocaleNodes();out[lang]={locale:statusLocale(),status:statusText('rankNext',{rank:'A',level:70,stat:50}),pool:getAllQuotesPool(),quote:document.getElementById('oracle-quote-text').textContent,price:getDiscountedShopCost(100),relicTime:formatRemainingRelicTime(Date.now()+3599000)};check(out[lang].locale===lang,'locale');}
// Preserve default fixture and add a synthetic owned set to test actual expiry and bonus calculations.
gameState.armory={owned:['eq_guardian','eq_merchant','eq_sage','rel_chronos'],expiresAt:{rel_chronos:Date.now()-60000},equipped:{'Tome/Tool':'rel_chronos','Accessory':'eq_merchant','Relic':'eq_sage'}};
syncArmoryExpirations();check(!gameState.armory.owned.includes('rel_chronos')&&gameState.armory.equipped['Tome/Tool']===null,'expire and unequip');
gameState.armory.equipped['Tome/Tool']='eq_guardian';const bonuses=getRelicPassiveBonuses();check(bonuses.damageReduction===.05&&bonuses.shopDiscount===.03&&bonuses.statMult.STR===.05,'relic passives');out.armory={owned:gameState.armory.owned,equipped:gameState.armory.equipped,damage:bonuses.damageReduction,discount:bonuses.shopDiscount,stats:bonuses.statMult,price:getDiscountedShopCost(100)};
openEditNameModal();document.getElementById('input-player-name').value='Phase QA Hunter';savePlayerName();check(gameState.player.name==='Phase QA Hunter','name update');
openTitlesModal();out.titleCount=document.getElementById('titles-list').children.length;check(out.titleCount===TITLES_CATALOG.length,'title list');
gameState.player.streak=0;gameState.player.longestStreak=0;selectActiveTitle('t_novice');selectActiveTitle('t_discipline');check(gameState.player.activeTitle==='t_novice','locked title rejected');gameState.player.streak=3;selectActiveTitle('t_discipline');check(gameState.player.activeTitle==='t_discipline','unlocked title accepted');out.title=gameState.player.activeTitle;
gameState.lastOracleClaimDate=null;const player=()=>[gameState.player.xp,gameState.player.gold,gameState.player.statXp.WIS];const before=player();claimDailyOracle();const after=player();claimDailyOracle();check(JSON.stringify(player())===JSON.stringify(after),'Oracle double claim blocked');check(after[1]>before[1],'reward delivered');out.reward=after.map((n,i)=>n-before[i]);
const saved=JSON.parse(localStorage.getItem('system_rpg_productivity_offline_v2'));check(saved.player.name==='Phase QA Hunter'&&saved.player.activeTitle==='t_discipline','saved fixture');out.saved=[saved.player.name,saved.player.activeTitle,saved.lastOracleClaimDate];return out;}'''
with sync_playwright() as pw:
 opts={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
 b=pw.chromium.launch(headless=True,**opts);results=[]
 for root in map(Path,sys.argv[1:]):
  ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block',timezone_id='Asia/Jakarta');p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  html=(root/'index.html').read_text()
  def sub(m):
   f=root/m[1].split('?')[0]
   if not f.is_file():return m[0]
   text=f.read_text();assert '</script' not in text.lower(),f
   return '<script>'+text+'</script>'
  html=re.sub(r'<script src="([^"]+)"[^>]*>\s*</script>',sub,html).replace('<head>','<head>'+STORAGE,1)
  p.set_content(html,wait_until='domcontentloaded',timeout=15000);p.wait_for_timeout(1000)
  results.append(p.evaluate(CHECK));p.wait_for_timeout(250);assert not errors,errors
  print('PASS startup + 20 global handlers + 3 languages + relic expiry/bonuses + name + title gating + Oracle single claim + mock save',root,flush=True);ctx.close()
 assert len(results)==4 and all(r==results[0] for r in results[1:]),'behavior mismatch'
 print('PASS all four raw/bundled fixture results identical',flush=True);b.close()
