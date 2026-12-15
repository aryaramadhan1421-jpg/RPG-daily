/* SYSTEM RPG: asynchronous in-app dialogs and on-demand Sanctuary viewer. No persistence changes. */
(function(){'use strict';
 const tr=(id,en,ja)=>{let l='id';try{l=typeof v6UiLang==='function'?v6UiLang():localStorage.getItem('system_rpg_lang')||'id';}catch(_){}return l==='en'?en:l==='ja'?ja:id;};
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const sound=()=>{try{if(typeof SoundFX!=='undefined')SoundFX.playClick();}catch(_){} };
 const button=(label,cls)=>{const b=el('button',cls,label);b.type='button';return b;};
 function show(d){document.body.append(d);if(typeof d.showModal==='function'){try{d.showModal();return;}catch(_){}}const shield=el('div','system-dialog-shield');document.body.insertBefore(shield,d);d._systemShield=shield;d.setAttribute('open','');d.classList.add('system-dialog-fallback');}
 function remove(d){if(d.open&&typeof d.close==='function')d.close();d._systemShield?.remove();d.remove();}
 let active=null,viewer=null;const notices=[];
 function drain(){if(!active&&notices.length){const n=notices.shift();dialog('notice',n.message,n.options).then(n.resolve);}}
 function dialog(kind,message,options={}){
  if(active){if(kind==='notice')return new Promise(resolve=>notices.push({message,options,resolve}));return Promise.resolve(kind==='input'?null:false);}
  return new Promise(resolve=>{
   const prev=document.activeElement,d=el('dialog','system-dialog'),head=el('h2','system-dialog-title',options.title||tr('SYSTEM NOTICE','SYSTEM NOTICE','システム通知')),p=el('p','system-dialog-message',String(message)),actions=el('div','system-dialog-actions');
   head.id='system-dialog-title';d.setAttribute('aria-labelledby',head.id);d.setAttribute('aria-modal','true');p.id='system-dialog-message';d.setAttribute('aria-describedby',p.id);
   let field=null;const accept=button(options.acceptLabel||(kind==='notice'?'OK':kind==='input'?tr('Terapkan','Apply','適用'):tr('Lanjutkan','Continue','続行')),'system-dialog-accept');
   const cancel=button(options.cancelLabel||tr('Batal','Cancel','キャンセル'),'system-dialog-cancel');
   const finish=value=>{if(active?.d!==d)return;active=null;remove(d);window.R3Surfaces?.refresh();if(prev?.isConnected)prev.focus({preventScroll:true});resolve(value);queueMicrotask(drain);};
   const back=()=>finish(kind==='input'?null:kind==='notice'?true:false);
   active={d,back};d.append(head,p);
   if(kind==='input'||options.token){field=el('input','system-dialog-input');field.setAttribute('aria-label',options.token?tr('Ketik kata konfirmasi','Type confirmation word','確認の言葉を入力'):tr('Nilai progres','Progress value','進捗値'));if(options.token){field.placeholder=options.token;accept.disabled=true;field.addEventListener('input',()=>{accept.disabled=field.value.trim()!==options.token;});}else{field.value=String(options.value??'');if(options.numeric){field.type='number';field.inputMode='numeric';field.step='1';field.min=String(options.min??0);field.max=String(options.max??Number.MAX_SAFE_INTEGER);const validate=()=>{accept.disabled=field.value===''||!field.validity.valid;};field.addEventListener('input',validate);validate();}}d.append(field);}
   if(kind!=='notice')actions.append(cancel);actions.append(accept);d.append(actions);
   cancel.onclick=()=>{sound();back();};accept.onclick=()=>{if(accept.disabled)return;sound();finish(kind==='input'?field.value:true);};
   d.addEventListener('cancel',e=>{e.preventDefault();back();});d.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===field&&!accept.disabled){e.preventDefault();accept.click();}});
   show(d);(field||(kind==='notice'?accept:cancel)).focus({preventScroll:true});if(field&&kind==='input'&&field.type==='text')field.select();
  });
 }
 window.SystemDialog={ask:(message,options)=>dialog('ask',message,options),notice:(message,options)=>dialog('notice',message,options),input:(message,value,options={})=>dialog('input',message,{...options,value}),active:()=>!!active,back:()=>{if(!active)return false;active.back();return true;}};
 function openViewer(source){
  if(viewer||active)return false;const svg=source.querySelector('.sanctuary-v3-room');if(!svg)return false;
  const d=el('dialog','sanctuary-viewer'),bar=el('header','sanctuary-viewer-bar'),heading=el('h2','', 'Hunter Sanctuary'),close=button('×','sanctuary-viewer-close'),stage=el('div','sanctuary-viewer-stage'),art=svg.cloneNode(true),tools=el('footer','sanctuary-viewer-tools'),minus=button('−'),reset=button('100%'),plus=button('+'),hint=el('span','sanctuary-viewer-hint',tr('Cubit untuk zoom · Geser untuk melihat','Pinch to zoom · Drag to explore','ピンチで拡大・ドラッグで移動'));
  close.setAttribute('aria-label',tr('Tutup','Close','閉じる'));minus.setAttribute('aria-label',tr('Perkecil','Zoom out','縮小'));plus.setAttribute('aria-label',tr('Perbesar','Zoom in','拡大'));reset.setAttribute('aria-label',tr('Reset zoom','Reset zoom','拡大率を戻す'));d.setAttribute('aria-label','Hunter Sanctuary');d.setAttribute('aria-modal','true');
  bar.append(heading,close);stage.append(art);tools.append(minus,reset,plus,hint);d.append(bar,stage,tools);let scale=1,x=0,y=0,w=1,h=1;const pointers=new Map();let gesture=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function apply(){const sw=stage.clientWidth,sh=stage.clientHeight;w=Math.max(1,Math.min(sw,sh*1672/941));h=w*941/1672;const maxX=Math.max(0,(w*scale-sw)/2),maxY=Math.max(0,(h*scale-sh)/2);x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);art.style.setProperty('width',w+'px','important');art.style.setProperty('height',h+'px','important');art.style.transform=`translate(${x}px,${y}px) scale(${scale})`;reset.textContent=Math.round(scale*100)+'%';minus.disabled=scale<=1;plus.disabled=scale>=4;}
  function zoom(n,dx=0,dy=0){const next=clamp(n,1,4),ratio=next/scale;x=dx-(dx-x)*ratio;y=dy-(dy-y)*ratio;scale=next;apply();}
  const metrics=()=>{const a=[...pointers.values()];return a.length>=2?{cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,dist:Math.max(1,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))}:a.length?{cx:a[0].x,cy:a[0].y,dist:0}:null;};
  stage.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;stage.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=metrics();};
  stage.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const m=metrics(),g=gesture;if(g&&m){if(m.dist&&g.dist){const r=stage.getBoundingClientRect();zoom(scale*m.dist/g.dist,g.cx-r.left-r.width/2,g.cy-r.top-r.height/2);}x+=m.cx-g.cx;y+=m.cy-g.cy;apply();}gesture=m;};
  const end=e=>{pointers.delete(e.pointerId);gesture=metrics();};stage.onpointerup=end;stage.onpointercancel=end;stage.onlostpointercapture=end;
  stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);},{passive:false});
  minus.onclick=()=>{sound();zoom(scale/1.25);};plus.onclick=()=>{sound();zoom(scale*1.25);};reset.onclick=()=>{sound();scale=1;x=y=0;apply();};
  const resize=()=>apply();const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  function finish(){if(viewer?.d!==d)return;viewer=null;ro?.disconnect();window.removeEventListener('resize',resize);source.classList.remove('sanctuary-view-paused');remove(d);if(source.isConnected)source.focus({preventScroll:true});}
  viewer={d,finish};close.onclick=()=>{sound();finish();};d.addEventListener('cancel',e=>{e.preventDefault();finish();});source.classList.add('sanctuary-view-paused');show(d);ro?.observe(stage);window.addEventListener('resize',resize);apply();close.focus({preventScroll:true});return true;
 }
 window.SanctuaryViewer={open:openViewer,active:()=>!!viewer,back:()=>{if(!viewer)return false;viewer.finish();return true;}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(window.SystemDialog.back()||window.SanctuaryViewer.back())){e.preventDefault();e.stopImmediatePropagation();return;}const d=active?.d||viewer?.d;if(e.key==='Tab'&&d?.classList.contains('system-dialog-fallback')){const a=[...d.querySelectorAll('button:not(:disabled),input:not(:disabled)')];if(a.length&&(!d.contains(document.activeElement)||(e.shiftKey&&document.activeElement===a[0])||(!e.shiftKey&&document.activeElement===a.at(-1)))){e.preventDefault();(e.shiftKey?a.at(-1):a[0]).focus();}}},true);
})();
