/* V9.6 — extensions of the existing quest, journal and history state. */
(function(){
  'use strict';
const t=(id,en,ja)=>v6Text(id,en,ja),
    esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id),
    today=()=>formatDateKey(new Date()),
    dayRE=/^\d{4}-\d{2}-\d{2}$/,
    uid=()=> 'q96_'+(globalThis.crypto?.randomUUID?.()||Date.now()+'_'+Math.random().toString(36).slice(2));
const sound=()=>{
    try{
      SoundFX.playClick()
    }catch(_){}
  };
const slots=['ALL','Pagi','Siang','Sore','Malam'];
const slotName=s=>({
    ALL:t('Semua Waktu','All times','全時間帯'),
    Pagi:t('Pagi','Morning','朝'),
    Siang:t('Siang','Midday','昼'),
    Sore:t('Sore','Afternoon','午後'),
    Petang:t('Petang','Evening','夕方'),
    Malam:t('Malam','Night','夜'),
    Fleksibel:t('Fleksibel','Flexible','自由')
  }[s]||s);
const quads=()=>[['do',t('Kerjakan','Do','実行'),t('Penting & mendesak','Important & urgent','重要・緊急')],['schedule',t('Jadwalkan','Schedule','計画'),t('Penting, tidak mendesak','Important, not urgent','重要・非緊急')],['delegate',t('Delegasikan','Delegate','委任'),t('Mendesak, kurang penting','Urgent, less important','緊急・重要度低')],['reduce',t('Kurangi','Reduce','減らす'),t('Tidak penting & tidak mendesak','Neither important nor urgent','非重要・非緊急')]];
let month=today().slice(0,7), habit='', gridMode='all', shadowEdit=null, widgetSignature='';
const pending=q=>!!gameState.v7PendingQuestOps?.changes?.[String(q.id)]?.remove;
const findQuest=id=>gameState.quests.find(q=>String(q.id)===String(id));
const plan=q=>q.v96Plan&&typeof q.v96Plan==='object'?q.v96Plan:{};
const steps=q=>Array.isArray(plan(q).steps)?plan(q).steps:[];
const trackers=()=>Array.isArray(gameState.v96Shadow?.trackers)?gameState.v96Shadow.trackers:[];
const stateShadow=()=>{
    if(!gameState.v96Shadow)gameState.v96Shadow={trackers:[]};
    if(!Array.isArray(gameState.v96Shadow.trackers))throw Error('Invalid shadow data');
    return gameState.v96Shadow;
  };
function note(id,msg){
    const e=$(id);
    if(e)e.textContent=msg;
  }
function transact(fn){
    const before=JSON.stringify(gameState);
    try{
      fn();
      if(saveState()!==true)throw Error('save failed');
      return true;
    }catch(e){
      gameState=JSON.parse(before);
      console.warn('V9.6 transaction',e);
      return false;
    }
  }
function failure(id){
    note(id,t('Gagal menyimpan. Perubahan dibatalkan.','Save failed. Changes canceled.','保存失敗。変更を取り消しました。'));
  }
const b=(label,act,id='',cls='')=>`<button type="button" class="v96-btn ${cls}" data-v96="${act}" data-id="${esc(id)}">${esc(label)}</button>`;
const option=(v,label,selected)=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(label)}</option>`;
const lang=()=>({id:'id-ID',en:'en-US',ja:'ja-JP'}[v6UiLang()]||'id-ID');
function validDate(d){
    if(!dayRE.test(d))return false;
    const x=new Date(d+'T12:00:00');
    return !isNaN(+x)&&formatDateKey(x)===d;
  }
function shiftMonth(n){
    const [y,m]=month.split('-').map(Number);
    month=formatDateKey(new Date(y,m-1+n,1)).slice(0,7);
  }
function monthDays(m){
    const [y,mo]=m.split('-').map(Number);
    return Array.from({length:new Date(y,mo,0).getDate()},(_,i)=>m+'-'+String(i+1).padStart(2,'0'));
  }
function daySnapshot(d){
    if(d===today()&&gameState.lastRealDate===d){
      const qs=gameState.quests.filter(q=>q.category==='Daily Quest'&&isQuestActiveOnDate(q,d));
      return {
        questIds:qs.map(q=>String(q.id)),
        completedIds:qs.filter(q=>V8Core.credit(q)===1).map(q=>String(q.id)),
        partialIds:qs.filter(q=>V8Core.credit(q)===.4||(!q.completed&&Number(q.currentCount)>0)).map(q=>String(q.id)),
        questMeta:Object.fromEntries(qs.map(q=>[String(q.id),{title:q.title}]))
      };
    }
    return gameState.dailyScheduleSnapshots?.[d];
  }
function cell(d,id){
    if(d>today())return 'future';
    const s=daySnapshot(d);
    if(!s||!Array.isArray(s.questIds)||!Array.isArray(s.completedIds))return 'unknown';
    if(!s.questIds.map(String).includes(id))return 'none';
    if(s.completedIds.map(String).includes(id))return 'done';
    if(Array.isArray(s.partialIds)&&s.partialIds.map(String).includes(id))return 'partial';
    if(d===today())return 'pending';
    const ev=gameState.history?.evaluations?.[d];
    return ev&&!ev.estimated?'missed':'unknown';
  }
function habitsFor(days){
    const m=new Map();
    for(const d of days){
      const ss=daySnapshot(d);
      if(!Array.isArray(ss?.questIds))continue;
      for(const x of ss.questIds){
        const id=String(x);
        m.set(id,ss.questMeta?.[id]?.title||m.get(id)||id);
      }
    }
    for(const q of gameState.quests)if(q.category==='Daily Quest')m.set(String(q.id),q.title);
    return [...m].map(([id,title])=>({id,title,archived:!findQuest(id)}));
  }
const states=()=>({
    done:['✓',t('Selesai','Done','完了')],
    partial:['◐',t('Sebagian','Partial','一部完了')],
    missed:['×',t('Terlewat','Missed','未達成')],
    none:['–',t('Tidak tercatat terjadwal','Not recorded as scheduled','予定記録なし')],
    pending:['○',t('Belum selesai hari ini','Pending today','本日未完了')],
    unknown:['?',t('Data tidak cukup','Unknown','データ不足')],
    future:['·',t('Mendatang','Future','未来')]
  });
function renderHabit(){
    const el=$('v96-habit-content');
    if(!el)return;
    const days=monthDays(month),hs=habitsFor(days),labels=states();
    if(!hs.some(q=>q.id===habit))habit=hs[0]?.id||'';
    const label=new Intl.DateTimeFormat(lang(),{month:'long',year:'numeric'}).format(new Date(month+'-01T12:00:00'));
    const dot=(d,id,compact=false)=>{
      const k=cell(d,id);
      return `<span class="${compact?'v97-day':'v96-dot'} ${k}" title="${esc(d+' · '+labels[k][1])}" aria-label="${esc(d+' '+labels[k][1])}">${compact?'':labels[k][0]}</span>`;
    };
    const stats=id=>{
      const cs=days.map(d=>cell(d,id));
      const n=cs.filter((k,i)=>['done','partial','missed'].includes(k)&&!(days[i]===today()&&k==='partial')).length;
      return n?Math.round(cs.filter(k=>k==='done').length/n*100)+'%':'—';
    };
    const grid=`style="--days:${days.length}"`;
    el.innerHTML=`<div class="v96-row">${b('‹','month','-1')}<strong>${esc(label)}</strong>${b('›','month','1')}</div><div class="v96-row ref-habit-switch">${b(t('Semua Habit','All habits','全習慣'),'grid','all',gridMode==='all'?'selected':'')}${b(t('Per habit','Single habit','習慣別'),'grid','single',gridMode==='single'?'selected':'')}</div><p class="v96-muted">${hs.length} ${esc(t('habit tercatat','recorded habits','記録された習慣'))}</p>${!hs.length?`<p>${esc(t('Belum ada riwayat habit.','No habit history yet.','習慣履歴がありません。'))}</p>`:gridMode==='all'?`<div class="v97-month" ${grid}><div class="v97-days v97-date-labels">${days.map((d,i)=>`<span>${i===0||((i+1)%5===0&&i<days.length-3)||i===days.length-1?i+1:''}</span>`).join('')}</div>${hs.map(q=>`<div class="v97-habit-row"><div class="v96-row"><button type="button" class="ha-entry" data-ha-habit="${esc(q.id)}"><strong>${esc(q.title)}${q.archived?' · '+esc(t('Arsip','Archived','過去')):''}</strong></button><small>${stats(q.id)}</small></div><div class="v97-days">${days.map(d=>dot(d,q.id,true)).join('')}</div></div>`).join('')}</div>`:`<select class="v96-input" id="v96-habit-select" aria-label="${esc(t('Pilih habit','Choose habit','習慣を選択'))}">${hs.map(q=>option(q.id,q.title,habit)).join('')}</select><div class="v96-calendar">${Array.from({length:7},(_,i)=>`<small>${esc(new Intl.DateTimeFormat(lang(),{weekday:'short'}).format(new Date(2024,0,1+i)))}</small>`).join('')}${'<span></span>'.repeat((new Date(month+'-01T12:00:00').getDay()+6)%7)}${days.map(d=>`<div><small>${Number(d.slice(-2))}</small>${dot(d,habit)}</div>`).join('')}</div><p>${esc(t('Penyelesaian','Completion','達成率'))}: ${stats(habit)}</p><button type="button" class="v96-btn" data-ha-habit="${esc(habit)}">${esc(t('Lihat statistik detail','View detailed statistics','詳細統計を見る'))} ›</button>`}<div class="v96-legend">${Object.entries(labels).map(([k,[i,l]])=>`<span><i class="v96-dot ${k}">${i}</i> ${esc(l)}</span>`).join('')}</div><p class="v96-muted">${esc(t('Freeze melindungi streak Hunter, bukan habit. Skor memakai hasil terjadwal yang diketahui; hari ini yang belum selesai dikecualikan.','Freeze protects Hunter streaks, not habits. Score uses known scheduled results, excluding unfinished today.','フリーズはハンター連続記録を保護します。達成率は結果が判明した予定日を対象とし、本日の未完了は除外します。'))}</p>`;
    if(el._r346HabitObserver)el._r346HabitObserver.disconnect();
    const monthGrid=el.querySelector('.v97-month');
    if(monthGrid&&typeof ResizeObserver==='function'){
      const children=Array.from(monthGrid.children);
      if(children.length>4){
        el._r346HabitObserver=new ResizeObserver(()=>{
          const h=children.slice(0,4).reduce((n,x)=>n+x.getBoundingClientRect().height,0)+3*(parseFloat(getComputedStyle(monthGrid).rowGap)||0)+2;
          if(h>2)monthGrid.style.setProperty('--r346-habit-height',Math.ceil(h)+'px');
        });
        children.slice(0,4).forEach(x=>el._r346HabitObserver.observe(x));
      }
    }
  }
function modal(title,html){
    const d=$('v96-dialog');
    $('v96-dialog-title').textContent=title;
    $('v96-dialog-body').innerHTML=html;
    note('v96-dialog-status','');
    if(!d.open)d.showModal();
  }
function closeDialog(){
    const d=$('v96-dialog');
    if(d.open)d.close();
    shadowEdit=null;
    shadowDefense=null;
  }
function fromJournal(date,text){
    if(validDate(date)&&String(text||'').trim())window.RPGStability?.fromJournal(date,text);
  }
const elapsed=(tr,now=Date.now())=>tr.kind==='detox'?detoxRun(tr,now)*86400000:Math.max(0,(tr.archived?Number(tr.endedAt):now)-Number(tr.startedAt)||0);
const millis=86400000, milestones=[1,3,7,14,30,60,100,180,365];
/* V9.6.1: completed 24-hour periods retain the V9.6 eligibility rules. */
const duration=ms=>`${Math.max(0,Math.floor(Number(ms)/millis)||0)} ${t('hari','days','日')}`;
const shadowStage=d=>d>=100?3:d>=30?2:d>=7?1:0;
const stageNames=['Awakening','Resistance','Domination','Liberation'];
const v971ShadowArt=['executioner','behemoth','monarch','nameless'];
const dayKey=ms=>formatDateKey(new Date(ms));
let shadowRoute=null, shadowSelected=null, detoxLoading=false, detoxLast=0, detoxToday=null, detoxTimer=null;
const kindName=k=>k==='detox'?'Digital Detox':k==='smoking'?t('Berhenti Merokok','Quit Smoking','禁煙'):t('Penaklukan Kustom','Custom Conquest','カスタム征服');
const detoxDays=tr=>tr.detoxDays&&typeof tr.detoxDays==='object'?tr.detoxDays:{};
const rewardKey=tr=>tr.rewardKey||(tr.kind==='detox'||tr.kind==='smoking'?tr.kind:'custom:'+String(tr.title).normalize('NFKC').trim().toLowerCase());
const rewardGold=[50,100,250,500,1000,1500,2500,5000,10000];
const achievementNames=['First Step','Awakening','First Victory','Unbroken Resolve','Iron Will','Shadow Breaker','Master of Discipline','Unshakable','Absolute Conqueror'];
function rewardSeen(tr,n){
    const key=rewardKey(tr);
    return (gameState.v96Shadow?.rewardLedger?.[key]||[]).includes(n)||trackers().some(other=>rewardKey(other)===key&&(other.claims||[]).includes(n));
  }
function preserveClaims(tr){
    const st=stateShadow(),key=rewardKey(tr);
    st.rewardLedger=st.rewardLedger||{};
    st.rewardLedger[key]=[...new Set([...(st.rewardLedger[key]||[]),...(tr.claims||[])])];
  }
const dayOffset=(day,n)=>{
    const d=new Date(day+'T12:00:00');
    d.setDate(d.getDate()+n);
    return dayKey(+d);
  };
function detoxRun(tr,now=Date.now()){
    let d=dayOffset(dayKey(tr.archived?tr.endedAt:now),-1),count=0,rows=detoxDays(tr);
    while(rows[d]==='done'){
      count++;
      d=dayOffset(d,-1);
    }
    return count;
  }
function detoxBest(tr){
    let n=0,best=0,last='';
    for(const d of Object.keys(detoxDays(tr)).sort()){
      n=detoxDays(tr)[d]==='done'?(last&&dayOffset(last,1)===d?n+1:1):0;
      best=Math.max(n,best);
      last=d;
    }
    return best*86400000;
  }
function detoxTarget(tr,day){
    const list=Array.isArray(tr.detoxTargets)?tr.detoxTargets:[];
    return [...list].reverse().find(x=>x.from<=day)||{minutes:tr.detoxMinutes||60,scope:tr.detoxScope||'all',apps:tr.detoxApps||[],auto:!!tr.detoxAuto};
  }
const detoxValue=(target,row)=>{
    if(!row)return null;
    if(target.scope==='social')return Number.isFinite(row.social)?row.social:null;
    if(target.scope!=='apps')return Number.isFinite(row.total)?row.total:null;
    const ids=target.apps||[];
    if(!ids.length||!row.selected||ids.some(id=>!Object.prototype.hasOwnProperty.call(row.selected,id)))return null;
    return ids.reduce((sum,id)=>sum+Number(row.selected[id]||0),0);
  };
function detoxRequest(){
    if(detoxLoading||Date.now()-detoxLast<60000||!window.DisciplineNative?.detoxStats||!trackers().some(x=>x.kind==='detox'&&!x.archived&&detoxTarget(x,today()).auto))return;
    const pane=$('v96-shadow');
    if(document.hidden||!pane?.getClientRects().length)return;
    detoxLast=Date.now();
    detoxLoading=true;
    clearTimeout(detoxTimer);
    detoxTimer=setTimeout(()=>{
      detoxLoading=false;
    },30000);
    try{
      const ids=[...new Set(trackers().filter(x=>x.kind==='detox'&&!x.archived).flatMap(x=>[...(x.detoxApps||[]),...(x.detoxTargets||[]).flatMap(y=>y.apps||[])]))];
      if(ids.length&&window.DisciplineNative.detoxStatsFor)window.DisciplineNative.detoxStatsFor(JSON.stringify(ids));else window.DisciplineNative.detoxStats();
    }catch(_){
      detoxLoading=false;
    }
  }
function receiveDetox(data){
    clearTimeout(detoxTimer);
    detoxLoading=false;
    if(!data?.available){
      detoxToday=null;
      if($('v96-shadow')?.getClientRects().length)renderShadow();
      return;
    }
    detoxToday=data.rows?.find(x=>x.date===today())||null;
    let changed=false;
    const active=trackers().filter(x=>x.kind==='detox'&&!x.archived);
    for(const tr of active){
      for(const day of data.rows||[]){
        const target=detoxTarget(tr,day.date);
        if(day.date<dayKey(tr.startedAt)||day.date>=today()||day.coverage!==2||!target.auto||detoxDays(tr)[day.date]||detoxValue(target,day)===null)continue;
        changed=true;
      }
    }
    if(changed)transact(()=>{
      for(const tr of active){
        tr.detoxDays={...detoxDays(tr)};
        for(const day of data.rows||[]){
          const target=detoxTarget(tr,day.date);
          const ms=detoxValue(target,day);
          if(day.date>=dayKey(tr.startedAt)&&day.date<today()&&day.coverage===2&&target.auto&&!tr.detoxDays[day.date]&&ms!==null){
            tr.detoxDays[day.date]=ms<=target.minutes*60000?'done':'missed';
            tr.detoxUsage={
              ...Object.fromEntries(Object.entries(tr.detoxUsage||{}).filter(([d])=>d>=dayOffset(today(),-30))),
              [day.date]:ms
            };
          }
        }
        tr.bestMs=Math.max(tr.bestMs||0,detoxBest(tr));
      }
    });
    if($('v96-shadow')?.getClientRects().length)renderShadow();
  }
function detoxTrend(tr){
    const ds=Array.from({length:7},(_,i)=>dayOffset(today(),i-7));
    const vals=ds.map(d=>Number.isFinite(tr.detoxUsage?.[d])?tr.detoxUsage[d]/60000:null);
    const max=Math.max(1,...vals.filter(v=>v!==null),...ds.map(d=>detoxTarget(tr,d).minutes));
    return `<section class="r3611-summary"><strong>${esc(t('7 hari terakhir','Last 7 completed days','直近7日間'))}</strong><div class="r3611-trend">${ds.map((d,i)=>`<div><small>${esc(new Intl.DateTimeFormat(lang(),{weekday:'short'}).format(new Date(d+'T12:00:00')))}</small><div class="r3611-trend-track" aria-label="${esc(d+' · '+(vals[i]===null?t('Tidak ada data','No data','データなし'):Math.round(vals[i])+' min'))}"><i class="${vals[i]===null?'unknown':vals[i]>detoxTarget(tr,d).minutes?'over':''}" style="height:${vals[i]===null?100:Math.max(2,vals[i]/max*100)}%"></i></div><small>${vals[i]===null?'—':Math.round(vals[i])}</small></div>`).join('')}</div><small>${esc(t('Menit per hari. Tanda — berarti durasi belum tercatat.','Minutes per day. — means duration was not recorded.','1日あたりの分数。— は未記録。'))}</small></section>`;
  }
function detoxCard(tr){
    const outcomes=Object.values(detoxDays(tr)),
      wins=outcomes.filter(x=>x==='done').length,
      verified=outcomes.filter(x=>x==='done'||x==='missed').length;
    const target=detoxTarget(tr,today()),
      row=detoxToday?.date===today()?detoxToday:null,
      ms=target.auto&&row&&row.coverage>0?detoxValue(target,row):null;
    return `<section class="r361-detox-card"><strong>${esc(t('Target waktu layar harian','Daily screen time target','1日の利用時間目安'))}</strong><small>${esc(target.scope==='social'?t('Media sosial','Social media','SNS'):target.scope==='apps'?t('Aplikasi pilihan','Selected apps','選択したアプリ')+' ('+(target.apps||[]).length+')':t('Semua aplikasi tercatat','All recorded apps','記録された全アプリ'))} · ${target.minutes} ${esc(t('menit','min','分'))}</small>${ms===null?`<small>${esc(target.auto?t('Data belum tersedia atau izin belum diberikan.','Data or permission unavailable.','データまたは権限がありません。'):t('Pencatatan manual','Manual tracking','手動記録'))}</small>`:`<div class="v96-row"><strong>${Math.floor(ms/60000)} / ${target.minutes} ${esc(t('menit','min','分'))}</strong><small>${esc(ms>target.minutes*60000?t('Melebihi target','Over target','目安超過'):t('Sedang berlangsung','In progress','進行中'))}</small></div><progress max="${target.minutes*60000}" value="${Math.min(ms,target.minutes*60000)}"></progress>`}<small>${esc(t('Hasil otomatis adalah estimasi. Hari ini belum selesai.','Automatic results are estimates. Today is not finalized.','自動結果は推定値です。本日は未確定です。'))}</small>${dayOffset(today(),-1)>=dayKey(tr.startedAt)&&!detoxDays(tr)[dayOffset(today(),-1)]?`<small>${esc(t('Hasil kemarin belum terverifikasi; streak menunggu data.','Yesterday is unverified; streak awaits data.','昨日は未確認です。連続記録はデータ待ちです。'))}</small>`:''}<div class="v971-shadow-stats"><div><small>${esc(t('Hari berhasil','Successful days','達成日'))}</small><strong>${wins}</strong></div><div><small>${esc(t('Tingkat keberhasilan','Success rate','達成率'))}</small><strong>${verified?Math.round(wins/verified*100)+'%':'—'}</strong></div></div>${detoxTrend(tr)}${!tr.archived?b(t('Catat hari yang selesai','Record completed day','終了日の記録'),'detox-log',tr.id):''}${target.auto&&!window.DisciplineNative?.detoxStats?`<small>${esc(t('Gunakan pencatatan manual di Web.','Use manual tracking on Web.','Webでは手動記録を使用。'))}</small>`:''}${target.auto&&window.DisciplineNative?.detoxStats?b(t('Segarkan / izin','Refresh / permission','更新・権限'),'detox-refresh',tr.id):''}</section>`;
  }
function openDetoxLog(id){
    const tr=trackers().find(x=>x.id===id&&!x.archived&&x.kind==='detox');
    if(!tr)return;
    const yesterday=dayOffset(today(),-1);
    modal(t('Catat hasil harian','Record daily result','日別結果を記録'),`<form id="r361-detox-log" data-id="${esc(id)}"><label>${esc(t('Tanggal yang sudah selesai','Completed date','終了日'))}<input class="v96-input" name="day" type="date" min="${dayKey(tr.startedAt)}" max="${yesterday}" value="${yesterday}" required></label><label>${esc(t('Penggunaan dalam menit','Usage in minutes','利用時間（分）'))}<input class="v96-input" name="minutes" type="number" min="0" max="1440" required></label><p class="v96-muted">${esc(t('Hanya hari yang belum tercatat. Target mengikuti tanggal tersebut.','Only unrecorded days. The target for that date applies.','未記録日のみ。その日の目安を適用します。'))}</p><button class="v96-btn selected" type="submit">${esc(t('Simpan','Save','保存'))}</button></form>`);
  }
function saveDetoxLog(f){
    const tr=trackers().find(x=>x.id===f.dataset.id&&!x.archived&&x.kind==='detox'),
      v=new FormData(f),
      d=String(v.get('day')),
      m=Number(v.get('minutes'));
    if(!tr||!validDate(d)||d<dayKey(tr.startedAt)||d>=today()||detoxDays(tr)[d]||!Number.isFinite(m)||m<0||m>1440){
      note('v96-dialog-status',t('Tanggal atau data tidak valid / sudah tercatat.','Invalid or already recorded date.','無効または記録済みの日付。'));
      return;
    }
    if(transact(()=>{
      tr.detoxDays={...detoxDays(tr),[d]:m<=detoxTarget(tr,d).minutes?'done':'missed'};
      tr.detoxUsage={
        ...Object.fromEntries(Object.entries(tr.detoxUsage||{}).filter(([key])=>key>=dayOffset(today(),-30))),
        ...(d>=dayOffset(today(),-30)?{[d]:m*60000}:{})
      };
      tr.bestMs=Math.max(tr.bestMs||0,detoxBest(tr));
    })){
      closeDialog();
      renderShadow();
    }else failure('v96-dialog-status');
  }
const conquestTypes=()=>[
 ['detox',t('Kendalikan penggunaan aplikasi dan raih kembali waktumu.','Regain control of your digital time.','デジタル時間を取り戻しましょう。'),'M7 2h10v20H7zM10 5h4m-3 14h2'],
 ['smoking',t('Bangun kehidupan bebas rokok, satu hari demi satu hari.','Build a smoke-free life, one day at a time.','一日ずつ禁煙を続けましょう。'),'M3 13h13v4H3zM19 13v4m3-4v4M17 3c-2 2 3 3 1 6M3 3l18 18'],
 ['custom',t('Taklukkan kebiasaan yang ingin kamu tinggalkan.','Overcome a habit you want to leave behind.','やめたい習慣を克服しましょう。'),'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6']];
const kindOf=tr=>tr.kind||'custom';
const conquestIcon=path=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
const achievementFor=(tr,i)=>({
    detox:['Digital Awakening','Mindful Step','Mindful Hunter','Focus Keeper','Master of Time','Time Guardian','Digital Freedom','Time Sentinel','Time Sovereign'],
    smoking:['First Breath','Fresh Start','Smoke Breaker','Steady Resolve','Clear Horizon','Free Spirit','Unbroken Breath','New Horizons','Smoke-free Legend']
  }[kindOf(tr)]||achievementNames)[i];
function conquestCards(rows){
    return rows.map(tr=>{
      const stage=shadowStage(Math.floor(elapsed(tr)/millis));
      return `<button type="button" class="system-card r3-surface r361-conquest-card" data-v96="view-shadow" data-id="${esc(tr.id)}"><img src="images/bosses/${v971ShadowArt[stage]}.webp" alt="" loading="lazy"><span><strong>${esc(tr.title)}</strong><small>${esc(kindName(kindOf(tr)))}</small><b>${esc(duration(elapsed(tr)))}</b><small>STAGE ${stage+1} · ${stageNames[stage]}</small></span><span aria-hidden="true">›</span></button>`;
    }).join('');
  }
function shadowList(ts){
    const active=ts.filter(x=>!x.archived);
    if(!shadowRoute)return `<section class="r361-conquest-list"><div class="system-card r3-surface r3611-shadow-banner"><img src="images/bosses/executioner.webp" alt="" loading="lazy"><strong>Shadow Conquest</strong><small>${esc(t('Taklukkan dirimu. Raih kembali kekuatanmu.','Conquer yourself. Reclaim your strength.','自分を克服し、力を取り戻そう。'))}</small></div>${conquestTypes().map(([k,desc,icon])=>{
      const rows=active.filter(x=>kindOf(x)===k);
      return `<button type="button" class="system-card r3-surface r3611-conquest-route" data-v96="shadow-route" data-id="${k}"><span class="r3-gateway-icon">${conquestIcon(icon)}</span><span><strong>${esc(kindName(k))}</strong><small>${esc(desc)}</small>${rows.length?`<small class="r3611-active">${k==='custom'?rows.length+' '+esc(t('aktif','active','進行中')):esc(duration(elapsed(rows[0])))+' · '+esc(t('aktif','active','進行中'))}</small>`:''}</span><span aria-hidden="true">›</span></button>`
    }).join('')}${b(t('Aula Penaklukan','Conquest Hall','征服の殿堂'),'shadow-route','hall')}</section>`;
 if(shadowRoute==='hall'){
      const archived=ts.filter(x=>x.archived),
        claims=Object.entries(gameState.v96Shadow?.rewardLedger||{}).flatMap(([key,ns])=>ns.map(n=>[key,n]));
      return `<section class="r361-conquest-list"><h3>${esc(t('Aula Penaklukan','Conquest Hall','征服の殿堂'))}</h3><div class="system-card r3-surface r3611-summary"><strong>${claims.length} ${esc(t('milestone tercatat','recorded milestones','記録済み実績'))}</strong><small>${esc(t('Lihat pencapaian tiap penaklukan melalui detailnya.','View achievements in each conquest detail.','各征服の詳細で実績を確認できます。'))}</small></div>${conquestCards(active)}<h3>${esc(t('Arsip','Archive','アーカイブ'))}</h3>${conquestCards(archived)||`<p class="v96-muted">${esc(t('Belum ada arsip','No archived conquests','アーカイブなし'))}</p>`}</section>`;
    }
 const [k,desc,icon]=conquestTypes().find(x=>x[0]===shadowRoute)||conquestTypes()[2],
      rows=active.filter(x=>kindOf(x)===k);
    return `<section class="r361-conquest-list"><div class="system-card r3-surface r3611-shadow-banner"><span class="r3-gateway-icon">${conquestIcon(icon)}</span><h3>${esc(kindName(k))}</h3><small>${esc(desc)}</small></div>${rows.length?conquestCards(rows):`<div class="system-card r3-surface r3611-summary"><strong>${esc(t('Mulai perjalananmu','Begin your journey','旅を始めよう'))}</strong><small>${esc(k==='detox'?t('Penuhi batas harian, pantau streak, dan raih pencapaian.','Meet your daily target, track streaks and earn achievements.','毎日の目安を守り、連続記録と実績を得ましょう。'):t('Timer berjalan sejak mulai; catat hanya ketika terjadi relapse.','Your timer starts immediately; record only when a relapse occurs.','開始時から計測し、再発時のみ記録します。'))}</small></div>`}${(k==='custom'||!rows.length)?b(rows.length?t('Penaklukan baru','New Conquest','新しい征服'):t('Mulai penaklukan','Start Conquest','征服を開始'),'new-shadow',k,'selected'):''}</section>`;
  }
function smokeCard(tr,ms){
    const cigarettes=Math.floor(ms/millis)*Number(tr.smokeCount||0),saved=cigarettes*Number(tr.smokeCost||0);
    return `<div class="v971-shadow-stats"><div><small>${esc(t('Estimasi rokok dihindari','Estimated cigarettes avoided','回避したたばこ（推定）'))}</small><strong>${cigarettes.toLocaleString(lang())}</strong></div><div><small>${esc(t('Estimasi uang dihemat','Estimated money saved','節約額（推定）'))} (${esc(tr.smokeCurrency||'IDR')})</small><strong>${saved.toLocaleString(lang())}</strong></div></div>`;
  }
const checkins=tr=>tr.checkins&&typeof tr.checkins==='object'&&!Array.isArray(tr.checkins)?tr.checkins:{};
let shadowRefreshTimer=null;
function scheduleShadowRefresh(){
    clearTimeout(shadowRefreshTimer);
    const pane=$('v96-shadow');
    if(document.hidden||!pane?.getClientRects().length)return;
    const now=Date.now();
    const active=trackers().filter(tr=>!tr.archived);
    if(!active.length)return;
    const next= Math.min(...active.map(tr=>millis-(elapsed(tr,now)%millis)));
    const midnight=new Date();
    midnight.setHours(24,0,0,0);
    shadowRefreshTimer=setTimeout(()=>{
      if(!document.hidden&&pane.getClientRects().length)renderShadow();
    },Math.max(1000,Math.min(next,+midnight-now,60000-now%60000)+100));
  }
function shadowCalendar(tr){
    const last=tr.archived?dayKey(tr.endedAt):today(),
      start=dayKey(tr.startedAt),
      month=last.slice(0,7),
      days=monthDays(month),
      logs=checkins(tr);
    const setbacks=new Set((Array.isArray(tr.history)?tr.history:[]).filter(h=>h.kind==='reset').map(h=>dayKey(h.at)));
    return `<div class="v96-calendar v961-shadow-calendar">${Array.from({length:7},(_,i)=>`<small>${esc(new Intl.DateTimeFormat(lang(),{weekday:'short'}).format(new Date(2024,0,1+i)))}</small>`).join('')}${'<span></span>'.repeat((new Date(month+'-01T12:00:00').getDay()+6)%7)}${days.map(d=>{
      const status=d>last?'future':tr.kind==='detox'?(detoxDays(tr)[d]||'unknown'):setbacks.has(d)?'missed':Object.prototype.hasOwnProperty.call(logs,d)?'done':d>=start?'elapsed':'unknown';
      return `<div><small>${Number(d.slice(-2))}</small><span class="v96-dot ${status}" title="${esc(d)}" aria-label="${esc(d+' · '+({
        future:t('Hari mendatang','Future day','今後の日'),
        done:tr.kind==='detox'?t('Target tercapai','Within target','達成'):t('Konfirmasi lama','Previous check-in','過去の確認'),
        missed:tr.kind==='detox'?t('Melebihi target','Over target','超過'):t('Kemunduran','Setback','中断'),
        elapsed:t('Hari berlalu','Elapsed','経過'),
        unknown:t('Tidak ada catatan','No record','記録なし')
      }[status]))}">${{future:'–',missed:'↺',done:'✓',elapsed:'·',unknown:'?'}[status]}</span></div>`;
    }).join('')}</div><div class="r356b-shadow-legend">${[['done','✓',tr.kind==='detox'?t('Target tercapai','Within target','達成'):t('Konfirmasi lama','Previous check-in','過去の確認')],['missed','↺',tr.kind==='detox'?t('Melebihi target','Over target','超過'):t('Kemunduran','Setback','中断')],['elapsed','·',t('Hari berlalu','Elapsed','経過')],['unknown','?',t('Tidak ada catatan','No record','記録なし')],['future','–',t('Hari mendatang','Future day','今後の日')]].map(([k,icon,label])=>`<span class="${k}"><i aria-hidden="true">${icon}</i>${esc(label)}</span>`).join('')}</div><p class="v96-muted r356b-legend-note">${esc(tr.kind==='detox'?t('Hari tanpa data tidak dianggap berhasil atau gagal.','Days without data are unverified.','データのない日は未確認です。'):t('Hari yang berlalu bukan bukti keberhasilan.','Elapsed days are not proof of success.','経過日数は達成の証明ではありません。'))}</p>`;
  }
// Single focus and structured relapse data (IDs remain language-independent).
const habitExamples=()=>[['🌙',t('Bergadang','Staying up late','夜更かし')],['⏳',t('Menunda pekerjaan','Procrastination','先延ばし')],['🛒',t('Belanja impulsif','Impulse buying','衝動買い')],['💬',t('Berkata kasar','Swearing','悪口')]];
const relapseFields=()=>[
 ['activity',t('Apa yang terjadi sebelum relapse?','What happened before the relapse?','再発前に何をしていましたか？'),true,[['scroll','📱',t('Scrolling','Scrolling','SNS閲覧')],['rest','🛏️',t('Istirahat','Resting','休憩')],['work','💻',t('Bekerja / belajar','Working / studying','仕事・勉強')],['sleep','😴',t('Mencoba tidur','Trying to sleep','就寝前')],['alone','🧍',t('Sendirian','Alone','一人')],['social','👥',t('Bersosialisasi','Socializing','交流')]]],
 ['emotion',t('Perasaan sebelum relapse','Emotional state','再発前の感情'),true,[['stress','😩',t('Stres','Stressed','ストレス')],['bored','😐',t('Bosan','Bored','退屈')],['sad','😔',t('Sedih','Sad','悲しい')],['anxious','😟',t('Cemas','Anxious','不安')],['tired','😴',t('Lelah','Tired','疲れた')],['happy','🙂',t('Senang','Happy','嬉しい')],['lonely','😶',t('Kesepian','Lonely','孤独')]]],
 ['trigger',t('Apa pemicunya?','What triggered the relapse?','再発のきっかけは？'),true,[['urge','⚡',t('Dorongan','Urge','衝動')],['habit','🔁',t('Kebiasaan','Habit','習慣')],['digital','📱',t('Konten digital','Digital content','デジタルコンテンツ')],['thought','💭',t('Terlalu banyak berpikir','Overthinking','考えすぎ')],['pressure','👥',t('Tekanan sosial','Social pressure','周囲の圧力')],['day','🌧️',t('Hari sulit','Difficult day','つらい一日')]]],
 ['location',t('Di mana kamu berada?','Where were you?','どこにいましたか？'),false,[['bedroom','🛏️',t('Kamar tidur','Bedroom','寝室')],['home','🏠',t('Rumah','Home','自宅')],['workplace','🏢',t('Tempat kerja','Workplace','職場')],['school','🏫',t('Sekolah','School','学校')],['outside','🌳',t('Di luar','Outdoors','屋外')]]],
 ['after',t('Bagaimana perasaanmu sekarang?','How do you feel now?','今の気持ちは？'),true,[['disappointed','😞',t('Kecewa','Disappointed','がっかり')],['sad','😔',t('Sedih','Sad','悲しい')],['frustrated','😤',t('Frustrasi','Frustrated','いらいら')],['relieved','😌',t('Lega','Relieved','安心')],['neutral','😐',t('Netral','Neutral','普通')],['determined','💪',t('Bertekad','Determined','決意')]]]
].map(([key,label,multi,opts])=>({
    key,
    label,
    multi,
    opts:[...opts,['other','❓',t('Lainnya','Other','その他')],['unsure','🤔',t('Tidak yakin','Not sure','わからない')],['private','🔒',t('Tidak ingin menjawab','Prefer not to say','回答しない')]]
  }));
function reflectionLabels(ref){
    return relapseFields().map(f=>{
      const labels=(Array.isArray(ref?.[f.key])?ref[f.key]:[]).map(k=>f.opts.find(o=>o[0]===k)).filter(Boolean).map(o=>o[1]+' '+o[2]);
      return labels.length?esc(f.label)+': '+esc(labels.join(', ')):'';
    }).filter(Boolean).join('<br>');
  }
function relapseInsights(tr){
    const logs=(tr.history||[]).filter(x=>x.kind==='reset'),
      structured=logs.filter(x=>x.reflection&&typeof x.reflection==='object'&&Object.keys(x.reflection).length);
    if(!structured.length)return `<p class="v96-muted">${esc(t('Belum ada catatan refleksi terstruktur.','No structured reflection records yet.','構造化された振り返りはまだありません。'))}</p>`;
    return `<p class="v96-muted">${structured.length}/${logs.length} ${esc(t('relapse dengan refleksi','relapses with reflection','振り返りのある再発'))}</p>`+relapseFields().map(f=>{
      const counts=new Map();
      let n=0;
      for(const h of structured){
        const a=h.reflection[f.key];
        if(!Array.isArray(a)||!a.length)continue;
        n++;
        for(const k of new Set(a))counts.set(k,(counts.get(k)||0)+1);
      }
      const rows=[...counts].sort((a,b)=>b[1]-a[1]).map(([k,v])=>{
        const opt=f.opts.find(o=>o[0]===k);
        return opt?`<div class="v96-row"><span>${esc(opt[1]+' '+opt[2])}</span><strong>${v} / ${n}</strong></div><progress max="${n}" value="${v}"></progress>`:'';
      }).join('');
      return `<section class="v96-insight"><strong>${esc(f.label)}</strong>${rows||'—'}</section>`;
    }).join('');
  }
let shadowTabs={};
function groupShadow(el,ts){
    for(const [i,card] of [...el.querySelectorAll('article.v961-shadow')].entries()){
      const tr=ts[i];
      if(!tr)continue;
      const by=k=>card.querySelector('details[data-shadow-detail="'+CSS.escape(tr.id+'-'+k)+'"]');
      const nodes=['calendar','history','milestones'].map(by);
      const settings=by('settings');
      const labels=[t('Kalender','Calendar','カレンダー'),t('Riwayat','History','履歴'),t('Milestone','Milestones','実績'),t('Analisis','Insights','分析')];
      const launch=(title,build)=>{
        modal(title,'');
        const body=$('v96-dialog-body');
        build(body);
        body.scrollTop=0;
      };
      const link=(label,fn)=>{
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='r340-shadow-link';
        btn.textContent=label+'  ›';
        btn.r340Open=fn;
        btn.onclick=()=>{
          sound();
          fn();
        };
        return btn;
      };
      const progress=link(t('Progres & Riwayat','Progress & History','進捗と履歴'),()=>launch(t('Progres & Riwayat','Progress & History','進捗と履歴'),body=>{
        const bar=document.createElement('div');
        bar.className='v96-shadow-tabs r340-shadow-tabs';
        const panel=document.createElement('div');
        panel.className='v96-shadow-panel';
        body.append(bar,panel);
        const select=n=>{
          shadowTabs[tr.id]=n;
          bar.querySelectorAll('button').forEach((b,i)=>{
            b.classList.toggle('selected',i===n);
            b.setAttribute('aria-pressed',String(i===n));
          });
          panel.replaceChildren();
          if(n===3)panel.innerHTML=tr.kind==='detox'?`<p>${esc(t('Hari tercapai','Days within target','達成日'))}: ${Object.values(detoxDays(tr)).filter(x=>x==='done').length}</p><p>${esc(t('Hari melewati target','Days over target','超過日'))}: ${Object.values(detoxDays(tr)).filter(x=>x==='missed').length}</p>`:relapseInsights(tr);else if(nodes[n])panel.append(...[...nodes[n].children].slice(1).map(x=>x.cloneNode(true)));
        };
        labels.forEach((label,n)=>{
          const btn=document.createElement('button');
          btn.type='button';
          btn.className='v96-btn';
          btn.textContent=label;
          btn.onclick=()=>{
            sound();
            select(n);
          };
          bar.append(btn);
        });
        select(shadowTabs[tr.id]??0);
      }));
      progress.dataset.r340ShadowId=tr.id;
      nodes.filter(Boolean).forEach(x=>x.remove());
      const actions=document.createElement('div');
      actions.className='r353-shadow-links';
      card.insertBefore(actions,settings);
      actions.append(progress);
      if(settings){
        const settingsLink=link(t('Pengaturan target','Goal Settings','目標設定'),()=>launch(t('Pengaturan target','Goal Settings','目標設定'),body=>{
          const panel=document.createElement('section');
          panel.className='r356b-goal-actions';
          panel.append(...[...settings.children].slice(1).map(x=>x.cloneNode(true)));
          body.append(panel);
        }));
        actions.append(settingsLink);
        settings.remove();
      }
      const relapse=card.querySelector('.v96-relapse-action')?.parentElement;
      if(relapse){
        relapse.classList.add('r353-relapse-row');
        card.append(relapse);
      }
    }
 const archive=[...el.querySelectorAll('article.v961-shadow')].filter((_,i)=>ts[i]?.archived);
    if(archive.length){
      const box=document.createElement('details');
      box.dataset.shadowDetail='archive';
      box.open=true;
      box.innerHTML=`<summary>${esc(t('Arsip','Archive','アーカイブ'))} (${archive.length})</summary>`;
      archive.forEach(c=>box.append(c));
      el.append(box);
    }
  }
let shadowOpen=new Set();
function renderShadow(){
    const el=$('v96-shadow-content');
    if(!el)return;
    const open=new Set([...el.querySelectorAll('details[open][data-shadow-detail]')].map(x=>x.dataset.shadowDetail));
    shadowOpen=open;
    const all=trackers(),active=all.filter(x=>!x.archived);
    if(shadowSelected&&!all.some(x=>x.id===shadowSelected))shadowSelected=null;
    const ts=all.filter(x=>x.id===shadowSelected);
    const add=$('v96-shadow-add');
    if(add){
      add.hidden=!!shadowSelected;
      add.setAttribute('aria-label',t('Target baru','New target','目標追加'));
      add.title=add.getAttribute('aria-label');
    }
    if(!shadowSelected){
      el.innerHTML=shadowList(all);
      scheduleShadowRefresh();
      return;
    }
    el.innerHTML=`<p class="v96-muted">${esc(t('Kendalikan kebiasaanmu, kenali pemicu, dan pantau kemajuan.','Manage habits, recognize triggers, and track progress.','習慣を整え、きっかけを知り、進捗を記録しましょう。'))}</p>${ts.map(tr=>{
      const ms=elapsed(tr),
        best=Math.max(ms,Number(tr.bestMs)||0,tr.kind==='detox'?detoxBest(tr):0),
        d=Math.floor(ms/millis),
        recordDays=Math.floor(best/millis),
        goal=tr.goalDays==null?null:Math.min(3650,Math.max(1,Number(tr.goalDays)||30)),
        next=milestones.find(x=>x>recordDays),
        claims=Array.isArray(tr.claims)?tr.claims:[],
        stage=shadowStage(d),
        logs=checkins(tr),
        history=Array.isArray(tr.history)?tr.history:[],
        detail=(kind,label,body)=>`<details data-shadow-detail="${esc(tr.id+'-'+kind)}" ${open.has(tr.id+'-'+kind)?'open':''}><summary>${esc(label)}</summary>${body}</details>`;
      return `<article class="v96-item v961-shadow">${tr.archived?'':`<button type="button" class="v96-btn r353-sos" data-v96="shadow-sos" data-id="${esc(tr.id)}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM12 8v5m0 3h.01" stroke-linecap="round"/></svg><span><strong> SOS — Shadow Defense</strong><small>${esc(t('Bantuan saat dorongan muncul','Support when an urge arises','衝動が生じたときのサポート'))}</small></span><span aria-hidden="true">›</span></button>`}<div class="v961-hero stage-${stage}"><img src="images/bosses/${v971ShadowArt[stage]}.webp" alt="" loading="lazy"><div class="v971-shadow-heading"><small>STAGE ${stage+1} · ${stageNames[stage]}</small><strong>${esc(tr.title)}</strong><small>${esc(tr.kind==='detox'?t('Hari berturut-turut memenuhi target','Consecutive days within target','連続達成日数'):t('Bertahan selama','Time since last relapse','再発からの経過'))}</small><b>${esc(duration(ms))}</b>${tr.kind==='detox'?'':`<small>${Math.floor(ms%millis/3600000)} ${esc(t('jam','h','時間'))} · ${Math.floor(ms%3600000/60000)} ${esc(t('menit','min','分'))}</small>`}</div></div><div class="v971-shadow-stats"><div><small>${esc(t('Rekor terbaik','Personal best','自己記録'))}</small><strong>${esc(duration(best))}</strong></div><div><small>${esc(t('Target pribadi','Personal goal','個人目標'))}</small><strong>${goal?goal+' '+esc(t('hari','days','日')):esc(t('Pilih target','Choose a goal','目標を選択'))}</strong>${!goal&&!tr.archived?b(t('Pilih target','Choose goal','目標を選択'),'edit-shadow',tr.id,'selected'):''}</div></div>${tr.kind==='detox'?detoxCard(tr):tr.kind==='smoking'?smokeCard(tr,ms):''}${tr.motivation?`<div class="r3611-summary"><strong>${esc(t('Ingat alasanmu','Remember your why','理由を思い出そう'))}</strong><small class="r3611-purpose">${esc(tr.motivation)}</small></div>`:''}${tr.kind==='detox'?'':`<div class="v971-relapse-summary"><strong>${esc(t('Relapse tercatat','Recorded relapses','再発記録'))}: ${history.filter(h=>h.kind==='reset').length}</strong>${history.some(h=>h.kind==='reset')?' · '+esc(t('Terakhir','Last','最終'))+': '+esc(new Date(Math.max(...history.filter(h=>h.kind==='reset').map(h=>Number(h.at)))).toLocaleString(lang())):''}</div>`}${goal?`<div class="v971-shadow-progress"><div class="v96-row"><strong>${esc(t('Progres target','Goal progress','目標の進捗'))}</strong><b>${Math.min(100,Math.floor(d/goal*100))}%</b></div><progress max="${goal}" value="${Math.min(goal,d)}" aria-label="${esc(t('Progres target','Goal progress','目標の進捗'))}"></progress><div class="v96-row"><small>${d} / ${goal} ${esc(t('hari','days','日'))}</small><small>${esc(d>=goal?t('Target tercapai','Goal reached','目標達成'):t('Sisa','Remaining','残り')+' '+(goal-d)+' '+t('hari','days','日'))}</small></div>${d>=goal&&!tr.archived?`<div class="v96-goal-achieved">✓ ${esc(t('Target tercapai! Lanjutkan perjalananmu.','Goal achieved! Keep going.','目標達成！そのまま続けましょう。'))} ${b(t('Target berikutnya','Next goal','次の目標'),'edit-shadow',tr.id)}</div>`:''}</div>`:''}${next?`<div class="v971-next"><small>${esc(t('Milestone berikutnya','Next milestone','次の節目'))}</small><strong>◇ ${next} ${esc(t('hari','days','日'))}</strong><progress max="${next}" value="${Math.min(next,recordDays)}" aria-label="${esc(t('Progres milestone','Milestone progress','節目の進捗'))}"></progress><small>${next-recordDays} ${esc(t('hari menuju rekor berikutnya','days to next record','日で次の記録'))}</small></div>`:''}${detail('milestones',t('Koleksi milestone','Milestone collection','実績コレクション')+' · '+claims.length+'/'+milestones.length+(milestones.some(n=>recordDays>=n&&!claims.includes(n))?' · '+t('Siap klaim','Ready to claim','受取可能'):''),`<div class="r361-milestones">${milestones.map((n,i)=>`<div class="system-card r3-surface"><strong>${claims.includes(n)?'◆':'◇'} ${esc(achievementFor(tr,i))}</strong><small>${n} ${esc(t('hari','days','日'))} · ${rewardSeen(tr,n)?esc(t('Gold sudah diklaim','Gold already claimed','ゴールド受取済み')):rewardGold[i].toLocaleString(lang())+' Gold'}</small>${claims.includes(n)?`<small>${esc(t('Tercapai','Earned','達成'))}</small>`:recordDays>=n?b(t('Klaim','Claim','受取'),'claim-shadow',tr.id+'|'+n,'selected'):''}</div>`).join('')}</div>`)}${tr.archived?`<small>${esc(t('Diarsipkan','Archived','アーカイブ済み'))}</small>`:tr.kind==='detox'?'':`<div class="v96-row">${b('↻ '+t('Catat relapse','Record relapse','再発を記録'),'reset-shadow',tr.id,'v96-relapse-action')}</div>`}${detail('calendar',t('Kalender bulan ini','Current month calendar','今月のカレンダー'),shadowCalendar(tr))}${detail('history',t('Riwayat','History','履歴')+' ('+(history.length+Object.keys(logs).length)+')',`<div class="v961-history">${tr.kind==='detox'?Object.entries(detoxDays(tr)).sort((a,b)=>b[0].localeCompare(a[0])).map(([d,k])=>`<p>${esc(d)} · ${esc(k==='done'?t('Target tercapai','Within target','達成'):t('Melebihi target','Over target','超過'))}</p>`).join(''):''}${[...history.map(h=>({
        at:Number(h.at),
        text:esc(new Date(h.at).toLocaleString(lang()))+' · '+esc(h.kind==='reset'?t('Relapse','Relapse','再発'):t('Diarsipkan','Archived','アーカイブ'))+' · '+esc(duration(h.durationMs))+(h.trigger?'<br>'+esc(t('Pemicu','Trigger','きっかけ'))+': '+esc(h.trigger):'')+(h.reflection?'<br>'+reflectionLabels(h.reflection):'')+(h.smoked?'<br>'+esc(t('Batang','Cigarettes','本数'))+': '+esc(h.smoked):'')+(h.note?'<br>'+esc(h.note):'')
      })),...Object.entries(logs).map(([date,h])=>({at:new Date(date+'T12:00:00').getTime(),text:esc(date)+' · ✓ '+esc(h?.note||t('Check-in','Check-in','確認'))}))].sort((a,b)=>b.at-a.at).map(h=>`<p>${h.text}</p>`).join('')||'<p>—</p>'}</div>`)}${detail('settings',t('Pengaturan target','Goal Settings','目標設定'),`<div class="v96-row">${tr.archived?'':b(t('Edit','Edit','編集'),'edit-shadow',tr.id)+b(t('Arsipkan','Archive','アーカイブ'),'archive-shadow',tr.id)}${tr.kind==='detox'?'':b(t('Hapus riwayat','Clear history','履歴削除'),'clear-shadow',tr.id)}${b(t('Hapus permanen','Delete permanently','完全削除'),'delete-shadow',tr.id,'v961-danger')}</div>`)}</article>`
    }).join('')}`;
    groupShadow(el,ts);
    const card=el.querySelector('.v961-shadow'),hero=card?.querySelector('.v961-hero'),sos=card?.querySelector('.r353-sos');
    if(hero&&sos)hero.after(sos);
    scheduleShadowRefresh();
  }
function motivationOptions(k){
    return k==='detox'?[t('Lebih fokus belajar dan bekerja','Focus on study and work','勉強や仕事に集中する'),t('Memperbaiki kualitas tidur','Improve sleep','睡眠の質を高める'),t('Memiliki lebih banyak waktu produktif','Make time for what matters','大切なことに時間を使う'),t('Lebih hadir bersama keluarga','Be present with family','家族との時間を大切にする')]:k==='smoking'?[t('Menjaga kesehatan','Protect my health','健康を守る'),t('Menghemat pengeluaran','Save money','お金を節約する'),t('Membahagiakan keluarga','Support my family','家族を大切にする'),t('Bebas dari ketergantungan','Be free from dependence','依存から自由になる')]:[t('Membangun kedisiplinan','Build discipline','自律心を育てる'),t('Menjadi pribadi yang lebih baik','Become a better person','より良い自分になる'),t('Mengendalikan diri','Regain self-control','自分をコントロールする'),t('Menjaga kesehatan','Protect my health','健康を守る')];
  }
function openShadow(id,requested){
    const tr=id?trackers().find(x=>x.id===id):null;
    if(id&&(!tr||tr.archived))return;
    const k=tr?kindOf(tr):requested||shadowRoute||'custom';
    if(!['detox','smoking','custom'].includes(k))return;
    shadowEdit=id||'';
    modal(kindName(k),`<form id="v96-shadow-form"><input type="hidden" name="kind" value="${k}"><section id="r361-detox-fields" hidden><label>${esc(t('Target menit per hari','Target minutes per day','1日の目安（分）'))}<input class="v96-input" name="detoxMinutes" type="number" min="1" max="1440" value="${esc(tr?.detoxMinutes||60)}"></label><label>${esc(t('Cakupan','Scope','対象'))}<select name="detoxScope" class="v96-input"><option value="all">${esc(t('Semua aplikasi','All recorded apps','全記録アプリ'))}</option><option value="social" ${tr?.detoxScope==='social'?'selected':''}>${esc(t('Media sosial','Social media','SNS'))}</option>${window.DisciplineNative?.focusApps||tr?.detoxScope==='apps'?`<option value="apps" ${tr?.detoxScope==='apps'?'selected':''}>${esc(t('Aplikasi pilihan','Selected applications','選択したアプリ'))}</option>`:''}</select></label><section id="r3611-detox-apps" hidden><label>${esc(t('Cari aplikasi','Search apps','アプリを検索'))}<input type="search" class="v96-input" id="r3611-detox-search"></label><div class="r361-app-list" id="r3611-detox-list"></div><small id="r3611-detox-count"></small></section><label><input type="checkbox" name="detoxAuto" ${window.DisciplineNative?.detoxStats?'':'disabled'} ${(window.DisciplineNative?.detoxStats&&(tr?tr.detoxAuto:true))?'checked':''}> ${esc(window.DisciplineNative?.detoxStats?t('Gunakan data Hunter Discipline jika tersedia','Use Hunter Discipline data if available','Hunter Disciplineのデータを使用'):t('Pencatatan manual di Web','Manual tracking on Web','Webでは手動記録'))}</label><p class="v96-muted">${esc(t('Perubahan target berlaku mulai besok. Data tidak lengkap dapat dicatat manual.','Target edits apply tomorrow. Missing data may be recorded manually.','目安変更は翌日から。不足データは手動記録できます。'))}</p></section><section id="r361-smoke-fields" hidden><label>${esc(t('Batang per hari sebelumnya','Previous cigarettes per day','以前の1日の本数'))}<input class="v96-input" type="number" name="smokeCount" min="1" max="200" value="${esc(tr?.smokeCount||10)}"></label><label>${esc(t('Biaya per batang','Cost per cigarette','1本あたりの費用'))}<input class="v96-input" type="number" name="smokeCost" min="0" max="100000000" step="0.01" value="${esc(tr?.smokeCost??1500)}"></label><label>${esc(t('Mata uang','Currency','通貨'))}<select class="v96-input" name="smokeCurrency">${['IDR','USD','JPY','EUR','AUD','MYR','SGD'].map(k=>`<option ${k===(tr?.smokeCurrency||'IDR')?'selected':''}>${k}</option>`).join('')}</select></label></section><section id="r3611-custom-fields"><label>${esc(t('Kebiasaan yang ingin dikurangi','Habit to overcome','克服したい習慣'))}<input class="v96-input" name="title" maxlength="100" required value="${esc(tr?.title||(k==='custom'?'':kindName(k)))}"></label><div class="v96-muted">${esc(t('Contoh','Examples','例'))}</div><div class="v96-chip-grid">${habitExamples().map(([emoji,name])=>`<button type="button" class="v96-btn" data-v96="habit-example" data-id="${esc(name)}">${esc(emoji+' '+name)}</button>`).join('')}</div></section><fieldset class="v96-relapse-field"><legend>${esc(t('Target pribadi (wajib)','Personal goal (required)','個人目標（必須）'))}</legend><div class="v96-goal-grid">${[7,14,21,30,60,90,180,365,'custom'].map(n=>`<label class="v96-chip"><input type="radio" name="goalChoice" value="${n}" required ${String(n)===String([7,14,21,30,60,90,180,365].includes(tr?.goalDays)?tr.goalDays:tr?.goalDays?'custom':30)?'checked':''}><span>${n==='custom'?esc(t('Kustom','Custom','自由設定')):n+' '+esc(t('hari','days','日'))}</span></label>`).join('')}</div><label id="v96-custom-goal" ${tr?.goalDays&&![7,14,21,30,60,90,180,365].includes(tr.goalDays)?'':'hidden'}>${esc(t('Jumlah hari','Number of days','日数'))}<input class="v96-input" type="number" name="customGoal" min="1" max="3650" value="${esc(tr?.goalDays||30)}"></label><p class="v96-muted">${esc(t('Conquest tetap berjalan setelah target tercapai.','Your conquest continues after reaching your goal.','目標達成後も継続します。'))}</p></fieldset><div>${esc(t('Motivasi jangka panjang (wajib)','Long-term motivation (required)','長期的な動機（必須）'))}<div class="r3611-motivations">${motivationOptions(k).map(m=>`<button type="button" class="v96-btn" data-motivation="${esc(m)}" aria-pressed="false">${esc(m)}</button>`).join('')}</div><textarea class="v96-input" name="motivation" required maxlength="500" rows="3" aria-label="${esc(t('Motivasi pribadi','Personal motivation','個人の動機'))}">${esc(tr?.motivation||'')}</textarea></div><button class="v96-btn selected" type="submit">${esc(t('Simpan','Save','保存'))}</button></form>`);
    const f=$('v96-shadow-form');
    const kind=()=>k;
    const syncMotives=()=>f.querySelectorAll('[data-motivation]').forEach(b=>{
      const on=f.elements.motivation.value.split('\n').includes(b.dataset.motivation);
      b.classList.toggle('selected',on);
      b.setAttribute('aria-pressed',String(on));
    });
    f.querySelectorAll('[data-motivation]').forEach(b=>b.onclick=()=>{
      sound();
      const lines=f.elements.motivation.value.split('\n').filter(Boolean);
      const m=b.dataset.motivation;
      const next=(lines.includes(m)?lines.filter(x=>x!==m):[...lines,m]).join('\n');
      if(next.length<=500)f.elements.motivation.value=next;
      syncMotives();
    });
    f.elements.motivation.addEventListener('input',syncMotives);
    syncMotives();
    $('r3611-custom-fields').hidden=k!=='custom';
    let chosenApps=new Set(tr?.detoxApps||[]),appRows=null,pickerIcons=null;
    const syncApps=()=>{
      const section=$('r3611-detox-apps');
      section.hidden=k!=='detox'||f.elements.detoxScope.value!=='apps';
      if(section.hidden)return;
      if(appRows===null){
        try{
          appRows=JSON.parse(window.DisciplineNative?.focusApps?.()||'[]');
        }catch(_){
          appRows=[];
        }
        for(const id of chosenApps)if(!appRows.some(a=>a.id===id))appRows.push({id,name:id});
      }
      const list=$('r3611-detox-list'),q=$('r3611-detox-search').value.toLowerCase();
      pickerIcons?.disconnect();
      pickerIcons=window.SystemAppPicker.icons(list);
      list.replaceChildren();
      for(const app of appRows.filter(a=>a.name.toLowerCase().includes(q))){
        const label=window.SystemAppPicker.row(app,chosenApps.has(app.id));
        const c=label.querySelector('input');
        c.onchange=()=>{
          c.checked?chosenApps.add(app.id):chosenApps.delete(app.id);
          f.dataset.apps=JSON.stringify([...chosenApps]);
          $('r3611-detox-count').textContent=chosenApps.size+' '+t('dipilih','selected','選択済み');
        };
        pickerIcons.observe(label.querySelector('img'));
        list.append(label);
      }
      if(!list.children.length){
        const empty=document.createElement('p');
        empty.className='v96-muted';
        empty.textContent=t('Aplikasi tidak ditemukan','No apps found','アプリがありません');
        list.append(empty);
      }
      f.dataset.apps=JSON.stringify([...chosenApps]);
      $('r3611-detox-count').textContent=chosenApps.size+' '+t('dipilih','selected','選択済み');
    };
    $('v96-dialog').addEventListener('close',()=>pickerIcons?.disconnect(),{once:true});
    $('r3611-detox-search').oninput=syncApps;
    f.elements.detoxScope.onchange=syncApps;
    const updateKind=()=>{
      const k=kind();
      $('r361-detox-fields').hidden=k!=='detox';
      $('r361-smoke-fields').hidden=k!=='smoking';
      f.elements.detoxMinutes.required=k==='detox';
      f.elements.detoxMinutes.disabled=k!=='detox';
      f.elements.smokeCount.disabled=k!=='smoking';
      f.elements.smokeCost.disabled=k!=='smoking';
      f.elements.smokeCount.required=k==='smoking';
      f.elements.smokeCost.required=k==='smoking';
    };
    updateKind();
    syncApps();
    f.addEventListener('change',e=>{
      if(e.target.name==='kind'){
        if(kind()!=='custom')f.elements.title.value=kindName(kind());else f.elements.title.value='';
        updateKind();
      }
      if(e.target.name==='goalChoice'){
        sound();
        const custom=e.target.value==='custom';
        $('v96-custom-goal').hidden=!custom;
        f.elements.customGoal.required=custom;
      }
    });
    if(!tr){
      const step1=document.createElement('section'),
        step2=document.createElement('section'),
        indicator=document.createElement('p');
      step1.className=step2.className='r3611-form-step';
      indicator.className='v96-muted';
      const first=[...f.children].filter(x=>x.tagName==='SECTION');
      const second=[...f.children].filter(x=>x.tagName!=='SECTION'&&x.type!=='hidden');
      first.forEach(x=>step1.append(x));
      second.forEach(x=>step2.append(x));
      const next=document.createElement('button'),back=document.createElement('button');
      next.type=back.type='button';
      next.className='v96-btn selected';
      back.className='v96-btn';
      next.textContent=t('Lanjut','Next','次へ');
      back.textContent=t('Kembali ke konfigurasi','Back to configuration','設定に戻る');
      step1.append(next);
      step2.prepend(back);
      f.append(indicator,step1,step2);
      const show=n=>{
        step1.hidden=n!==1;
        step2.hidden=n!==2;
        indicator.textContent=n===1?t('1/2 · Konfigurasi','1/2 · Configuration','1/2 · 設定'):t('2/2 · Target & motivasi','2/2 · Goal & motivation','2/2 · 目標と動機');
        $('v96-dialog-body').scrollTop=0;
      };
      next.onclick=()=>{
        const invalid=[...step1.querySelectorAll('input,select')].find(x=>!x.disabled&&!x.checkValidity());
        if(invalid){
          invalid.reportValidity();
          return;
        }
        if(k==='detox'&&f.elements.detoxScope.value==='apps'&&!chosenApps.size){
          note('v96-dialog-status',t('Pilih setidaknya satu aplikasi.','Select at least one app.','アプリを1つ以上選択してください。'));
          return;
        }
        note('v96-dialog-status','');
        sound();
        show(2);
      };
      back.onclick=()=>{
        sound();
        show(1);
      };
      show(1);
    }
  }
function submitShadow(f){
    const data=new FormData(f),
      title=String(data.get('title')||'').trim(),
      raw=String(data.get('goalChoice')==='custom'?data.get('customGoal')||'':data.get('goalChoice')||''),
      goal=Number(raw),
      motivation=String(data.get('motivation')||'').trim().slice(0,500);
    if(!motivation){
      note('v96-dialog-status',t('Isi motivasi jangka panjang.','Enter your long-term motivation.','長期的な動機を入力してください。'));
      return false;
    }
    if(!title||title.length>100||shadowEdit===null||(!Number.isInteger(goal)||goal<1||goal>3650)){
      note('v96-dialog-status',t('Isi nama kebiasaan dan periksa target hari.','Enter a habit name and check the goal.','習慣名と目標日数を確認してください。'));
      return false;
    }
    const id=shadowEdit,old=trackers().find(x=>x.id===id),kind=old?(old.kind||'custom'):String(data.get('kind')||'custom');
    if(!['custom','detox','smoking'].includes(kind))return false;
    if(!id&&kind!=='custom'&&trackers().some(x=>!x.archived&&x.kind===kind)){
      note('v96-dialog-status',t('Tantangan jenis ini sudah aktif.','This conquest type is already active.','この種類の征服はすでに進行中です。'));
      return false;
    }
    const minutes=Number(data.get('detoxMinutes')),
      scope=['social','apps'].includes(data.get('detoxScope'))?data.get('detoxScope'):'all',
      appIds=scope==='apps'?JSON.parse(f.dataset.apps||'[]'):[],
      auto=data.get('detoxAuto')!==null&&!!window.DisciplineNative?.detoxStats,
      smokeCount=Number(data.get('smokeCount')),
      smokeCost=Number(data.get('smokeCost')),
      smokeCurrency=String(data.get('smokeCurrency')||'IDR');
    if(kind==='detox'&&((scope==='apps'&&!appIds.length)||!Number.isInteger(minutes)||minutes<1||minutes>1440)||kind==='smoking'&&(!Number.isInteger(smokeCount)||smokeCount<1||smokeCount>200||!Number.isFinite(smokeCost)||smokeCost<0||smokeCost>100000000)){
      note('v96-dialog-status',t('Periksa nilai target.','Check target values.','目安の値を確認。'));
      return false;
    }
    const applyKind=tr=>{
      tr.kind=kind;
      if(!id)tr.rewardKey=rewardKey(tr);
      if(kind==='detox'){
        const from=id?dayOffset(today(),1):today();
        tr.detoxTargets=[...(tr.detoxTargets||[]).filter(x=>x.from<from),{from,minutes,scope,apps:appIds,auto}];
        tr.detoxMinutes=minutes;
        tr.detoxScope=scope;
        tr.detoxApps=appIds;
        tr.detoxAuto=auto;
      }
      if(kind==='smoking'){
        tr.smokeCount=smokeCount;
        tr.smokeCost=smokeCost;
        tr.smokeCurrency=smokeCurrency;
      }
    };
    if(!transact(()=>{
      const arr=stateShadow().trackers;
      if(id){
        const tr=arr.find(x=>x.id===id&&!x.archived);
        if(!tr)throw Error('missing');
        tr.rewardKey=rewardKey(tr);
        tr.title=title;
        tr.goalDays=goal;
        tr.motivation=motivation;
        applyKind(tr);
      }else{
        const tr={id:uid(),title,motivation,goalDays:goal,startedAt:Date.now(),bestMs:0,claims:[],history:[],checkins:{}};
        applyKind(tr);
        arr.push(tr);
      }
    })){
      failure('v96-dialog-status');
      return false;
    }
    closeDialog();
    shadowRoute=kind;
    shadowSelected=id||trackers().at(-1)?.id||null;
    note('v96-shadow-status','');
    renderShadow();
    detoxLast=0;
    detoxRequest();
    if(!id)shadowSfx('awakening');
    return true;
  }
function openCheckin(id){
    const tr=trackers().find(x=>x.id===id&&!x.archived);
    if(!tr)return;
    modal(t('Check-in harian','Daily check-in','毎日の確認'),`<form id="v961-check-form" data-id="${esc(id)}"><p>${esc(t('Konfirmasi bahwa kamu berhasil mengendalikan kebiasaan hari ini. Refleksi boleh dikosongkan.','Confirm your progress today. Reflection is optional.','今日の進捗を確認。振り返りは任意です。'))}</p><label>${esc(t('Refleksi','Reflection','振り返り'))}<textarea class="v96-input" name="reflection" maxlength="500" rows="3">${esc(checkins(tr)[today()]?.note||'')}</textarea></label><button class="v96-btn selected" type="submit">${esc(t('Simpan check-in','Save check-in','確認を保存'))}</button></form>`);
  }
function submitCheckin(f){
    const tr=trackers().find(x=>x.id===f.dataset.id&&!x.archived);
    if(!tr)return false;
    const msg=String(new FormData(f).get('reflection')||'').trim();
    if(msg.length>500)return false;
    if(!transact(()=>{
      tr.checkins={...checkins(tr),[today()]:{note:msg,at:Date.now()}};
    })){
      failure('v96-dialog-status');
      return false;
    }
    closeDialog();
    renderShadow();
    return true;
  }
function shadowAction(id,kind,n,relapse){
    const tr=trackers().find(x=>x.id===id);
    if(!tr||(tr.kind==='detox'&&['reset','clear'].includes(kind))||!['claim','reset','archive','clear','delete'].includes(kind)||(tr.archived&&['reset','archive'].includes(kind)))return false;
    const actualNow=Date.now(),now=kind==='reset'&&relapse?Number(relapse.at):actualNow;
if(!Number.isFinite(now)||now>actualNow||(kind==='reset'&&now<Number(tr.startedAt)))return false;
const ms=elapsed(tr,now);
    if(kind==='claim'&&(!milestones.includes(n)||Math.max(ms,Number(tr.bestMs)||0,tr.kind==='detox'?detoxBest(tr):0)<n*millis||tr.claims?.includes(n)))return false;
let credited=0;
    const ok=transact(()=>{
      if(kind==='claim'){
        const paid=rewardSeen(tr,n);
        tr.claims=[...(tr.claims||[]),n];
        preserveClaims(tr);
        if(!paid){
          const amount=rewardGold[milestones.indexOf(n)];
          gameState.player.gold+=amount;
          V8Core.recordGold(gameState,amount);
          credited=amount;
        }
      }else if(kind==='clear'){
        tr.bestMs=Math.max(Number(tr.bestMs)||0,ms);
        tr.history=[];
        tr.checkins={};
      }else if(kind==='delete'){
        preserveClaims(tr);
        const a=stateShadow().trackers;
        a.splice(a.indexOf(tr),1);
      }else{
        tr.bestMs=Math.max(tr.bestMs||0,ms);
        tr.history=[...(tr.history||[]),{
          at:now,
          durationMs:ms,
          kind,
          ...(kind==='reset'&&relapse?{trigger:relapse.trigger,note:relapse.note,reflection:relapse.reflection,smoked:relapse.smoked}:{})
        }];
        if(kind==='reset')tr.startedAt=now;else {
          tr.archived=true;
          tr.endedAt=now;
        }
      }
    });
    if(!ok){
      failure('v96-shadow-status');
      return false;
    }
    note('v96-shadow-status','');
    if(kind==='claim'){
      try{
        SoundFX.playQuestComplete();
        renderAll();
        spawnFloatingReward(credited?'+'+credited+' Gold · '+achievementFor(tr,milestones.indexOf(n)):achievementFor(tr,milestones.indexOf(n)));
      }catch(_){}
    }
    renderShadow();
    return true;
  }
function localMinute(ms){
    const d=new Date(ms);
    return dayKey(ms)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  }

// R350.3: in-memory support flow; never changes the tracker, rewards or streak.
let shadowDefense=null;
const defenseSteps=()=>[
 ['Breathe',t('Tenangkan diri','Settle yourself','気持ちを落ち着ける'),'wind',t('Tarik dan hembuskan napas perlahan dengan nyaman selama sekitar 30 detik.','Breathe slowly and comfortably for about 30 seconds.','30秒ほど、無理なくゆっくり呼吸しましょう。'),t('Tidak perlu menahan napas atau memaksakan ritme.','No need to hold your breath or force a rhythm.','息を止めたり、無理にリズムを合わせたりする必要はありません。')],
 ['Remember',t('Ingat tujuanmu','Remember your purpose','目的を思い出す'),'target',t('Ingat alasanmu ingin berubah. Pilih satu tindakan kecil yang mendukung tujuanmu.','Remember why you want to change. Choose one small action that supports your goal.','変わりたい理由を思い出し、目標につながる小さな行動を一つ選びましょう。'),''],
 ['Connect',t('Cari dukungan','Reach out','支えを求める'),'chat',t('Jika membantu, hubungi orang yang kamu percaya melalui telepon atau pesan.','If helpful, contact someone you trust by phone or message.','必要なら、信頼できる人に電話やメッセージで連絡しましょう。'),t('Ceritakan apa yang sedang kamu rasakan kepada orang yang kamu percaya.','Tell someone you trust how you are feeling.','信頼できる人に今の気持ちを話しましょう。')],
 ['Move',t('Ubah situasi','Change your surroundings','状況を変える'),'move',t('Jauhkan pemicu, pindah tempat, berjalan sebentar, atau lakukan aktivitas alternatif yang aman.','Move away from the trigger, change location, take a short walk, or choose a safe alternative activity.','きっかけから離れ、場所を変えたり、少し歩いたり、安全な別の行動を選びましょう。'),'']
];
const defenseIcons={
    wind:'M3 8h12a3 3 0 1 0-3-3M3 12h17a2 2 0 1 1-2 2M3 16h9a3 3 0 1 1-3 3',
    target:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M12 12h.01',
    chat:'M4 4h16v12H9l-5 4zM8 10h8',
    move:'M4 12h15m-6-6 6 6-6 6',
    shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6'
  };
function defenseIcon(k){
    return `<svg class="r353-defense-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${defenseIcons[k]||defenseIcons.shield}"/></svg>`;
  }
function shadowSfx(kind){
    try{
      SoundFX.playShadowFeedback(kind);
    }catch(_){}
  }
function openDefense(id){
    const tr=trackers().find(x=>x.id===id&&!x.archived);
    if(!tr)return;
    shadowDefense={id,step:0};
    renderDefense();
    shadowSfx('defense');
  }
function renderDefense(){
    if(!shadowDefense)return;
    const tr=trackers().find(x=>x.id===shadowDefense.id&&!x.archived);
    if(!tr){
      closeDialog();
      return;
    }
    const i=shadowDefense.step,ss=defenseSteps(),nav=(label,act,cls='')=>b(label,act,tr.id,cls);
    let inner='';
 if(i<4){
      const [name,sub,icon,desc,hint]=ss[i];
      inner=`<div class="r353-defense-progress" aria-label="${esc(t('Langkah','Step','ステップ'))} ${i+1} / 4">${ss.map((_,n)=>`<span class="${n<=i?'active':''}"></span>`).join('')}</div><small>${esc(t('Langkah','Step','ステップ'))} ${i+1} / 4</small>${defenseIcon(icon)}<h3>${esc(name)}</h3><strong>${esc(sub)}</strong><p>${esc(desc)}</p>${hint?`<p class="v96-muted">${esc(hint)}</p>`:''}${i===1?`<p class="r353-purpose">${esc(t('Alasanmu','Your purpose','あなたの目的'))}: ${esc(tr.motivation||t('Tambahkan motivasi jangka panjang di pengaturan target.','Add your long-term motivation in Goal Settings.','目標設定で長期的な動機を追加してください。'))}</p>${!String(tr.motivation||'').trim()?b(t('Isi motivasi','Set motivation','動機を入力'),'edit-shadow',tr.id,'selected'):''}`:''}<div class="r353-defense-nav">${i>0?nav(t('Kembali','Back','戻る'),'defense-back'):''}${nav(i===2?t('Lanjut / lewati','Continue / skip','次へ / スキップ'):i===3?t('Selesai','Finish','完了'):t('Lanjut','Continue','次へ'),'defense-next','selected')}</div>`;
    }
 else if(i===4){
      inner=`${defenseIcon('shield')}<h3>${esc(t('Bagaimana keadaanmu sekarang?','How are you feeling now?','今の気持ちはどうですか？'))}</h3><p>${esc(t('Jawab sesuai yang kamu rasakan.','Choose what feels accurate.','今の状態に合うものを選びましょう。'))}</p>${nav(t('Dorongan berkurang','Urge has eased','衝動が弱まった'),'defense-done','selected')}${nav(t('Masih terasa kuat — ulangi','Still strong — repeat','まだ強い — もう一度'),'defense-repeat')}<p class="v96-muted">${esc(t('Jika dorongan terasa sulit dikendalikan, pertimbangkan bantuan dari orang tepercaya atau profesional.','If urges feel hard to manage, consider support from a trusted person or professional.','衝動のコントロールが難しい場合は、信頼できる人や専門家に相談しましょう。'))}</p>`;
    }
 else{
      inner=`${defenseIcon('shield')}<h3>${esc(t('Shadow Defense selesai','Shadow Defense complete','Shadow Defense 完了'))}</h3><p>${esc(t('Hargai usaha yang sudah kamu lakukan. Pilih langkah kecil yang mendukung tujuanmu.','Recognize your effort. Choose one small step that supports your purpose.','自分の努力を認め、目的につながる小さな行動を選びましょう。'))}</p>${nav(t('Kembali ke Conquest','Return to Conquest','Conquestに戻る'),'close','selected')}`;
    }
 modal('SOS — Shadow Defense',`<section class="r353-defense" translate="no">${inner}</section>`);
    $('v96-dialog-body').scrollTop=0;
    $('v96-dialog').scrollTop=0;
  }
function defenseAction(a,id){
    if(!shadowDefense||shadowDefense.id!==id||!trackers().some(x=>x.id===id&&!x.archived))return;
    const i=shadowDefense.step;
    if(a==='defense-next'&&i<4)shadowDefense.step++;else if(a==='defense-back'&&i>0&&i<4)shadowDefense.step--;else if(a==='defense-repeat'&&i===4)shadowDefense.step=0;else if(a==='defense-done'&&i===4){
      shadowDefense.step=5;
      shadowSfx('complete');
    }else return;
    renderDefense();
  }

function openRelapse(id){
    const tr=trackers().find(x=>x.id===id&&!x.archived);
    if(!tr)return;
    modal(t('Catat relapse','Record relapse','再発を記録'),`<form id="v96-relapse-form" data-id="${esc(id)}"><p>${esc(t('Waktu dicatat otomatis saat disimpan. Hitungan dimulai ulang; rekor dan lencana tetap tersimpan.','The time is recorded automatically when saved. The timer restarts; personal best and badges remain.','保存時に日時を記録し、計測を再開します。自己記録とバッジは保持されます。'))}</p>${relapseFields().map(f=>`<fieldset class="v96-relapse-field"><legend>${esc(f.label)}</legend><div class="v96-chip-grid">${f.opts.map(o=>`<label class="v96-chip"><input type="${f.multi?'checkbox':'radio'}" name="${f.key}" value="${o[0]}"><span>${esc(o[1]+' '+o[2])}</span></label>`).join('')}</div></fieldset>`).join('')}${tr.kind==='smoking'?`<label>${esc(t('Jumlah batang (opsional)','Cigarettes smoked (optional)','吸った本数（任意）'))}<input class="v96-input" type="number" name="smoked" min="1" max="200"></label>`:''}<label>${esc(t('Refleksi & langkah berikutnya (opsional)','Reflection & Next Step (optional)','振り返りと次の行動（任意）'))}<small>${esc(t('Apa yang kamu pelajari? Apa satu tindakan kecil yang akan kamu lakukan lain kali?','What did you learn? What is one small action you can take next time?','何を学びましたか？次回できる小さな行動は？'))}</small><textarea name="reflection" class="v96-input" maxlength="500" rows="3" placeholder="${esc(t('Contoh: Saat pemicu muncul, aku akan menjauh sebentar dan berjalan 5 menit.','Example: When a trigger appears, I will step away and walk for 5 minutes.','例：きっかけに気づいたら、その場を離れて5分歩く。'))}"></textarea></label><button class="v96-btn selected" type="submit">${esc(t('Simpan & mulai ulang','Save & restart','保存して再開'))}</button></form>`);
    const f=$('v96-relapse-form');
    f.addEventListener('change',e=>{
      if(e.target.matches('input[type=checkbox],input[type=radio]'))sound();
      const d=new FormData(f);
      f.querySelector('button[type=submit]').disabled=false;
    });
  }
function submitRelapse(f){
    const tr=trackers().find(x=>x.id===f.dataset.id&&!x.archived);
    if(!tr)return;
    const data=new FormData(f),now=Date.now();
    let at=now,note=String(data.get('reflection')||'').trim();
    const reflection={};
    for(const field of relapseFields()){
      const values=[...new Set(data.getAll(field.key))];
      if((!field.multi&&values.length>1)||values.some(v=>!field.opts.some(o=>o[0]===v))){
        failure('v96-dialog-status');
        return;
      }
      if(values.length)reflection[field.key]=values;
    }
    if(at<Number(tr.startedAt)||note.length>500){
      failure('v96-dialog-status');
      return;
    }
    const previous=elapsed(tr,at);
    if(shadowAction(tr.id,'reset',null,{
      at,
      trigger:'',
      note,
      reflection,
      smoked:tr.kind==='smoking'&&data.get('smoked')?Math.max(1,Math.min(200,Number(data.get('smoked'))||1)):null
    })){
      closeDialog();
      showRelapseRecorded(previous,!!note);
    }else failure('v96-dialog-status');
  }
function showRelapseRecorded(previous,hasNote){
 const title=t('Relapse tercatat','Relapse Recorded','再発を記録しました');
 modal(title,`<div class="v96-relapse-result"><div class="v96-rise-icon" aria-hidden="true"><svg width="56" height="56" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M24 3 42 10V24C42 34 32 42 24 45 16 42 6 34 6 24V10Z"/><path d="m14 25 10-10 10 10M14 34l10-10 10 10"/></svg></div><strong>${esc(t('Kemunduran tidak menghapus kemajuanmu.','A setback does not erase your progress.','つまずいてもこれまでの進歩は消えません。'))}</strong><div class="v96-row"><span>${esc(t('Durasi sebelumnya','Previous streak','以前の記録'))}</span><b>${esc(duration(previous))}</b></div><div class="v96-row"><span>${esc(t('Durasi sekarang','Current streak','現在の記録'))}</span><b>${esc(t('0 hari','0 days','0日'))}</b></div><p>${esc(t('Rekor terbaik, target dan milestone tetap tersimpan.','Personal best, goal and milestones preserved.','自己記録・目標・実績は保持されます。'))}</p><p>${esc(hasNote?t('Refleksi tersimpan.','Reflection saved.','振り返りを保存しました。'):t('Catatan relapse tersimpan.','Relapse details saved.','再発の詳細を保存しました。'))}</p>${b(t('Bangkit kembali','Rise Again','再び立ち上がる'),'shadow-rise','','selected')}</div>`);
 shadowSfx('relapse');
}
function askShadow(id,kind){
    const tr=trackers().find(x=>x.id===id);
    if(!tr)return;
    const messages={
      reset:t('Mulai ulang hitungan? Rekor dan lencana tetap tersimpan.','Restart count? Record and badges remain.','日数を再開始しますか？記録とバッジは保持されます。'),
      archive:t('Arsipkan target? Hitungan berhenti.','Archive target? Count stops.','目標をアーカイブしますか？日数は停止します。'),
      clear:t('Hapus semua catatan kemunduran dan check-in? Hitungan, rekor, dan lencana tetap ada.','Delete setbacks and check-ins? Count, record and badges stay.','中断と確認履歴を削除しますか？日数・記録・バッジは保持されます。'),
      delete:t('Hapus seluruh target ini, termasuk riwayat, rekor dan lencana? Tidak dapat dibatalkan.','Delete this target including history, record and badges? This cannot be undone.','この目標・履歴・記録・バッジを完全削除しますか？元に戻せません。')
    };
    modal(t('Konfirmasi','Confirm','確認'),`<p>${esc(messages[kind])}</p>${b(t('Ya, lanjutkan','Yes, continue','続行'),kind==='delete'?'confirm-delete-shadow':'confirm-shadow',id+'|'+kind,'selected')}`);
  }
