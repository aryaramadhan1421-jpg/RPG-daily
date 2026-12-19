/* Hunter Discipline — R360.1 host-native experience; no Shadow DOM or standalone design system. */
(()=>{
  const mount=document.getElementById('hunter-discipline-root'),
    gateway=document.getElementById('dungeon-subtab-discipline');
  if(!mount||!gateway)return;
  const native=window.DisciplineNative;
  if(!native){
    gateway.hidden=true;
    gateway.style.display='none';
    return;
  }
  const hostLang=()=>typeof v6UiLang==='function'?v6UiLang():'en';
  const hostSound=()=>{
    try{
      SoundFX.playClick();
    }catch(_){}
  };
  const visible=()=>!mount.closest('.hidden')&&!document.hidden;
  const scrollNode=()=>{
    let n=mount.parentElement;
    while(n&&n!==document.body){
      if(/auto|scroll/.test(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight)return n;
      n=n.parentElement;
    }
    return document.scrollingElement;
  };
  const scrollY=()=>scrollNode()?.scrollTop||0;
  const scrollTo=y=>{
    let n=scrollNode();
    if(n)n.scrollTop=y;
  };
  let instance=null,visited=false,lastConfig="";
  const syncConfig=(force=false)=>{
    if(!force&&!visited&&!native.hasPreferences?.())return;
    try{
      const cs=getComputedStyle(document.documentElement),
        cfg={
        lang:hostLang(),
        theme:document.documentElement.dataset.mode,
        sfx:!SoundFX.muted,
        volume:V8Core.sfxVolume(),
        fontScale:parseFloat(cs.fontSize)/15,
        fontFamily:document.documentElement.dataset.r3Font||'clean'
      };
      for(const k of ['bg','panel','raised','line','ink','muted','accent','primary','on-solid','good','gold','hp'])cfg[k]=cs.getPropertyValue('--r3-'+k).trim();
      const raw=JSON.stringify(cfg);
      if(raw!==lastConfig){
        lastConfig=raw;
        native.config(raw);
      }
    }catch(_){}
  };
  const controller=window.HunterDiscipline={
    supported:true,
    enter(){
      visited=true;
      syncConfig();
      if(!instance)instance=init();
      instance.enter();
    },
    leave(){
      instance?.leave();
    },
    back(){
      if(!visible()||!instance)return false;
      return instance.goBack();
    },
    receiveState(x){
      instance?.receiveState(x);
    },
    receiveApps(x){
      instance?.receiveApps(x);
    },
    receiveStats(x){
      instance?.receiveStats(x);
    },
    result(x){
      instance?.result(x);
    },
    error(x){
      instance?.error(x);
    },
    openFromIntent(id,help){
      if(typeof switchTab!=='function')return;
      switchTab('dungeon',true);
      switchDungeonSubMode('discipline');
      if(id)instance?.openRule(id,help);
    },
    syncConfig
  };
  window.addEventListener('system-language-changed',()=>{
    syncConfig();
    if(visible())instance?.enter();
  });
  document.addEventListener("visibilitychange",()=>{
    if(visible())instance?.enter();
  });
  new MutationObserver(()=>syncConfig()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-mode','data-rpg-text-scale','data-r3-font','style']});
  document.addEventListener('change',e=>{
    if(e.target.closest('#r331-sound,#r331-font-family'))syncConfig();
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='r331-sfx')syncConfig();
  });
  syncConfig();
  function init(){
    const root=mount,api={};
    root.innerHTML='<div id="hd-shell"></div><div id="hd-pop"></div>';

const $=s=>root.querySelector(s),
      esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
      shield:'<path d="M12 22s8-3.8 8-11V5l-8-3-8 3v6c0 7.2 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
      gear:'<circle cx="12" cy="12" r="3"/><path d="m10 2 4 0 1 3 3 1 3 0 1 4-2 2 0 3 2 2-2 4-3-1-3 1-1 2h-4l-1-3-3-1-3 0-1-4 2-2 0-3-2-2 2-4 3 1 3-1Z" transform="translate(1 0) scale(.9)"/>',
      back:'<path d="m15 18-6-6 6-6"/>',
      right:'<path d="m9 18 6-6-6-6"/>',
      plus:'<path d="M12 5v14M5 12h14"/>',
      pie:'<path d="M11 3a9 9 0 1 0 10 10H11Z"/><path d="M14 2v8h8a8 8 0 0 0-8-8Z"/>',
      timer:'<circle cx="12" cy="14" r="8"/><path d="M12 10v5l3 2M9 2h6M12 2v4"/>',
      calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
      lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
      layers:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
      phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
      check:'<path d="m5 12 4 4L19 6"/>',
      help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 0-1 1-1 2m0 3h.01"/>',
      moon:'<path d="M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z"/>',
      dots:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
      search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
      target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>'
    };
Object.assign(paths,{
      social:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
      play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
      message:'<path d="M21 11a9 9 0 0 1-9 9H3l2-4a9 9 0 1 1 16-5Z"/>',
      work:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18"/>',
      education:'<path d="m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6"/>',
      game:'<rect x="2" y="7" width="20" height="12" rx="5"/><path d="M7 10v6m-3-3h6m5-1h.01m4 3h.01"/>',
      shopping:'<path d="M4 7h16l-1 14H5zM8 7a4 4 0 0 1 8 0"/>',
      wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M21 10h-6v5h6"/>',
      news:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
      folder:'<path d="M3 5h7l2 3h9v12H3z"/>'
    });
const ico=(n,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.shield}</svg>`;

const N=window.DisciplineNative, palette=['#e4767e','#c78ad2','#79cda6','#e0b778','#8b9de0','#70bbd7','#68778e'];
    let s={rules:[],theme:'dark',goal:300},
      page='loading',
      days=1,
      data=null,
      apps=[],
      draft=null,
      selected=null,
      guide=0,
      permissionReturn='home',
      detail=null,
      category=false,
      search='',
      focus=-1,
      lang='en',
      todayData=null,
      showAll=false,
      donutFocus=-1,
      ruleId=null,
      analyticsScroll=0,
      detailId=null,
      refreshing=false,
      statsCache={},
      analyticsDays=1,
      categoryKey=null,
      categoryParent="analytics",
      manageKey=null,
      lastRenderedPage=null,
      pendingScroll=null,
      periodAnchor=null;
    const T=(a,b,c)=>lang==='id'?b:lang==='ja'?c:a;
    const fmt=ms=>{
      let m=Math.floor(Math.max(0,ms||0)/60000);
      return m<60?`${m}m`:`${Math.floor(m/60)}h ${m%60}m`
    };
    const btn=(t,a,c='')=>`<button data-act="${a}" class="${c.includes('iconbtn')?'r3-icon-button':'r3-button'} ${c.includes('primary')?'r3-primary':''} ${c}">${t}</button>`;
    const card=x=>`<section class="system-card r3-surface card">${x}</section>`;
    const icon=(a)=>a?.icon?`<span class="appicon"><img src="${esc(a.icon)}" alt=""></span>`:`<span class="tile r3-gateway-icon">${ico('phone')}</span>`;
    const find=id=>apps.find(a=>a.id===id)||data?.apps.find(a=>a.id===id)||todayData?.apps.find(a=>a.id===id)||{id,name:id};
    const appRow=(a,extra='',act='')=>`<button class="listrow" data-act="${act}">${icon(a)}<span class="grow">${esc(a.name)}</span>${extra}</button>`;
    const types=()=>[T('Daily Limit','Batas harian','毎日の上限'),T('Schedule','Jadwal','スケジュール'),T('Instant Restriction','Pembatasan langsung','即時制限')];
    const modes=['Normal','Strict','Strict'];
    const modeName=m=>m===0?L('Normal','Normal','通常'):L('Strict','Ketat','厳格');
    const header=(t,sub='')=>`<header class="ma-page-heading"><div class="grow"><p class="ma-page-kicker">SYSTEM RPG</p><h2>${t}</h2>${sub?`<p>${sub}</p>`:''}</div></header>`;
    const toast=t=>{
      if(typeof spawnFloatingReward==='function'&&document.getElementById('floating-container')){
        spawnFloatingReward(t);
        return;
      }
      let el=document.getElementById('v7-ui-toast');
      if(!el){
        el=document.createElement('div');
        el.id='v7-ui-toast';
        el.className='v7-ui-toast hd-toast-fallback';
        el.setAttribute('role','status');
        el.setAttribute('aria-live','polite');
        document.body.append(el);
      }
      el.textContent=t;
      clearTimeout(toast.timer);
      toast.timer=setTimeout(()=>el.remove(),3400)
    };
    const modal=x=>{
      let pop=$('#hd-pop');
      pop.innerHTML=`<dialog class="system-dialog modal" aria-modal="true">${x}</dialog>`;
      let d=pop.firstElementChild;
      d.querySelector('h2')?.classList.add('system-dialog-title');
      d.addEventListener('cancel',e=>{
        e.preventDefault();
        pop.innerHTML=''
      });
      try{
        d.showModal()
      }catch(_){
        d.setAttribute('open','')
      }
    };
    const history=[];
    function go(p,restore=null,replace=false){
      pendingScroll=null;
      periodAnchor=null;
      let prev=page;
      if(!restore&&!replace&&prev!=='loading'&&prev!==p)history.push({
        page:prev,
        scroll:scrollY(),
        days,
        focus,
        donutFocus,
        detail,
        detailId,
        categoryParent,
        categoryKey,
        manageKey,
        showAll
      });
      page=p;
      if(restore){
        ({days,focus,donutFocus,detail,detailId,categoryParent,categoryKey,manageKey,showAll}=restore);
      }else{
        focus=-1;
        donutFocus=-1;
      }
      if(p==='home'){
        days=1;
        data=todayData;
      }else data=statsCache[days]||null;
      if(['choose','categories','ruleDetail'].includes(p)||(p==='home'&&s.rules.length))loadApps();
      if(s.usage&&['home','analytics','detail','categoryDetail','ruleDetail'].includes(p)){
        requestStats(p==='home'||p==='ruleDetail'?1:days);
        if(p==='analytics'&&days!==1&&!todayData)requestStats(1);
      }
      render();
      scrollTo(restore?.scroll||0);
      if(restore)requestAnimationFrame(()=>scrollTo(restore.scroll));
    }
    function previous(){
      let h=history.pop();
      if(h)go(h.page,h,true);else if(page!=='home'&&page!=='intro')go('home',null,true);else switchDungeonSubMode('gateway');
    }
    function returnHome(){
      let h=history.find(x=>x.page==='home');
      history.length=0;
      go('home',h||null,true);
    }
    let appLoading=false,appLoadedAt=0;
    const inFlight=new Set();
    function loadApps(){
      if(!visible()||appLoading||Date.now()-appLoadedAt<30000)return;
      appLoading=true;
      N.apps()
    }
    function requestStats(n){
      if(!visible()||inFlight.has(n))return;
      inFlight.add(n);
      refreshing=true;
      N.stats(n)
    }
    ;
    function seg(labels,value,key){
      return `<div class="seg">${labels.map((n,i)=>btn(n,`${key}:${i}`,i===value?'on':'')).join('')}</div>`
    }
api.receiveState=x=>{
      let old=s;
      persistDraft();
      s={...x,analytics:true};
      lang=hostLang();
      if(!visible())return;
      if(!s.usage){
        data=null;
        todayData=null;
        statsCache={};
        inFlight.clear();
      }
      if(todayData&&new Date(todayData.updated).toDateString()!==new Date().toDateString()){
        todayData=null;
        data=null;
        statsCache={};
      }
      if(!s.analytics&&page==='analytics'&&permissionReturn!=='analytics'&&old.analytics)page='home';
      if(page==='loading'){
        page=s.intro||s.rules.length?'home':'intro';
        if(s.rules.length)loadApps();
      }
      if(page==='permissions'&&permissionReturn==='analytics'&&s.usage){
        permissionReturn='home';
        days=1;
        returnHome();
        return;
      }
      if(page==='permissions'&&permissionReturn==='create'&&s.usage&&s.overlay){
        permissionReturn='home';
        go('create',null,true);
        if(draft&&!draft.id&&!draft.apps.length){
          selected=new Set();
          search='';
          go('choose');
        }
        return;
      }
      if(page==='guide'&&api.guideBack==='permissions'&&((permissionReturn==='analytics'&&s.usage)||(permissionReturn==='create'&&s.usage&&s.overlay))){
        page='permissions';
        api.receiveState(x);
        return;
      }
      render();
      if(s.usage&&(page==='home'||page==='analytics'||page==='ruleDetail')&&(s.analytics||s.rules.some(ruleOn)))requestStats(page==='analytics'?days:1);
    };
    api.receiveApps=x=>{
      appLoading=false;
      appLoadedAt=Date.now();
      persistDraft();
      apps=x;
      if(['home','ruleDetail','choose','categories','create'].includes(page))render()
    };
    api.receiveStats=x=>{
      inFlight.delete(x.days);
      refreshing=inFlight.size>0;
      if(!s.usage)return;
      statsCache[x.days]=x;
      if(x.days===1)todayData=x;
      if(x.days===days){
        data=x;
        if(page==='detail'&&detailId){
          let found=x.apps.find(a=>a.id===detailId);
          detail=found||{...find(detailId),ms:0,daily:Array(days).fill(0),hourly:Array(24).fill(0)};
        }
      }
      if(['home','analytics','detail','categoryDetail','ruleDetail'].includes(page)&&(data?.days===days||pendingScroll===null))render()
    };
    api.openRule=(id,help=false)=>{
      if(s.rules.some(r=>r.id===id)){
        ruleId=id;
        go('ruleDetail');
        if(help)handle('helpRule:'+s.rules.findIndex(r=>r.id===id))
      }
    };
    api.result=()=>{
      returnHome();
      actionSaved(T('Saved','Tersimpan','保存しました'))
    };
    api.error=t=>toast(({
      "An app already has this restriction. Edit the existing rule.":L('An app already has this restriction. Edit the existing rule.','Aplikasi sudah memiliki pembatasan ini. Edit aturan yang ada.','既存の制限を編集してください。'),
      "Schedule overlaps an existing rule. Edit that rule.":L('Schedule overlaps an existing rule. Edit that rule.','Jadwal bertumpuk. Edit aturan yang ada.','既存の予定と重複しています。'),
      "Confirmation does not match":L('Confirmation does not match','Konfirmasi belum sesuai','確認文が一致しません'),
      "Select eligible apps":L('Select eligible apps','Pilih aplikasi yang dapat dibatasi','制限できるアプリを選択'),
      "Grant required permissions first":L('Grant required permissions first','Berikan izin yang diperlukan dahulu','必要な権限を許可してください')
    })[t]||t);
    api.goBack=()=>{
      if($('#hd-pop').querySelector('.modal')){
        $('#hd-pop').innerHTML='';
        return true;
      }
      if(page==='categories'&&manageKey!==null){
        manageKey=null;
        render();
        scrollTo(0);
        return true;
      }
      previous();
      return true;
    };
const L=(a,b,c)=>T(a,b,c);
    const periodName=()=>days===1?L('Today','Hari ini','今日'):days===7?L('Last 7 days','7 hari terakhir','過去7日間'):L('Last 30 days','30 hari terakhir','過去30日間');
    const loc=()=>({en:'en-GB',id:'id-ID',ja:'ja-JP'}[lang]||'en-GB');
    const dateAt=i=>{
      let d=new Date(data?.updated||Date.now());
      d.setDate(d.getDate()-(days-1-i));
      return d
    };
    const dateText=i=>dateAt(i).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'short'});
    const rangeText=()=>days===1?dateText(0):`${dateText(0)} – ${dateText(days-1)}`;
function periodFilter(){
      return seg([L('Today','Hari ini','今日'),L('Week','Minggu','週'),L('Month','Bulan','月')],[1,7,30].indexOf(days),'period')
    }
function donut(list){
      let total=list.reduce((n,a)=>n+a.ms,0),off=0,sel=list[donutFocus];
      let pt=a=>[120+78*Math.cos(a),103+78*Math.sin(a)].map(x=>x.toFixed(3)).join(' ');
      return `<svg class="chart" viewBox="0 0 240 210" aria-label="${esc(L('Recorded app usage','Penggunaan aplikasi tercatat','記録されたアプリ使用時間'))}"><circle cx="120" cy="103" r="78" stroke="var(--raised)" stroke-width="17" fill="none"/>${list.map((a,i)=>{
        let span=total?a.ms/total*Math.PI*2:0,o=off-Math.PI/2;
        off+=span;
        let gap=Math.min(.015,span/5),end=o+span-gap,start=o+gap;
        return span<=0?'':`<path data-act="slice:${i}" d="M ${pt(start)} A 78 78 0 ${end-start>Math.PI?1:0} 1 ${pt(end)}" fill="none" stroke="${a.color||palette[i%7]}" stroke-width="${donutFocus===i?22:17}" opacity="${donutFocus<0||donutFocus===i?1:.35}" style="cursor:pointer;pointer-events:visibleStroke"/>`
      }).join('')}<text x="120" y="98" class="hd-donut-value" text-anchor="middle" font-weight="700">${fmt(sel?sel.ms:total)}</text><text x="120" y="119" class="sub hd-donut-caption" text-anchor="middle">${sel?`${Math.round(sel.ms/Math.max(1,total)*100)}%`:L('Recorded usage','Penggunaan tercatat','記録された使用時間')}</text></svg>`
    }
function chartValues(a){
      if(days===1){
        return Array.from({length:8},(_,i)=>({
          v:a.slice(i*3,i*3+3).reduce((n,v)=>n+(v||0),0),
          label:String(i*3).padStart(2,'0'),
          title:`${String(i*3).padStart(2,'0')}:00 – ${String((i+1)*3).padStart(2,'0')}:00`,
          future:i*3>new Date().getHours(),
          known:!!data?.coverage?.[0]&&i*3<=new Date().getHours(),
          partial:data?.coverage?.[0]===1
        }));
      }
      if(days===7)return a.map((v,i)=>({
        v,
        label:dateAt(i).toLocaleDateString(loc(),{weekday:'short'}),
        title:dateText(i),
        known:!!data?.coverage?.[i],
        partial:data?.coverage?.[i]===1
      }));
      return Array.from({length:Math.ceil(a.length/5)},(_,i)=>{
        let start=i*5,end=Math.min(start+4,a.length-1),cov=data?.coverage?.slice(start,end+1)||[];
        return {
          v:a.slice(start,end+1).reduce((n,v)=>n+v,0),
          label:`${dateAt(start).getDate()}–${dateAt(end).getDate()}`,
          title:`${dateText(start)} – ${dateText(end)}`,
          known:cov.some(Boolean),
          partial:cov.some(v=>v!==2)||cov.length!==end-start+1
        }
      });
    }
function bars(a,withFilter=false){
      if(!a?.length)return '';
      let items=chartValues(a),
        max0=Math.max(0,...items.filter(x=>x.known).map(x=>x.v)),
        unit=days===1?60000:3600000,
        step0=max0/unit/4,
        step=[.25,.5,1,2,3,5,10,15,20,30,45,60,90,120,180,240].find(v=>v>=step0)||Math.ceil(step0),
        max=step*4*unit;
      if(focus>=items.length)focus=-1;
      let chosen=focus>=0?items[focus]:{
        title:periodName(),
        v:items.filter(x=>x.known).reduce((n,x)=>n+x.v,0),
        known:items.some(x=>x.known),
        partial:items.some(x=>x.partial)
      };
      let axis=n=>`${Number((n/unit).toFixed(2))}${days===1?'m':'h'}`;
      return `<h2>${L('Usage Activity','Aktivitas penggunaan','利用状況')}</h2>${withFilter?periodFilter():''}<small>${L('Recorded app usage over time','Durasi penggunaan berdasarkan waktu','時間別の記録された利用時間')}</small><div class="selectinfo tight"><div class="row"><small class="grow">${esc(chosen.title)}</small>${focus>=0?btn(L('Reset','Reset','リセット'),'bar:-1','link'):''}</div><strong class="big accent">${chosen.known?fmt(chosen.v):'—'}</strong><small>${chosen.known?(chosen.partial?L('Partial recorded usage','Penggunaan tercatat sebagian','一部の利用記録'):L('Recorded app usage','Penggunaan tercatat','記録された利用時間')):(chosen.future?L('Upcoming interval','Waktu belum terjadi','まだ先の時間帯'):L('History unavailable','Riwayat tidak tersedia','履歴なし'))}</small></div><small>${L('Usage duration','Durasi penggunaan','利用時間')} (${days===1?L('minutes','menit','分'):L('hours','jam','時間')})</small><div class="usagegraph"><div class="axis">${[1,.75,.5,.25,0].map(n=>`<span>${axis(max*n)}</span>`).join('')}</div><div><div class="plot">${items.map((x,i)=>`<button class="${i===focus?'on ':''}${x.known?'':x.future?'future':'missing'}" data-act="bar:${i}" aria-label="${esc(x.title)}: ${x.known?fmt(x.v):L('No data','Tidak ada data','データなし')}" aria-pressed="${i===focus}"><i style="height:${x.known?Math.max(1,x.v/max*100):3}%"></i></button>`).join('')}</div><div class="xlabels">${items.map(x=>`<span>${esc(x.label)}</span>`).join('')}</div><small style="display:block;text-align:center;margin-top:5px">${days===1?L('Time of day (3-hour intervals)','Jam (interval 3 jam)','時間帯（3時間ごと）'):(days===30?L('Date range (5 days)','Rentang tanggal (5 hari)','日付範囲（5日間）'):L('Date','Tanggal','日付'))}</small></div></div><small class="hd-chart-hint">${L('Tap a bar to see details. Dashed bars: unavailable history. Faint bars: upcoming time.','Ketuk batang untuk melihat detail. Batang bergaris: riwayat tidak tersedia. Batang samar: waktu mendatang.','棒をタップして詳細を表示。斜線は履歴なし、薄い棒は未来の時間帯。')}</small>`
    }
function statsReady(){
      return data&&data.available&&data.days===days
    }
    function goalCard(){
      let td=todayData,
        valid=td?.available&&td.coverage?.[0]>0,
        goal=s.goal*60000,
        used=valid?td.total:0,
        c=used>goal?'var(--hd-target-over)':used>=goal*.9?'var(--gold)':'var(--good)';
      return card(`<div class="row between"><h2>${L('Daily Screen Time Target','Target batas waktu layar','1日の利用時間目安')}</h2>${btn(ico('target'),'goal','iconbtn outline')}</div><div class="statline"><strong class="big">${valid?fmt(used):'—'}</strong><small>/ ${fmt(goal)}</small><span class="goal-percent" style="color:${c}">${valid?Math.round(used/goal*100)+'%':'—'}</span></div><div class="bar progress-track"><span style="background:${c};width:${valid?Math.min(100,used/goal*100):0}%"></span></div><small style="color:${valid?c:'var(--muted)'}">${valid?(used<=goal?`${fmt(goal-used)} ${L('remaining today','tersisa hari ini','本日の残り')}`:`${fmt(used-goal)} ${L('over target','melebihi target','目標超過')}`):L('Today’s data unavailable','Data hari ini belum tersedia','今日のデータなし')}</small><small>${L('Based on recorded app usage.','Berdasarkan penggunaan aplikasi tercatat.','記録されたアプリ利用に基づきます。')}</small>`)
    }
function analyticsCard(full){
      if(!s.usage||!s.analytics)return card(`${sectionHead('pie','Digital Awareness',L('Understand your digital habits','Pahami kebiasaan digitalmu','デジタル習慣を理解する'))}<div class="center stack">${ico('pie',52)}<p>${L('Understand your digital habits','Pahami kebiasaan digitalmu','デジタル習慣を理解する')}</p></div>${btn(L('Grant Usage Access','Izinkan akses penggunaan','使用状況へのアクセスを許可'),'enable','primary')}`);
      if(!statsReady())return card(`${sectionHead('pie','Digital Awareness',L('Understand your digital habits','Pahami kebiasaan digitalmu','デジタル習慣を理解する'))}<small>${data&&!data.available?L('No available usage history.','Riwayat penggunaan belum tersedia.','利用履歴がありません。'):L('Reading Android history…','Membaca riwayat Android…','履歴を読み込み中…')}</small>${btn(L('Refresh','Muat ulang','更新'),'refresh','outline')}`);
      let a=data.apps.filter(x=>x.ms>0).sort((x,y)=>y.ms-x.ms),g=category&&full?catGroup():a;
      let top=category&&full?g.slice():g.slice(0,5),other=category&&full?0:g.slice(5).reduce((v,x)=>v+x.ms,0);
      if(other)top.push({name:L('Other Apps','Aplikasi lainnya','その他のアプリ'),ms:other,count:g.length-5});
      let n=data.coverage?.filter(Boolean).length||0;
      let selectedCat=category&&full&&donutFocus>=0?top[donutFocus]:null;
      let catList=selectedCat?`<div class="catapps"><strong>${esc(catLabel(selectedCat.name))}</strong>${selectedCat.members.map(a=>appRow(a,`<b>${fmt(a.ms)}</b>`,`detail:${data.apps.indexOf(a)}`)).join('')}${btn(L('View Category Details','Lihat detail kategori','分類の詳細'),'catDetail','outline full')}</div>`:'';
      let otherList=other&&donutFocus===top.length-1?`<div class="selectinfo stack"><strong>${L('Included in Other Apps','Termasuk aplikasi lainnya','その他のアプリの内訳')}</strong>${g.slice(5,10).map(x=>`<div class="row hd-other-app">${icon(x)}<span class="grow">${esc(x.name)}</span><small>${fmt(x.ms)}</small></div>`).join('')}${g.length>10?`<details class="hd-other-more"><summary>${L('View all','Lihat semua','すべて表示')} (${g.length-5})</summary>${g.slice(10).map(x=>`<div class="row hd-other-app">${icon(x)}<span class="grow">${esc(x.name)}</span><small>${fmt(x.ms)}</small></div>`).join('')}</details>`:''}</div>`:'';
      return card(`${sectionHead('pie',full?L('Usage Breakdown','Rincian penggunaan','利用内訳'):'Digital Awareness',periodName())}<small>${rangeText()}</small>${full?seg([L('Apps','Aplikasi','アプリ'),L('Categories','Kategori','分類')],category?1:0,'catview'):''}${donut(top)}<div class="legend">${top.map((x,i)=>`<button data-act="slice:${i}" class="row ${donutFocus===i?'on':''}">${category&&full?catMark(x.name):`<span class="dot" style="background:${palette[i%7]}"></span>`}<span class="grow">${esc(category&&full?catLabel(x.name):x.name)}${category&&full?`<small style="display:block">${x.members.length} ${L('apps','aplikasi','アプリ')}</small>`:x.count?`<small style="display:block">${x.count} ${L('apps','aplikasi','アプリ')}</small>`:''}</span><small>${Math.round(x.ms/Math.max(1,data.total)*100)}%</small><b>${fmt(x.ms)}</b>${x.count?ico('right',14):''}</button>`).join('')||`<small>${L('No recorded app usage','Belum ada penggunaan tercatat','記録された利用なし')}</small>`}</div>${otherList}${catList}${full&&category?btn(L('Manage Categories','Kelola kategori','分類を管理'),'categories','outline full'):''}${full?'':btn(`<span>${ico('pie',18)}</span><span class="grow">${L('View Usage Analytics','Lihat statistik','利用統計を見る')}</span>${ico('right',16)}`,'analytics','outline full hd-view-analytics')}<small>${L('Estimated foreground app usage, not total device screen time.','Estimasi penggunaan aplikasi, bukan total waktu layar perangkat.','アプリの利用推定値。端末全体の画面時間ではありません。')} ${n<days?`${n}/${days} ${L('days with available history','hari dengan riwayat','日分の履歴')}.`:''}</small>${data.coverage?.some(v=>v===1)?`<small>${L('Some recorded days are partial.','Sebagian hari memiliki riwayat parsial.','一部の日の履歴は不完全です。')}</small>`:''}<small>${L('Updated','Diperbarui','更新')} ${new Date(data.updated||Date.now()).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})}</small>`)
    }
function ruleOn(r){
      return r.enabled&&(r.type!==2||r.until>Date.now())
    }
    function scheduledNow(r){
      let d=new Date(),
        m=d.getHours()*60+d.getMinutes(),
        w=(d.getDay()+6)%7,
        f=r.from??Number(r.start.slice(0,2))*60+Number(r.start.slice(3)),
        t=r.to??Number(r.end.slice(0,2))*60+Number(r.end.slice(3));
      return f<t?!!(r.mask&(1<<w))&&m>=f&&m<t:m>=f?!!(r.mask&(1<<w)):m<t&&!!(r.mask&(1<<((w+6)%7)))
    }
    function useOf(id){
      return todayData?.available?todayData.apps.find(a=>a.id===id)?.ms||0:null
    }
    function usageFor(r,id){
      return r.group?r.apps.reduce((n,p)=>n+(useOf(p)||0),0):useOf(id)
    }
    function ruleStatus(r){
      if(!r.enabled)return L('Disabled','Nonaktif','無効');
      if(r.type===2&&r.until<=Date.now())return L('Completed','Selesai','完了');
      if(endedNow(r))return r.type===0?L('Ended for today','Diakhiri hari ini','本日は終了'):L('Ended for this schedule','Jadwal ini diakhiri','今回の予定は終了');
      if(!s.active)return L('Monitoring stopped','Pemantauan berhenti','監視停止');
      if(r.type===1)return scheduledNow(r)?L('Restricting','Sedang dibatasi','制限中'):L('Scheduled','Terjadwal','予約済み');
      if(r.type===2)return L('Restricting','Sedang dibatasi','制限中');
      if(!todayData?.available)return L('Usage unavailable','Data belum tersedia','利用履歴なし');
      let count=r.apps.filter(id=>usageFor(r,id)>=r.minutes*60000).length;
      return count?`${count}/${r.apps.length} ${L('limit reached','batas tercapai','上限到達')}`:L('Available','Tersedia','利用可能')
    }
function ruleProgress(r,id){
      if(!todayData?.available)return `<small>${L('Usage unavailable','Data belum tersedia','利用履歴なし')}</small>`;
      let used=usageFor(r,id),limit=r.minutes*60000;
      return `<div class="statline"><small>${fmt(used)} / ${fmt(limit)}</small><small class="${used>=limit?'warn':'good'}">${fmt(Math.max(0,limit-Math.floor(used/60000)*60000))} ${L('left','tersisa','残り')}</small></div><div class="bar progress-track"><span style="width:${Math.min(100,used/limit*100)}%"></span></div>`
    }
    function ruleTitle(r){
      return types()[r.type]
    }
    function ruleCard(r,i){
      let desc=r.type===1?esc(r.start)+' – '+esc(r.end):fmt(r.minutes*60000),names=r.apps.map(id=>find(id).name);
      return `<button class="card clickcard compactrule" data-act="rule:${i}"><div class="row"><span class="ruleicons">${r.apps.slice(0,3).map(id=>icon(find(id))).join('')}</span><div class="grow tight"><strong>${esc(names.slice(0,2).join(', '))}${names.length>2?' +'+(names.length-2):''}</strong><small>${desc} · ${modeName(r.mode)}</small></div>${ico('right',16)}</div><span class="rule-state">${ruleStatus(r)}</span>${r.type===0&&ruleOn(r)&&(r.group||r.apps.length===1)?ruleProgress(r,r.apps[0]):r.type===2&&ruleOn(r)?`<small data-countdown="${r.until}">${fmt(Math.max(0,r.until-Date.now()))} ${L('remaining','tersisa','残り')}</small>`:''}</button>`
    }
function ruleDetail(r){
      let i=s.rules.indexOf(r);
      return card(`<div class="row"><span class="tile r3-gateway-icon">${ico(['timer','calendar','lock'][r.type])}</span><div class="grow tight"><h2>${ruleTitle(r)}</h2><small>${modeName(r.mode)} · ${r.type===1?esc(r.start)+' – '+esc(r.end):fmt(r.minutes*60000)}</small></div></div><strong class="accent">${ruleStatus(r)}</strong>${r.type===0&&r.group?ruleProgress(r,r.apps[0]):''}${r.type===2&&ruleOn(r)?`<strong class="big" data-countdown="${r.until}">${fmt(r.until-Date.now())}</strong>`:''}<div class="row wrap">${btn(L('Edit','Edit','編集'),'edit:'+i,'outline grow')}${r.type===2?'':ruleOn(r)?btn(L('Disable','Nonaktifkan','無効化'),'disable:'+i,'outline grow'):btn(L('Enable','Aktifkan','有効化'),'enableRule:'+i,'primary grow')}</div>${ruleOn(r)&&!endedNow(r)&&(r.type!==1||scheduledNow(r))?btn(L('End Restriction','Akhiri pembatasan','制限終了'),'exit:'+i,'ghost full'):''}`)+card(`<h2>${L('Selected applications','Aplikasi terpilih','選択したアプリ')}</h2>${r.apps.map(id=>`<div class="row">${icon(find(id))}<span class="grow">${esc(find(id).name)}</span></div>${r.type===0&&!r.group?ruleProgress(r,id):''}`).join('<div class="divider"></div>')}`)+`<section class="system-card r3-surface card settingsgroup"><button class="settingrow" data-act="helpRule:${i}">${ico('shield',18)}<span class="grow">${L('Help & Emergency Access','Bantuan & akses darurat','ヘルプ・緊急アクセス')}</span>${ico('right',16)}</button><button class="settingrow danger" data-act="deleteAsk:${i}"><span class="grow">${L('Delete Restriction','Hapus pembatasan','制限を削除')}</span>${ico('right',16)}</button></section>`
    }


function blank(){
      return {name:'',type:0,mode:0,minutes:30,apps:[],group:false,start:'21:00',end:'06:00',mask:127}
    }
    function start(app,type=0){
      draft=blank();
      draft.type=type;
      draft.minutes=type===2?60:30;
      if(app){
        let idx=s.rules.findIndex(r=>r.type===type&&r.apps.includes(app)&&(type!==2||ruleOn(r)));
        if(idx>=0){
          ruleId=s.rules[idx].id;
          go('ruleDetail');
          return;
        }
        draft.apps=[app];
      }
      permissionReturn='create';
      go(s.usage&&s.overlay?'create':'permissions');
      if(page==='permissions')N.permission(s.usage?'overlay':'usage')
    }
function wheel(id,v,max){
      return `<div class="wheel"><input type="hidden" id="hd-${id}" value="${v}"><div class="wheeltrack" data-wheel="${id}" data-initial="${v}" tabindex="0" role="listbox" aria-label="${esc(id.endsWith('H')?L('Hours','Jam','時間'):L('Minutes','Menit','分'))}">${Array.from({length:max+1},(_,i)=>`<button type="button" role="option" data-num="${i}" class="${i===v?'on':''}" aria-selected="${i===v}">${String(i).padStart(2,'0')}</button>`).join('')}</div></div>`
    }
function timepick(prefix,mins){
      let h=Math.floor(mins/60),m=mins%60;
      return `<div class="timepick"><div><small>${L('Hours','Jam','時間')}</small>${wheel(prefix+'H',h,24)}</div><div><small>${L('Minutes','Menit','分')}</small>${wheel(prefix+'M',m,59)}</div></div><div class="row wrap center">${(prefix==='goal'?[120,180,240,300]:[15,30,60,120]).map(n=>btn(fmt(n*60000),'preset:'+prefix+':'+n,'outline preset '+(n===mins?'on':''))).join('')}</div><small>${L('Scroll up or down to choose.','Geser angka ke atas atau bawah.','上下にスクロールして選択。')}</small>`
    }
function readTime(p){
      return Math.min(1440,Number($('#hd-'+p+'H')?.value||0)*60+Number($('#hd-'+p+'M')?.value||0))
    }
function wheelSet(el,n,move=true){
      let max=el.children.length-1;
      n=Math.max(0,Math.min(max,n));
      let input=$('#hd-'+el.dataset.wheel);
      if(!input)return;
      input.value=n;
      for(let b of el.children){
        b.classList.toggle('on',Number(b.dataset.num)===n);
        b.setAttribute('aria-selected',String(Number(b.dataset.num)===n))
      }
      if(move)el.scrollTop=n*36;
      let prefix=el.dataset.wheel.slice(0,-1),
        h=$('#hd-'+prefix+'H'),
        m=$('#hd-'+prefix+'M'),
        mw=root.querySelector(`[data-wheel="${prefix}M"]`);
      if(h?.value==='24'&&m&&mw){
        m.value=0;
        if(mw!==el||n!==0){
          mw.scrollTop=0;
          for(let b of mw.children){
            b.classList.toggle('on',b.dataset.num==='0');
            b.setAttribute('aria-selected',String(b.dataset.num==='0'))
          }
        }
      }
      root.querySelectorAll(`[data-act^="preset:${prefix}:"]`).forEach(b=>b.classList.toggle('on',Number(b.dataset.act.split(':')[2])===readTime(prefix)));
    }
function initWheels(){
      root.querySelectorAll('.wheeltrack').forEach(el=>{
        if(el.dataset.bound)return;
        el.dataset.bound='1';
        el.scrollTop=Number(el.dataset.initial)*36;
        el.addEventListener('scroll',()=>wheelSet(el,Math.round(el.scrollTop/36),false),{passive:true});
        el.addEventListener('click',e=>{
          let b=e.target.closest('[data-num]');
          if(b)wheelSet(el,Number(b.dataset.num))
        });
        el.addEventListener('keydown',e=>{
          if(e.key==='ArrowUp'||e.key==='ArrowDown'){
            e.preventDefault();
            wheelSet(el,Number($('#hd-'+el.dataset.wheel).value)+(e.key==='ArrowUp'?-1:1))
          }
        })
      })
    }
function sectionHead(i,title,desc,action=''){
      return `<div class="sectionhead"><span class="tile r3-gateway-icon">${ico(i)}</span><div class="grow tight"><h2>${title}</h2><small>${desc}</small></div>${action}</div>`
    }
function endedNow(r){
      if(!r.endedCycle)return false;
      let d=new Date();
      if(r.type===1&&(r.from??0)>(r.to??0)&&d.getHours()*60+d.getMinutes()<(r.to??0))d.setDate(d.getDate()-1);
      let key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      return r.endedCycle===key
    }
const catNames=['Social Media','Entertainment','Communication','Productivity','Education','Games','Shopping','Finance','Utilities','News','Uncategorized'];
function catLabel(c){
      let i=catNames.indexOf(c);
      return i<0?c:L(c,['Media sosial','Hiburan','Komunikasi','Produktivitas','Pendidikan','Gim','Belanja','Keuangan','Utilitas','Berita','Belum dikategorikan'][i],['SNS','エンタメ','コミュニケーション','仕事効率化','教育','ゲーム','買い物','金融','ツール','ニュース','未分類'][i])
    }
const catColors=['#a78bfa','#f87181','#34d399','#60a5fa','#eabf63','#f59a55','#f472b6','#2dd4bf','#67c8e0','#a6a3e5','#94a3b8'],
      catIcons=['social','play','message','work','education','game','shopping','wallet','gear','news','folder'];
const canonical=c=>!c||c==='Other'?'Uncategorized':c;
function catColor(c){
      let i=catNames.indexOf(canonical(c));
      return catColors[i<0?10:i]
    }
function catMark(c){
      let i=catNames.indexOf(canonical(c));
      return `<span class="catmark" style="color:${catColor(c)}">${ico(catIcons[i<0?10:i],18)}</span>`
    }
function catGroup(){
      let g=Object.create(null);
      for(let a of data?.apps||[]){
        if(a.ms<=0)continue;
        let k=canonical(a.cat);
        (g[k]??={name:k,ms:0,color:catColor(k),members:[]}).ms+=a.ms;
        g[k].members.push(a)
      }
      return Object.values(g).sort((a,b)=>b.ms-a.ms)
    }
function categorySelect(a,id='cat'){
      let value=a.cat==='Other'?'Uncategorized':a.cat;
      return `<select id="hd-${id}" data-cat="${esc(a.id)}">${[...new Set([...catNames,value])].filter(Boolean).map(c=>`<option value="${esc(c)}" ${c===value?'selected':''}>${esc(catLabel(c))}</option>`).join('')}</select>`
    }
function categoryRows(){
      let list=[...new Map([...apps,...(data?.apps||[])].map(a=>[a.id,a])).values()].sort((a,b)=>a.name.localeCompare(b.name));
      let keys=[...new Set([...catNames,...list.map(a=>canonical(a.cat))])];
      if(manageKey===null)return `<section class="system-card r3-surface card settingsgroup">${keys.map((k,i)=>`<button class="settingrow" data-act="manageCat:${i}">${catMark(k)}<span class="grow">${esc(catLabel(k))}</span><small>${list.filter(a=>canonical(a.cat)===k).length}</small>${ico('right',16)}</button>`).join('')}</section>`;
      return card(`<div class="row">${catMark(manageKey)}<h2>${esc(catLabel(manageKey))}</h2></div><small>${L('Change an app category using the selector.','Ubah kategori aplikasi melalui pilihan.','アプリの分類を変更できます。')}</small>${list.filter(a=>canonical(a.cat)===manageKey).map((a,i)=>`<div class="row">${icon(a)}<span class="grow">${esc(a.name)}</span></div>${categorySelect(a,'cat'+i)}`).join('')||'<small>—</small>'}${btn(L('Move apps into this category','Pindahkan aplikasi ke kategori ini','アプリをこの分類へ移動'),'moveCat','outline')}`)
    }
function catKeys(){
      return [...new Set([...catNames,...[...apps,...(data?.apps||[])].map(a=>canonical(a.cat))])];
    }
function appLimitCard(){
      let matches=s.rules.map((r,i)=>({r,i})).filter(({r})=>r.type===0&&r.apps.includes(detailId));
      return card(`<h2>${L('Daily App Limit','Batas aplikasi harian','毎日のアプリ上限')}</h2>${matches.length?matches.map(({r,i})=>`<div class="tight"><div class="row between"><strong>${fmt(r.minutes*60000)}</strong><small>${modeName(r.mode)} · ${ruleStatus(r)}</small></div>${r.group?`<small>${L('Shared allowance','Kuota gabungan','共通の上限')}</small>`:''}${ruleProgress(r,detailId)}${btn(L('Manage Restriction','Kelola pembatasan','制限を管理'),'rule:'+i,'outline')}</div>`).join('<div class="divider"></div>'):btn(L('Set App Limit','Atur batas aplikasi','アプリ上限を設定'),'limit','outline full')}`)
    }
function categoryDetailCard(){
      let g=catGroup().find(x=>x.name===categoryKey),
        members=g?.members||[],
        sum=arr=>Array.from({length:arr==='hourly'?24:days},(_,i)=>members.reduce((n,a)=>n+(a[arr]?.[i]||0),0));
      return card(`<div class="row">${catMark(categoryKey)}<h2>${esc(catLabel(categoryKey))}</h2></div>${periodFilter()}<div class="big">${statsReady()?fmt(g?.ms||0):'—'}</div><small>${rangeText()} · ${data?.total?Math.round((g?.ms||0)/data.total*100):0}%</small>${statsReady()?bars(sum(days===1?'hourly':'daily')):'<small>…</small>'}<h3>${L('Applications','Aplikasi','アプリ')}</h3>${members.map(a=>appRow(a,`<b>${fmt(a.ms)}</b>`,`detail:${data.apps.indexOf(a)}`)).join('')||'<small>—</small>'}${btn(L('Manage Categories','Kelola kategori','分類を管理'),'categories','outline')}`)
    }
function sectionRules(t){
      let desc=[L('Manage daily app usage.','Atur batas penggunaan harian.','毎日の利用時間を管理。'),L('Restrict apps at selected times.','Batasi aplikasi pada jadwal pilihan.','指定時間に利用制限。'),L('Block distractions right now.','Batasi distraksi sekarang.','今すぐ利用制限。')][t],
        rows=s.rules.map((r,i)=>({r,i})).filter(x=>x.r.type===t&&(t!==2||ruleOn(x.r)));
      return card(sectionHead(['timer','calendar','lock'][t],types()[t],desc,btn(ico('plus'),'new:'+t,'iconbtn outline'))+(rows.map(x=>ruleCard(x.r,x.i).replace('card clickcard','card clickcard nested')).join('')||`<small class="center">${[L('No daily limits','Belum ada batas harian','毎日の上限なし'),L('No scheduled restrictions','Belum ada jadwal','予定なし'),L('No active session','Belum ada sesi aktif','実行中の制限なし')][t]}</small>`))
    }
function permissions(){
      let keys=(['usage','overlay']).filter(k=>page==='settings'||permissionReturn!=='analytics'||k==='usage');
      return `<div class="settingslabel">${L('Permissions','Izin','権限')}</div><section class="system-card r3-surface card settingsgroup">${keys.map(k=>`<button class="settingrow" data-act="grant:${k}"><span class="tile r3-gateway-icon">${ico(k==='usage'?'pie':k==='overlay'?'layers':'phone',18)}</span><span class="grow"><strong>${({
        usage:L('Usage Access','Akses penggunaan','使用状況へのアクセス'),
        overlay:L('Display Over Other Apps','Tampil di atas aplikasi lain','他のアプリの上に表示'),
        notifications:L('Notifications','Notifikasi','通知')
      })[k]}</strong></span><span class="permstatus ${s[k]?'good':'warn'}">${s[k]?'✓ '+L('Granted','Diizinkan','許可済み'):L('Grant','Izinkan','許可')}</span>${ico('right',15)}</button>`).join('')}<button class="settingrow" data-act="guide"><span class="tile r3-gateway-icon">${ico('shield',18)}</span><strong class="grow">${L('Permission Guide','Panduan izin','権限ガイド')}</strong>${ico('right',15)}</button></section>`
    }
function prefsCard(){
      return `<small>${L('Usage data stays on your device. Saved history is retained for up to 30 days.','Data penggunaan tetap di perangkat. Riwayat disimpan maksimal 30 hari.','利用データは端末内に保存され、最大30日間保持されます。')}</small>`
    }
function mostUsedCard(){
      let scoped=data.apps.map((a,i)=>({
        a,
        i,
        ms:focus<0?a.ms:(chartValues(days===1?a.hourly:a.daily)[focus]?.known?chartValues(days===1?a.hourly:a.daily)[focus].v:0)
      })).filter(x=>x.ms>0).sort((x,y)=>y.ms-x.ms),
        eligible=scoped.filter(x=>x.a.eligible),
        protectedApps=scoped.filter(x=>!x.a.eligible);
      let scope=focus<0?periodName():chartValues(days===1?data.hourly:data.daily)[focus]?.title||periodName();
      let row=x=>`<div class="row">${appRow(x.a,`<b>${fmt(x.ms)}</b>`,`detail:${x.i}`)}${x.a.eligible?btn(ico('timer'),'quicklimit:'+x.i,'iconbtn outline'):''}</div>`;
      return card(`<h2>${L('Most Used Apps','Aplikasi paling sering digunakan','よく使うアプリ')}</h2><small>${esc(scope)}</small>${eligible.slice(0,showAll?eligible.length:5).map(row).join('')||'<small>—</small>'}${eligible.length>5?btn(showAll?L('Show Less','Tampilkan lebih sedikit','閉じる'):L('View All Apps','Lihat semua aplikasi','すべて表示'),'all','ghost full'):''}${protectedApps.length?`<div class="protected-list stack"><h3>${L('Protected Apps','Aplikasi terlindungi','保護されたアプリ')}</h3><small>${L('Usage recorded; restrictions unavailable.','Penggunaan tercatat; tidak dapat dibatasi.','利用記録のみ。制限不可。')}</small>${protectedApps.slice(0,showAll?protectedApps.length:5).map(row).join('')}${protectedApps.length>5&&!showAll&&eligible.length<=5?btn(L('View All Apps','Lihat semua aplikasi','すべて表示'),'all','ghost full'):''}</div>`:''}`)
    }
function render(){
      if(!visible())return;
      if(!$('#hd-shell'))return;
      let same=lastRenderedPage===page,scroll=scrollY(),body='';
      lastRenderedPage=page;
      if(page==='loading')body=L('Loading…','Memuat…','読み込み中…');else if(page==='intro')body=card(`<div class="center stack">${ico('lock',76)}<h2>${L('Master your digital habits.','Kendalikan kebiasaan digitalmu.','デジタル習慣を管理する。')}</h2><p>${T('Understand your screen time, set app limits and reduce distractions.','Pahami waktu layar, atur batas aplikasi, dan kurangi distraksi.','利用時間を理解し、アプリの制限を設定します。')}</p></div>${['pie','timer','calendar','lock'].map((ic,i)=>`<div class="row"><span class="tile r3-gateway-icon">${ico(ic)}</span><div class="grow tight"><strong>${i===0?'Digital Awareness':types()[i-1]}</strong><small>${[L('Understand your digital habits.','Pahami kebiasaan digitalmu.','デジタル習慣を理解。'),L('Manage daily app usage.','Atur penggunaan harian.','毎日の利用時間を管理。'),L('Protect your important hours.','Lindungi waktu pentingmu.','大切な時間を守る。'),L('Reduce distractions now.','Kurangi distraksi sekarang.','今すぐ集中する。')][i]}</small></div></div>`).join('')}<small>${T('Usage information is processed on your device. Permissions are optional.','Informasi diproses di perangkatmu. Izin bersifat opsional.','情報は端末内で処理されます。権限は任意です。')}</small>${btn(L('Get Started','Mulai','始める'),'introDone','primary')}`);else if(page==='home'){
        body=analyticsCard(false)+[0,1,2].map(sectionRules).join('')+`${s.rules.some(ruleOn)&&!s.active?card('<small>'+L('Monitoring is stopped. Resume to apply enabled rules.','Pemantauan berhenti. Lanjutkan untuk menerapkan aturan.','監視が停止しています。再開してください。')+'</small>'+btn(L('Resume restrictions','Lanjutkan pembatasan','制限を再開'),'resume','primary')):''}`+card(`<button class="settingrow" data-act="settings"><span class="tile r3-gateway-icon">${ico('shield')}</span><span class="grow tight"><strong>${L('Permissions & Guide','Izin & panduan','権限・ガイド')}</strong><small>${L('Manage access and permissions.','Kelola akses dan izin.','アクセスと権限を管理。')}</small></span>${ico('right',15)}</button>`)
      }
else if(page==='analytics'){
        body=goalCard()+`<div class="periodfilter">${periodFilter()}</div>`+analyticsCard(true)+btn(L('Refresh statistics','Muat ulang statistik','統計を更新'),'refresh','outline');
        if(statsReady())body+=card(bars(days===1?data.hourly:data.daily,true)).replace('class="system-card r3-surface card"','class="system-card r3-surface card" id="hd-usageActivity"')+mostUsedCard()
      }
else if(page==='detail'&&detail){
        body=card(`<div class="row">${icon(detail)}<h2>${esc(detail.name)}</h2></div>${periodFilter()}<div class="big">${statsReady()?fmt(detail.ms):'—'}</div><small>${esc(catLabel(canonical(detail.cat)))} · ${rangeText()}</small>${statsReady()?bars(days===1?detail.hourly:detail.daily):'<small>…</small>'}${btn(catMark(canonical(detail.cat))+esc(catLabel(canonical(detail.cat))),'category','categorylink outline')}`)+(detail.eligible?appLimitCard():'')
      }
else if(page==='categoryDetail'){
        body=categoryDetailCard()
      }else if(page==='ruleDetail'){
        let r=s.rules.find(x=>x.id===ruleId);
        body=r?ruleDetail(r):card(L('Restriction unavailable','Pembatasan tidak tersedia','制限なし'))
      }
else if(page==='create'){
        body=card(`${sectionHead(['timer','calendar','lock'][draft.type],types()[draft.type],(draft.id?L('Edit restriction','Edit pembatasan','制限を編集'):L('New restriction','Pembatasan baru','新しい制限')))}<small>${[L('Daily allowance for selected apps.','Kuota harian untuk aplikasi terpilih.','選択したアプリの毎日の上限。'),L('Block at selected times and days.','Batasi pada jam dan hari pilihan.','指定した時間と曜日に制限。'),L('Start a timed restriction now.','Mulai pembatasan sekarang.','今すぐ時間制限を開始。')][draft.type]}</small><h3>${L('Selected Apps','Aplikasi terpilih','選択したアプリ')}</h3><div class="row wrap">${draft.apps.slice(0,4).map(id=>`<span class="selectedchip">${icon(find(id))}<span>${esc(find(id).name)}</span></span>`).join('')}${draft.apps.length>4?`<small>+${draft.apps.length-4}</small>`:''}<small>${draft.apps.length} ${L('selected','dipilih','選択済み')}</small></div>${btn(L('Choose Apps','Pilih aplikasi','アプリを選択'),'choose','outline')}${draft.type===1?`<div class="grid2"><label>${L('From','Mulai','開始')}<input type="time" id="hd-start" value="${esc(draft.start)}"></label><label>${L('Until','Hingga','終了')}<input type="time" id="hd-end" value="${esc(draft.end)}"></label></div><div class="days">${['M','T','W','T','F','S','S'].map((d,i)=>btn(d,'day:'+i,draft.mask&(1<<i)?'on':'')).join('')}</div>`:`<h3>${draft.type===0?L('Daily allowance','Kuota harian','毎日の上限'):L('Duration','Durasi','時間')}</h3>${timepick('duration',draft.minutes)}${draft.type===0&&draft.apps.length>1?seg([L('Per app','Per aplikasi','アプリ別'),L('Shared','Gabungan','共通')],draft.group?1:0,'group'):''}`}<h3>${L('Restriction Level','Tingkat pembatasan','制限レベル')}</h3>${[0,2].map(m=>btn(`<div class="tight"><strong><span class="radioMark" aria-hidden="true">${draft.mode===m?'●':'○'}</span> ${modeName(m)}</strong><small>${m===0?L('End early with a simple confirmation.','Akhiri lebih awal dengan konfirmasi biasa.','簡単な確認で早期終了できます。'):L('Type a short phrase before ending early.','Ketik kalimat pendek sebelum mengakhiri.','早期終了には短い文の入力が必要です。')}</small></div>`,'mode:'+m,'option leveloption '+(draft.mode===m?'on':''))).join('')}<small>${L('Same blocking behavior. Emergency access remains available.','Pembatasan sama. Akses darurat tetap tersedia.','制限方法は同じです。緊急アクセスは可能です。')}</small><div class="choosefoot">${btn(draft.id?L('Save Changes','Simpan perubahan','変更を保存'):draft.type===2?L('Start Restriction','Mulai pembatasan','制限を開始'):L('Save Restriction','Simpan pembatasan','制限を保存'),'save','primary')}</div>`)
      }
else if(page==='choose'){
        body=`<input id="hd-search" placeholder="${L('Search apps','Cari aplikasi','アプリを検索')}" value="${esc(search)}"><small id="hd-count">${selected.size} ${L('selected','dipilih','選択済み')}</small><section class="system-card r3-surface card choose-list" id="hd-appList">${chooseRows()}</section><div class="choosefoot">${btn(L('Confirm Selection','Konfirmasi pilihan','選択を確定'),'saveApps','primary')}</div>`
      }
else if(page==='categories'){
        body=card(`<h2>${L('Manage Categories','Kelola kategori','分類を管理')}</h2><small>${L('Automatic categories can be changed anytime.','Kategori otomatis dapat diubah kapan saja.','自動分類はいつでも変更できます。')}</small>`)+categoryRows()
      }
else if(page==='settings'||page==='permissions'){
        body=permissions();
        if(page==='permissions')body+=card(`<small>${L('After granting the required permissions, return here to continue automatically.','Setelah izin diberikan, kembali ke sini untuk melanjutkan otomatis.','権限を許可したらここに戻ると自動で続行します。')}</small>`);else body+=prefsCard()
      }
else if(page==='guide'){
        let steps=[
[L('App usage data','Data penggunaan aplikasi','アプリ使用状況データ'),L('Open Android Settings and select System RPG.','Buka Pengaturan Android dan pilih System RPG.','Android設定からSystem RPGを選びます。'),'System RPG'],
[L('Usage Access','Akses penggunaan','使用状況へのアクセス'),L('Review the permission. If it can be granted, enable it and return.','Baca keterangan izin. Jika dapat diberikan, aktifkan lalu kembali.','権限を確認し、許可できる場合は有効にして戻ります。'),L('Permit usage access','Izinkan akses penggunaan','使用状況へのアクセスを許可')],
[L('Access denied for this app','Akses ditolak untuk aplikasi ini','このアプリへのアクセスが拒否されました'),L('If this restricted settings message appears, review it and tap More details.','Jika pesan pembatasan pengaturan ini muncul, baca lalu pilih Detail selengkapnya (More details).','制限メッセージが表示された場合、内容を読み詳細を確認します。'),L('More details','Detail selengkapnya','詳細')],
[L('More details','Detail selengkapnya','詳細'),L('If you trust this app and Android provides the option, review Remove setting restrictions. Keep Play Protect enabled.','Jika aplikasi dipercaya dan Android menyediakan opsi ini, baca opsi Hapus pembatasan pengaturan (Remove setting restrictions). Biarkan Play Protect aktif.','アプリを信頼でき、Androidに選択肢がある場合は設定制限の解除を確認します。Play Protectは有効のままにしてください。'),L('Remove setting restrictions','Hapus pembatasan pengaturan','設定の制限を解除')],
[L('Verify your identity','Verifikasi identitas','本人確認'),L('Android may request your fingerprint or PIN.','Android mungkin meminta sidik jari atau PIN.','Androidが指紋またはPINを要求する場合があります。'),L('Fingerprint / PIN','Sidik jari / PIN','指紋 / PIN')],
[L('Permit usage access','Izinkan akses penggunaan','使用状況へのアクセスを許可'),L('Enable the switch, then return to System RPG.','Aktifkan sakelar, lalu kembali ke System RPG.','スイッチを有効にしてSystem RPGに戻ります。'),L('Granted','Diizinkan','許可済み')],[L('Display Over Other Apps','Tampil di atas aplikasi lain','他のアプリの上に表示'),L('Open overlay settings, select this app and allow display over other apps. Return when finished.','Buka pengaturan overlay, pilih aplikasi ini, aktifkan izin tampil di atas aplikasi lain, lalu kembali.','オーバーレイ設定からアプリを選び、他のアプリの上に表示を許可して戻ります。'),L('Allow display over other apps','Izinkan tampil di atas aplikasi lain','他のアプリの上に表示を許可')],[L('Revoke access','Cabut izin','権限を取り消す'),L('Open the same Android permission settings and turn access off. Restrictions stop when required access is revoked.','Buka pengaturan izin Android yang sama dan nonaktifkan akses. Pembatasan berhenti jika izin wajib dicabut.','同じAndroid権限設定でアクセスを無効にします。必要な権限が取り消されると制限は停止します。'),L('Manage permissions','Kelola izin','権限管理')]];
        let a=steps[guide];
        body=card(`<small>${guide+1}/${steps.length} · Android</small><h2>${a[0]}</h2><div class="metric"><div class="row"><span class="tile r3-gateway-icon">${ico(guide===4?'shield':'phone')}</span><strong class="grow">${a[0]}</strong></div><div class="divider"></div><div class="card nested"><small>${L('Android Settings','Pengaturan Android','Android設定')}</small><div class="row"><span class="grow">${a[2]}</span>${ico(guide===5?'check':'right')}</div></div><p>${a[1]}</p></div><small>${L('Illustrated guide. Menu names vary by device.','Panduan ilustrasi. Nama menu berbeda menurut perangkat.','イラストガイド。端末によって項目名が異なります。')}</small>${btn(guide===steps.length-1?L('Done','Selesai','完了'):L('Next','Berikutnya','次へ'),'guideNext','primary')}${guide?btn(L('Previous','Sebelumnya','前へ'),'guidePrev','outline'):''}`)
      }
      ;
      $('#hd-shell').innerHTML=header(page==='analytics'?'Digital Awareness':page==='ruleDetail'?L('Restriction Details','Detail pembatasan','制限の詳細'):page==='detail'?L('App Details','Detail aplikasi','アプリ詳細'):page==='create'?(draft?.id?L('Edit Restriction','Edit pembatasan','制限を編集'):L('Create Restriction','Buat pembatasan','制限を作成')):page==='choose'?L('Choose Apps','Pilih aplikasi','アプリを選択'):page==='settings'?L('Permissions & Guide','Izin & panduan','権限・ガイド'):page==='permissions'?L('Permission Setup','Pengaturan izin','権限設定'):page==='guide'?L('Permission Guide','Panduan izin','権限ガイド'):page==='categoryDetail'?L('Category Details','Detail kategori','分類の詳細'):page==='categories'?L('Manage Categories','Kelola kategori','分類を管理'):'Hunter Discipline',page==='home'?L('Master your digital habits.','Kendalikan kebiasaan digitalmu.','デジタル習慣を管理する。'):'')+`<div class="hd-content">${body}</div>`;
      mount.style.setProperty("--headheight",($("header")?.offsetHeight||70)+"px");
      initWheels();
      if(same)scrollTo(scroll);
      if(pendingScroll!==null&&statsReady()&&['analytics','detail','categoryDetail'].includes(page)){
        let a=$('#hd-usageActivity');
        scrollTo(periodAnchor!==null&&a?a.getBoundingClientRect().top+scrollY()-periodAnchor:pendingScroll);
        pendingScroll=null;
        periodAnchor=null
      }
    }
let movePicked=new Set();
    function moveRows(q){
      return apps.filter(a=>canonical(a.cat)!==manageKey&&a.name.toLowerCase().includes(q.toLowerCase())).map(a=>`<label class="row pickerrow">${icon(a)}<span class="grow tight"><strong>${esc(a.name)}</strong><small>${esc(catLabel(canonical(a.cat)))}</small></span><input type="checkbox" data-move="${esc(a.id)}" ${movePicked.has(a.id)?'checked':''}></label>`).join('')||`<small>${L('No apps found','Aplikasi tidak ditemukan','アプリがありません')}</small>`
    }
    function chooseRows(){
      return apps.filter(a=>a.eligible&&a.name.toLowerCase().includes(search.toLowerCase())).map(a=>{
        if(window.SystemAppPicker){
          const row=window.SystemAppPicker.row(a,selected.has(a.id),"app");
          row.classList.add("row","pickerrow");
          return row.outerHTML;
        }
        return `<label class="row pickerrow">${icon(a)}<span class="grow">${esc(a.name)}</span><input type="checkbox" data-app="${esc(a.id)}" ${selected.has(a.id)?'checked':''}></label>`;
      }).join('')||`<small>${L('No apps found','Aplikasi tidak ditemukan','アプリがありません')}</small>`
    }
    function persistDraft(){
      if(page!=='create'||!draft)return;
      for(let k of ['start','end'])if($('#hd-'+k))draft[k]=$('#hd-'+k).value;
      if($('#hd-durationH'))draft.minutes=readTime('duration');
    }
function assignCategory(id,value){
      N.category(id,value);
      for(let a of [...apps,...Object.values(statsCache).flatMap(x=>x.apps||[])])if(a.id===id)a.cat=value;
      if(detail?.id===id)detail.cat=value;
    }
function hostConfirm(title,info,phrase,accept){
      const d=window.SystemDialog;
      if(!d||d.active())return false;
      const task=phrase?d.input([info,L('Type this phrase:','Ketik kalimat ini:','次の文を入力:'),phrase].filter(Boolean).join('\n\n'),'',{title}):d.ask(info||title,{title});
      task.then(value=>{
        if(phrase?value!==null:value===true){
          if(visible())accept(phrase?value:'');
        }
      });
      return true;
    }
function handle(act){
      let [a,b]=act.split(':'),i=Number(b);
      persistDraft();
      switch(a){
        case'introDone':
          s.intro=true;
          N.pref('intro','true');
          history.length=0;
          go('home',null,true);
          break;
        case'back':
          api.goBack();
          break;
        case'settings':
          permissionReturn='home';
          go('settings');
          break;
        case'enable':
          permissionReturn='analytics';
          if(s.usage){
            days=1;
            go('analytics')
          }else {
            go('permissions');
          }
          break;
        case'analytics':
          days=1;
          analyticsScroll=0;
          go('analytics');
          break;
        case'refresh':
          requestStats(days);
          break;
        case'period':
          {
            let next=[1,7,30][i];
            if(next===days){
              periodAnchor=null;
              break;
            }
            pendingScroll=scrollY();
            days=next;
            if(page==='analytics')analyticsDays=days;
            focus=-1;
            donutFocus=-1;
            data=statsCache[days]||null;
            if(page==='detail'&&data)detail=data.apps.find(a=>a.id===detailId)||{...detail,ms:0,daily:Array(days).fill(0),hourly:Array(24).fill(0)};
            requestStats(days);
            if(days!==1&&!todayData)requestStats(1);
            if(data)render();else{
              root.querySelector('.hd-content')?.classList.add('pending');
              root.querySelectorAll('.periodfilter button,.seg button[data-act^=period]').forEach(b=>b.classList.toggle('on',b.dataset.act==='period:'+i))
            }
            break;
          }
        case'catview':
          category=!!i;
          donutFocus=-1;
          render();
          break;
        case'slice':
          donutFocus=donutFocus===i?-1:i;
          render();
          break;
        case'bar':
          focus=focus===i?-1:i;
          render();
          break;
        case'all':
          showAll=!showAll;
          render();
          break;
        case'detail':
          categoryParent=page==='categoryDetail'?'categoryDetail':'analytics';
          detail=data.apps[i];
          detailId=detail.id;
          go('detail');
          break;
        case'catDetail':
          categoryKey=catGroup()[donutFocus]?.name;
          if(categoryKey)go('categoryDetail');
          break;
        case'manageCat':
          manageKey=catKeys()[i];
          render();
          scrollTo(0);
          break;
        case'moveCat':
          movePicked=new Set();
          modal(`<h2>${esc(catLabel(manageKey))}</h2><input id="hd-moveSearch" placeholder="${L('Search apps','Cari aplikasi','アプリを検索')}"><small id="hd-moveCount">0 ${L('selected','dipilih','選択済み')}</small><div class="choose-list pickerlist" id="hd-moveList">${moveRows('')}</div><div class="choosefoot">${btn(L('Confirm Selection','Konfirmasi pilihan','選択を確定'),'moveSave','primary')}${btn(L('Cancel','Batal','キャンセル'),'close','ghost')}</div>`);
          break;
        case'moveSave':
          movePicked.forEach(id=>assignCategory(id,manageKey));
          $('#hd-pop').innerHTML='';
          render();
          break;
        case'category':
          modal(`<h2>${L('Category','Kategori','分類')}</h2>${categorySelect(detail)}${btn(L('Save','Simpan','保存'),'saveCat','primary')}`);
          break;
        case'saveCat':
          assignCategory(detail.id,$('#hd-cat').value);
          $('#hd-pop').innerHTML='';
          render();
          break;
        case'goal':
          modal(`<h2>${L('Daily Screen Time Target','Target batas waktu layar','1日の利用時間目安')}</h2>${timepick('goal',s.goal)}${btn(L('Save','Simpan','保存'),'saveGoal','primary')}${btn(L('Cancel','Batal','キャンセル'),'close','ghost')}`);
          break;
        case'saveGoal':
          {
            let n=readTime('goal');
            if(n<1||n>1440){
              toast(L('Choose 1 minute to 24 hours','Pilih 1 menit hingga 24 jam','1分から24時間を選択'));
              break
            }
            N.pref('goal',String(n));
            $('#hd-pop').innerHTML='';
            break;
          }
        case'new':
          start(null,Number.isFinite(i)?i:0);
          break;
        case'limit':
          start(detail.id);
          break;
        case'quicklimit':
          start(data.apps[i].id);
          break;
        case'categories':
          api.catBack=page;
          manageKey=null;
          go('categories');
          break;
        case'type':
          draft.type=i;
          render();
          break;
        case'mode':
          draft.mode=i;
          render();
          break;
        case'group':
          draft.group=!!i;
          render();
          break;
        case'day':
          draft.mask^=1<<i;
          render();
          break;
        case'choose':
          selected=new Set(draft.apps);
          search='';
          go('choose');
          break;
        case'saveApps':
          if(!selected.size){
            toast(L('Select at least one app','Pilih minimal satu aplikasi','アプリを1つ以上選択'));
            break
          }
          draft.apps=[...selected];
          previous();
          toast(L('Selection saved','Pilihan disimpan','選択を保存しました'));
          break;
        case'save':
          if(!draft.apps.length){
            toast(L('Select at least one app','Pilih minimal satu aplikasi','アプリを1つ以上選択'));
            break
          }
          if(draft.type!==1&&(draft.minutes<1||draft.minutes>1440)){
            toast(L('Choose 1 minute to 24 hours','Pilih 1 menit hingga 24 jam','1分から24時間を選択'));
            break
          }
          if(draft.type===1&&(draft.start===draft.end||!draft.mask)){
            toast(L('Select different times and at least one day','Pilih jam berbeda dan minimal satu hari','異なる時刻と曜日を選択'));
            break
          }
          draft.name=['Daily Limit','Schedule','Instant'][draft.type];
          if(draft.apps.length===1)draft.group=false;
          {
            let old=s.rules.find(r=>r.id===draft.id);
            if(old&&ruleOn(old)){
              let snapshot={...draft};
              if(hostConfirm(L('Save changes?','Simpan perubahan?','変更を保存しますか？'),'',old.mode?N.phrase(old.mode):'',confirmation=>N.saveRule(JSON.stringify({...snapshot,confirmation}))))break;
              modal(`<h2>${L('Save changes?','Simpan perubahan?','変更を保存しますか？')}</h2>${old.mode?`<small>${L('Type this phrase:','Ketik kalimat ini:','次の文を入力:')}</small><strong>${esc(N.phrase(old.mode))}</strong><textarea id="hd-phrase"></textarea>`:''}${btn(L('Confirm','Konfirmasi','確定'),'editSave','primary')}${btn(L('Cancel','Batal','キャンセル'),'close','outline')}`)
            }else N.saveRule(JSON.stringify(draft));
          }
          break;
        case'editSave':
          {
            let confirmation=$('#hd-phrase')?.value||'';
            $('#hd-pop').innerHTML='';
            N.saveRule(JSON.stringify({...draft,confirmation}));
            break;
          }
        case'enableRule':
          N.enableRule(s.rules[i].id);
          break;
        case'grant' :
          N.permission(b);
          break;
        case'permDone':
          if(permissionReturn==='analytics'&&s.usage){
            go('home');
            N.stats(1)
          }else if(s.usage&&s.overlay){
            go('create')
          }else toast(L('Required permissions missing','Izin yang diperlukan belum tersedia','必要な権限がありません'));
          break;
        case'guide':
          guide=0;
          api.guideBack=page;
          go('guide');
          break;
        case'guidePrev':
          guide=Math.max(0,guide-1);
          render();
          break;
        case'guideNext':
          if(++guide>=8)previous();else render();
          break;
        case'resume':
          N.resume();
          setTimeout(()=>api.receiveState(JSON.parse(N.state())),500);
          break;
        case'rule':
          ruleId=s.rules[i].id;
          go('ruleDetail');
          break;
        case'edit':
          draft=JSON.parse(JSON.stringify(s.rules[i]));
          $('#hd-pop').innerHTML='';
          permissionReturn='create';
          go(s.usage&&s.overlay?'create':'permissions');
          break;
        case'exit':
        case'disable':
          {
            let r=s.rules[i],end=a==='exit';
            let title=end?L('End current restriction?','Akhiri pembatasan saat ini?','今回の制限を終了しますか？'):L('Disable rule?','Nonaktifkan aturan?','制限を無効にしますか？'),
              info=end?(r.type===0?L('Resumes tomorrow.','Aktif lagi besok.','明日再開します。'):r.type===1?L('Resumes at the next schedule.','Aktif lagi pada jadwal berikutnya.','次回の予定で再開します。'):L('This session ends.','Sesi ini berakhir.','今回の制限が終了します。')):L('Remains disabled until enabled again.','Nonaktif hingga diaktifkan kembali.','再度有効にするまで停止します。');
            if(hostConfirm(title,info,r.mode?N.phrase(r.mode):'',value=>end?N.endRule(r.id,value):N.disableRule(r.id,value)))break;
            modal(`<h2>${end?L('End current restriction?','Akhiri pembatasan saat ini?','今回の制限を終了しますか？'):L('Disable rule?','Nonaktifkan aturan?','制限を無効にしますか？')}</h2><small>${end?(r.type===0?L('Resumes tomorrow.','Aktif lagi besok.','明日再開します。'):r.type===1?L('Resumes at the next schedule.','Aktif lagi pada jadwal berikutnya.','次回の予定で再開します。'):L('This session ends.','Sesi ini berakhir.','今回の制限が終了します。')):L('Remains disabled until enabled again.','Nonaktif hingga diaktifkan kembali.','再度有効にするまで停止します。')}</small>${r.mode?`<p>${L('Type this phrase:','Ketik kalimat ini:','次の文を入力:')}</p><strong>${esc(N.phrase(r.mode))}</strong><textarea id="hd-phrase" placeholder="${L('Type here','Ketik di sini','ここに入力')}"></textarea>`:''}${btn(L('Confirm','Konfirmasi','確定'),(end?'end:':'disableYes:')+i,'primary')}${btn(L('Cancel','Batal','キャンセル'),'close','outline')}`);
            break
          }
        case'end':
          N.endRule(s.rules[i].id,$('#hd-phrase')?.value||'');
          $('#hd-pop').innerHTML='';
          break;
        case'disableYes':
          N.disableRule(s.rules[i].id,$('#hd-phrase')?.value||'');
          $('#hd-pop').innerHTML='';
          break;
        case'deleteAsk':
          {
            let r=s.rules[i];
            if(hostConfirm(L('Delete rule?','Hapus aturan?','制限を削除しますか？'),'',ruleOn(r)&&r.mode?N.phrase(r.mode):'',value=>N.deleteRule(r.id,value)))break;
          }
          modal(`<h2>${L('Delete rule?','Hapus aturan?','制限を削除しますか？')}</h2>${ruleOn(s.rules[i])&&s.rules[i].mode?`<small>${L('Type this phrase:','Ketik kalimat ini:','次の文を入力:')}</small><strong>${esc(N.phrase(s.rules[i].mode))}</strong><textarea id="hd-phrase"></textarea>`:''}${btn(L('Delete','Hapus','削除'),'delete:'+i,'primary')}${btn(L('Cancel','Batal','キャンセル'),'close','outline')}`);
          break;
        case'delete':
          N.deleteRule(s.rules[i].id,$('#hd-phrase')?.value||'');
          $('#hd-pop').innerHTML='';
          break;
        case'helpRule':
          modal(`<h2>${L('Help & Emergency Access','Bantuan & akses darurat','ヘルプ・緊急アクセス')}</h2><small>${L('Essential system functions remain accessible. For emergencies, end this restriction only.','Fungsi sistem penting tetap tersedia. Dalam keadaan darurat, akhiri hanya pembatasan ini.','重要なシステム機能は利用できます。緊急時はこの制限だけを終了できます。')}</small>${btn(L('Emergency Unlock','Akses darurat','緊急解除'),'emergencyAsk:'+i,'outline')}${btn(L('Back','Kembali','戻る'),'close','ghost')}`);
          break;
        case'emergencyAsk':
          {
            let r=s.rules[i];
            if($('#hd-pop').querySelector('.modal')&&window.SystemDialog)$('#hd-pop').innerHTML='';
            if(hostConfirm(L('Confirm emergency unlock?','Konfirmasi akses darurat?','緊急解除を確定しますか？'),L('Only the current restriction ends. Other rules remain in effect.','Hanya pembatasan ini yang berakhir. Aturan lain tetap berlaku.','この制限だけを終了します。他の制限は継続します。'),'',()=>N.emergencyRule(r.id)))break;
          }
          modal(`<h2>${L('Confirm emergency unlock?','Konfirmasi akses darurat?','緊急解除を確定しますか？')}</h2><small>${L('Only the current restriction ends. Other rules remain in effect.','Hanya pembatasan ini yang berakhir. Aturan lain tetap berlaku.','この制限だけを終了します。他の制限は継続します。')}</small>${btn(L('Confirm Emergency Unlock','Konfirmasi akses darurat','緊急解除を確定'),'emergencyYes:'+i,'primary')}${btn(L('Cancel','Batal','キャンセル'),'close','outline')}`);
          break;
        case'emergencyYes':
          N.emergencyRule(s.rules[i].id);
          $('#hd-pop').innerHTML='';
          go('home');
          break;
        case'preset':
          {
            let n=Number(act.split(':')[2]);
            wheelSet(root.querySelector(`[data-wheel="${b}H"]`),Math.floor(n/60));
            wheelSet(root.querySelector(`[data-wheel="${b}M"]`),n%60);
            break;
          }
        case'close':
          $('#hd-pop').innerHTML='';
          break
      }
    }
root.addEventListener('click',e=>{
      let b=e.target.closest('[data-act]');
      if(b&&b.dataset.act){
        let a=b.dataset.act;
        if(a.startsWith('period:'))periodAnchor=b.closest('#hd-usageActivity')?.getBoundingClientRect().top??null;
        if(!/^(slice|bar|period|refresh|preset)/.test(a))hostSound();
        handle(a);
        initWheels()
      }
    });
    root.addEventListener('input',e=>{
      if(e.target.id==='hd-moveSearch')$('#hd-moveList').innerHTML=moveRows(e.target.value);
      if(e.target.id==='hd-search'){
        search=e.target.value;
        $('#hd-appList').innerHTML=chooseRows()
      }
    });
    root.addEventListener('change',e=>{
      let t=e.target;
      if(t.dataset.cat&&page==='categories'){
        assignCategory(t.dataset.cat,t.value);
        render();
        toast(L('Category saved','Kategori tersimpan','分類を保存しました'))
      }
      if(t.dataset.move){
        t.checked?movePicked.add(t.dataset.move):movePicked.delete(t.dataset.move);
        $('#hd-moveCount').textContent=movePicked.size+' '+L('selected','dipilih','選択済み')
      }
      if(t.dataset.app){
        hostSound();
        t.checked?selected.add(t.dataset.app):selected.delete(t.dataset.app);
        $('#hd-count').textContent=selected.size+' '+L('selected','dipilih','選択済み')
      }
    });
    let timer=null;
    function tick(){
      if(!visible()||document.hidden||!['home','ruleDetail'].includes(page)||$('#hd-pop').querySelector('.modal'))return;
      for(const el of root.querySelectorAll('[data-countdown]')){
        let left=Number(el.dataset.countdown)-Date.now();
        if(left<=0){
          api.receiveState(JSON.parse(N.state()));
          break;
        }
        let sec=Math.ceil(left/1000),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),ss=sec%60;
        el.textContent=[h,m,ss].map(v=>String(v).padStart(2,'0')).join(':')+' '+L('remaining','tersisa','残り');
      }
    }

api.enter=()=>{
      mount.style.setProperty("--hd-nav-height",(document.querySelector("nav.r3-navigation")?.getBoundingClientRect().height||72)+"px");
      lang=hostLang();
      api.receiveState(JSON.parse(N.state()));
      if(!timer)timer=setInterval(tick,1000);
    };
    api.leave=()=>{
      clearInterval(timer);
      timer=null;
      if($('#hd-pop'))$('#hd-pop').innerHTML='';
    };
    return api;
  }
})();
