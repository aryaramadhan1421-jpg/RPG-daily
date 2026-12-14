"""Host stylesheet + module integration fixture, no Android runtime."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
repo=Path(__file__).resolve().parents[2]; a=repo/'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'
css='\n'.join((a/'styles'/n).read_text() for n in ['themes.css','foundation-layout.css','feature-layout.css','specialized-layout.css','academy-gateway.css','application.css','application-modern.css','application-refinements.css','application-reader.css','application-discipline.css','application-conquest-focus.css','component-controls.css'])
module=(a/'modules/hunter-discipline.js').read_text()
mock='''window.DisciplineNative={config(v){window.lastConfig=JSON.parse(v)},hasPreferences(){return false},state(){return JSON.stringify({rules:[],goal:300,usage:false,overlay:false,active:false})}}; function v6UiLang(){return document.documentElement.lang||'en'};const SoundFX={muted:false,playClick(){}};const V8Core={sfxVolume:()=>.7};'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':800});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content('<html lang="en" data-theme="midnight" data-mode="dark" data-r3-font="clean" data-rpg-text-scale="normal"><head><style>'+css+'</style></head><body><main class="r3-main"><section id="tab-dungeon"><button id="dungeon-subtab-discipline">Hunter Discipline</button><section class="ma-page ma-clean" data-dungeon-page="discipline"><section id="reference" class="system-card r3-surface"><h2>Reference</h2></section><div id="hunter-discipline-root"></div></section></section></main><script>'+mock+'</script><script>'+module+'</script></body></html>');p.evaluate('HunterDiscipline.enter()')
 count=0
 for theme in ['cyber','cursed','emerald','crimson','ink','obsidian','midnight','amethyst','crimson-red','emerald-green','royal-gold','glacier']:
  for mode in ['dark','light']:
   p.evaluate('([theme,mode])=>Object.assign(document.documentElement.dataset,{theme,mode})',[theme,mode]);p.wait_for_timeout(15)
   assert p.evaluate('''()=>{let ref=getComputedStyle(document.querySelector('#reference')),card=getComputedStyle(document.querySelector('#hunter-discipline-root .system-card'));return ['backgroundColor','borderColor','borderRadius','color'].every(k=>ref[k]===card[k])}'''), (theme,mode)
   assert p.evaluate('lastConfig.theme')==mode
   assert p.evaluate('''()=>['bg','panel','raised','line','ink','muted','accent','primary','on-solid','good','gold','hp'].every(k=>/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(lastConfig[k]))'''), p.evaluate('lastConfig')
   count+=1
 print(f'PASS {count}/24 theme-mode pairs: actual shared card computed style matches reference; native config mode sync')
 count=0
 for family in ['clean','cyber','tactical','hunter','elegant','techno']:
  for scale,size in [('small','14.25px'),('normal','15px'),('large','15.75px')]:
   p.evaluate('([r3Font,rpgTextScale])=>Object.assign(document.documentElement.dataset,{r3Font,rpgTextScale})',[family,scale]);p.wait_for_timeout(15)
   assert p.evaluate('getComputedStyle(document.documentElement).fontSize')==size
   assert p.evaluate('''()=>getComputedStyle(document.querySelector('#reference h2')).fontFamily===getComputedStyle(document.querySelector('#hunter-discipline-root .ma-page-heading h2')).fontFamily''')
   assert p.evaluate('lastConfig.fontFamily')==family
   count+=1
 print(f'PASS {count}/18 font-family and scale pairs: actual host heading rule and config sync')
 assert not errors,errors
 b.close()
