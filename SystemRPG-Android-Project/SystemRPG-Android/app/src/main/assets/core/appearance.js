/* R340C: one appearance resolver for boot, restore and settings. No storage writes. */
(()=>{
 const themes=Object.freeze(['cyber','cursed','emerald','crimson','ink','obsidian','midnight','amethyst','crimson-red','emerald-green','royal-gold','glacier']);
 const scales=Object.freeze({small:'14.25px',normal:'15px',large:'15.75px'});
 const families=Object.freeze(['clean','cyber','tactical','hunter','elegant','techno']);
 const aliases=Object.freeze({cobalt:'cyber',solar:'crimson',monarch:'crimson'});
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const read=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
 const theme=v=>themes.includes(v)?v:(own(aliases,v)?aliases[v]:'cyber');
 function resolve(s={}){s=s||{};const z=s.fontScale??read('sysrpg_zoom_key'),f=s.fontFamily??read('sysrpg_ffam_key');return {theme:theme(s.uiTheme??read('sysrpg_theme')),mode:s.uiMode==='light'?'light':'dark',scale:own(scales,z)?z:'normal',family:families.includes(f)?f:'clean'};}
 function apply(s){const a=resolve(s),r=document.documentElement;for(const [k,v] of Object.entries({theme:a.theme,mode:a.mode,r3Font:a.family,rpgTextScale:a.scale,r344Effects:['minimal','balanced','immersive'].includes(s?.r344Effects)?s.r344Effects:'balanced',r344Accent:s?.r344Accent===false?'off':'on'}))if(r.dataset[k]!==v)r.dataset[k]=v;for(const k of ['--app-font-scale','--app-display-font'])if(r.style.getPropertyValue(k))r.style.removeProperty(k);return a;}
 function syncChrome(){const m=document.querySelector('meta[name="theme-color"]');if(m){const c=getComputedStyle(document.documentElement).getPropertyValue('--r3-bg').trim();if(c&&m.content!==c)m.content=c;}}
 window.RPGAppearance=Object.freeze({themes,scales,families,theme,resolve,apply,syncChrome});
 let saved={};try{saved=JSON.parse(read('system_rpg_productivity_offline_v2')||'null')||{}}catch(_){}apply(saved);
})();