function quietFilters(day,slot){
    const play=SoundFX.playClick;
    SoundFX.playClick=()=>{};
    try{
      setQuestFilter('ALL');
      setTimeSlotFilter(slots.includes(slot)?slot:'ALL');
      setQuestStatusFilter('ALL');
      setQuestDayFilter(day);
      clearQuestSearch();
    }finally{
      SoundFX.playClick=play;
    }
  }
function widgetPayload(){
    const d=today();
    const ready=gameState.lastRealDate===d;
    const qs=ready?gameState.quests.filter(q=>q.category==='Daily Quest'&&isQuestActiveOnDate(q,d)):[];
    const lists={};
    for(const s of slots){
      const list=qs.filter(q=>s==='ALL'||inferQuestTimeSlot(q)===s);
      lists[s]={
        label:slotName(s),
        total:list.length,
        done:list.filter(q=>V8Core.credit(q)===1).length,
        rows:[...list].sort((a,b)=>Number(V8Core.credit(a)===1)-Number(V8Core.credit(b)===1)).map(q=>({
          title:String(window.RPGStability?.questTitle(q)||q.title||'').slice(0,120),
          status:V8Core.credit(q)===1?1:V8Core.credit(q)===.4||Number(q.currentCount)>0?2:0
        }))
      };
    }
    return {date:ready?d:'',lang:v6UiLang(),lists};
  }
