"""Compare CSS extraction against Phase2; optional Chromium CSSOM/markup fixture.
Usage: python phase3-verify.py PHASE2_REPO PHASE3_REPO [BASE_BUNDLE NEW_BUNDLE]
Browser uses inline styles, no remote assets, no real user data.
"""
from pathlib import Path
import re,sys,hashlib,os
ASSETS=Path('SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets')
NAMES=['application.css','application-modern.css','application-refinements.css','application-reader.css','application-discipline.css','application-conquest-focus.css']
old,new=(Path(x)/ASSETS for x in sys.argv[1:3])
orig=(old/'styles/application.css').read_bytes()
parts=[(new/'styles'/n).read_bytes() for n in NAMES]
assert b''.join(parts)==orig,'CSS reconstruction differs'
old_html=(old/'index.html').read_text(); new_html=(new/'index.html').read_text()
old_tag='<link rel="stylesheet" href="styles/application.css?v=r3502">'
new_tags='\n'.join(f'<link rel="stylesheet" href="styles/{n}?v=phase3">' for n in NAMES)
assert old_html.replace(old_tag,new_tags)==new_html
for f in old.rglob('*'):
 if f.is_file() and f.relative_to(old).as_posix() not in ('styles/application.css','index.html'):
  assert f.read_bytes()==(new/f.relative_to(old)).read_bytes(),f
print('PASS exact CSS reconstruction, stylesheet order and all pre-existing remaining assets',flush=True)
if len(sys.argv)==5:
 from playwright.sync_api import sync_playwright
 # Browser parses every stylesheet in order; actual HTML markup, no scripts/media load.
 def fixture(root):
  text=(root/'index.html').read_text()
  text=re.sub(r'<script\b[^>]*>.*?</script\s*>','',text,flags=re.S|re.I)
  text=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text()+'</style>',text)
  text=re.sub(r'<link\b[^>]*>','',text,flags=re.I)
  return text
 profiles=[(320,640,'ja','large','midnight','dark'),(360,800,'id','small','glacier','light'),(412,915,'en','normal','royal-gold','dark'),(1366,768,'en','normal','cyber','dark')]
 with sync_playwright() as pw:
  opts={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
  b=pw.chromium.launch(headless=True,**opts)
  roots=[old,new,Path(sys.argv[3]),Path(sys.argv[4])]
  for i,profile in enumerate(profiles):
   w,h,lang,scale,theme,mode=profile; results=[]
   for root in roots:
    p=b.new_page(viewport={'width':w,'height':h},service_workers='block');p.set_content(fixture(root),wait_until='domcontentloaded',timeout=15000)
    p.evaluate('''([lang,scale,theme,mode])=>{document.documentElement.lang=lang;Object.assign(document.documentElement.dataset,{rpgTextScale:scale,theme,mode});document.documentElement.classList.toggle('dark',mode==='dark');document.querySelector('#system-splash-screen')?.style.setProperty('display','none','important');document.getAnimations().forEach(a=>a.cancel());}''',[lang,scale,theme,mode])
    # CSSOM text of each parsed rule; computed geometry/style of visible static markup.
    results.append(p.evaluate('''()=>({rules:[...document.styleSheets].flatMap(s=>[...s.cssRules].map(r=>r.cssText)),layout:[...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e instanceof HTMLElement).map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return [e.tagName,e.id,r.x,r.y,r.width,r.height,c.display,c.fontSize,c.fontFamily,c.color,c.backgroundColor,c.borderRadius,c.padding,c.margin,c.overflowX]})})'''))
    p.close()
   # raw and bundle use different URL bases, compare corresponding pairs, not cross-base.
   assert results[0]==results[1],('raw mismatch',profile)
   assert results[2]==results[3],('bundled mismatch',profile)
   print('PASS raw + bundled CSSOM and static markup layout',profile,'rules',len(results[0]['rules']),'elements',len(results[0]['layout']),flush=True)
  b.close()