function syncWidget(){
    try{
      const bridge=window.AndroidBridge;
      if(!bridge?.updateQuestWidgetV96)return;
      const p=JSON.stringify(widgetPayload());
      if(p!==widgetSignature&&bridge.updateQuestWidgetV96(p)===true)widgetSignature=p;
    }catch(e){
      console.warn('Quest widget',e);
    }
  }
function openWidget(slot='ALL'){
    try{
      switchTab('quests',true);
      quietFilters('TODAY',slot);
    }catch(e){
      console.warn(e);
    }
  }
function refresh(){
    for(const [id,fn,label] of [['v96-habit',renderHabit,t('Habit Analytics','Habit Analytics','習慣分析')],['v96-shadow',renderShadow,'Shadow Conquest']]){
      const e=$(id);
      if(!e)continue;
      const s=id==='v96-shadow'?$('v96-shadow-title'):e.querySelector('summary');
      if(s&&s.textContent!==label)s.textContent=label;
      if(id==='v96-shadow'){
        const add=$('v96-shadow-add');
        if(add){
          add.hidden=!!shadowSelected;
          add.setAttribute('aria-label',t('Target baru','New target','目標追加'));
          add.title=add.getAttribute('aria-label');
        }
      }
      if(id==='v96-shadow'?e.getClientRects().length:e.open)fn();
    }
    note('v96-dialog-close',t('Tutup','Close','閉じる'));
    syncWidget();
  }
document.addEventListener('click',e=>{
    if(e.target.closest('.v96-section>summary')&&!e.target.closest('[data-v96]'))sound();
  });
document.addEventListener('toggle',e=>{
    if(e.target.open){
      if(e.target.id==='v96-habit')renderHabit();
    }
  },true);
document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-v96]');
    if(!btn||btn.disabled)return;
    const a=btn.dataset.v96,id=btn.dataset.id||'';
    if(!['claim-shadow','shadow-sos','shadow-rise','defense-done'].includes(a))sound();
    switch(a){
      case 'shadow-route':
        {
          shadowRoute=id;
          shadowSelected=null;
          const rows=trackers().filter(x=>!x.archived&&kindOf(x)===id);
          if(id!=='custom'&&id!=='hall'&&rows.length===1)shadowSelected=rows[0].id;
          renderShadow();
          detoxRequest();
          break;
        }
      case 'view-shadow':
        shadowSelected=id;
        renderShadow();
        detoxRequest();
        break;
      case 'detox-log':
        openDetoxLog(id);
        break;
      case 'detox-refresh':
        {
          try{
            if(!JSON.parse(window.DisciplineNative.state()).usage){
              window.HunterDiscipline?.syncConfig(true);
              window.DisciplineNative.permission('usage');
            }else{
              detoxLast=0;
              detoxRequest();
            }
          }catch(_){}
          break;
        }
      case 'shadow-sos':
        openDefense(id);
        break;
      case 'shadow-rise':
        closeDialog();
        shadowSfx('rise');
        break;
      case 'defense-next':
      case 'defense-back':
      case 'defense-repeat':
      case 'defense-done':
        defenseAction(a,id);
        break;
      case 'month':
        shiftMonth(Number(id));
        renderHabit();
        break;
      case 'grid':
        gridMode=id==='single'?'single':'all';
        renderHabit();
        break;
      case 'close':
        closeDialog();
        break;
      case 'new-shadow':
        e.preventDefault();
        openShadow(null,id);
        break;
      case 'habit-example':
        {
          const f=$('v96-shadow-form');
          if(f)f.elements.title.value=id;
          break;
        }
      case 'edit-shadow':
        openShadow(id);
        break;
      case 'reset-shadow':
        openRelapse(id);
        break;
      case 'archive-shadow':
        askShadow(id,'archive');
        break;
      case 'check-shadow':
        openCheckin(id);
        break;
      case 'clear-shadow':
        askShadow(id,'clear');
        break;
      case 'delete-shadow':
        askShadow(id,'delete');
        break;
      case 'confirm-delete-shadow':
        {
          const [x]=id.split('|');
          modal(t('Konfirmasi terakhir','Final confirmation','最終確認'),`<p>${esc(t('Yakin hapus permanen? Data target tidak dapat dikembalikan.','Permanently delete? This target cannot be restored.','完全削除しますか？復元できません。'))}</p>${b(t('Hapus permanen','Delete permanently','完全削除'),'confirm-shadow',x+'|delete','v961-danger')}`);
          break;
        }
      case 'confirm-shadow':
        {
          const [x,k]=id.split('|');
          if(shadowAction(x,k))closeDialog();else failure('v96-dialog-status');
          break;
        }
      case 'claim-shadow':
        {
          const [x,n]=id.split('|');
          if(shadowAction(x,'claim',Number(n))&&btn.closest('#v96-dialog')){
            closeDialog();
            const next=[...document.querySelectorAll('[data-r340-shadow-id]')].find(a=>a.dataset.r340ShadowId===x);
            next?.r340Open?.();
          }
          break;
        }
    }
  });
document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='v96-habit-select'){
      sound();
      habit=el.value;
      renderHabit();
    }
  });
document.addEventListener('submit',e=>{
    if(e.target.id==='r361-detox-log'){
      e.preventDefault();
      saveDetoxLog(e.target);
    }
    if(e.target.id==='v96-shadow-form'){
      e.preventDefault();
      submitShadow(e.target);
    }
    if(e.target.id==='v96-relapse-form'){
      e.preventDefault();
      submitRelapse(e.target);
    }
    if(e.target.id==='v961-check-form'){
      e.preventDefault();
      submitCheckin(e.target);
    }
  });
window.V96={
    refresh,
    enterShadow(){
      refresh();
      detoxLast=0;
      detoxRequest();
    },
    resumeDetox(){
      detoxLast=0;
      detoxRequest();
    },
    receiveDetox,
    shadowBack(){
      if(shadowSelected){
        shadowSelected=null;
        if(shadowRoute!=='custom'&&shadowRoute!=='hall')shadowRoute=null;
        renderShadow();
        return true;
      }
      if(shadowRoute){
        shadowRoute=null;
        renderShadow();
        return true;
      }
      return false;
    },
    priorityLabel:q=>quads().find(a=>a[0]===plan(q).priority)?.[2]||'',
    priorityOptions:quads,
    syncWidget,
    fromJournal,
    openWidget,
    cell,
    habitsFor,
    widgetPayload,
    elapsed,
    shadowAction
  };
$('v96-dialog')?.addEventListener('close',()=>{
    if(!$('v96-dialog')?.open)shadowDefense=null;
  });
  window.addEventListener('system-language-changed',()=>{
    refresh();
    if(shadowDefense&&$('v96-dialog')?.open)renderDefense();
  });
  document.addEventListener('DOMContentLoaded',refresh);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){
      refresh();
      detoxLast=0;
      detoxRequest();
    }else clearTimeout(shadowRefreshTimer);
  });
  refresh();
  if(window.__v96OpenQuest)openWidget(window.__v96QuestSlot);
})();
