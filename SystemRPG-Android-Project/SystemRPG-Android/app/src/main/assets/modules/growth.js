/* SYSTEM RPG — Growth Experience. Presentation, record of genuine level events.
   No changes to XP, passive effects, currency, Quest, rank thresholds or Raid. */
(function(){
'use strict';
const STATS=['STR','INT','WIS','CHR'];
const COLORS={STR:'#fb7185',INT:'#22d3ee',WIS:'#c084fc',CHR:'#fbbf24'};
const MILESTONES=[10,20,30,50];
const T={
 id:{section:'Perkembangan Hunter',next:'Target Berikutnya',level:'Hunter Level',remaining:'XP lagi',streak:'Milestone Streak',days:'hari',attribute:'Perkembangan Atribut',gallery:'Galeri Pencapaian',earned:'Terbuka',locked:'Belum terbuka',rank:'Rank',new:'Pencapaian baru',continue:'Lanjutkan',statUp:'ATRIBUT MENINGKAT',growth:'Riwayat Perkembangan',none:'Belum ada kenaikan level tercatat sejak update ini.',hp:'Max HP',xp:'EXP Berikutnya',passive:'Efek pasif sekarang',from:'Dari',to:'menjadi',rankAwaken:'RANK AWAKENING',perfect:'Pencapaian tersimpan sebagai progres, bukan hadiah tambahan.',lvAch:'Hunter Lv.',statAch:'Lv. Atribut',close:'Tutup'},
 en:{section:'Hunter Growth',next:'Next Milestone',level:'Hunter Level',remaining:'XP remaining',streak:'Streak Milestone',days:'days',attribute:'Attribute Growth',gallery:'Achievement Gallery',earned:'Unlocked',locked:'Locked',rank:'Rank',new:'New achievement',continue:'Continue',statUp:'ATTRIBUTE LEVEL UP',growth:'Growth History',none:'No level-up events recorded since this update.',hp:'Max HP',xp:'Next EXP Target',passive:'Current passive effect',from:'From',to:'to',rankAwaken:'RANK AWAKENING',perfect:'Achievement saved as progress, not an extra reward.',lvAch:'Hunter Lv.',statAch:'Attribute Lv.',close:'Close'},
 ja:{section:'ハンターの成長',next:'次の目標',level:'ハンターレベル',remaining:'残りXP',streak:'連続記録の節目',days:'日',attribute:'能力の成長',gallery:'実績ギャラリー',earned:'解除済み',locked:'未解除',rank:'ランク',new:'新たな実績',continue:'続ける',statUp:'能力レベルアップ',growth:'成長の記録',none:'この更新以降のレベルアップ記録はありません。',hp:'最大HP',xp:'次の必要EXP',passive:'現在のパッシブ効果',from:'前',to:'後',rankAwaken:'ランク覚醒',perfect:'実績は記録のみで、追加報酬はありません。',lvAch:'ハンターLv.',statAch:'能力Lv.',close:'閉じる'}
};
function lang(){try {const l=(typeof v6UiLang==='function'?v6UiLang(): (window.gameState?.language||document.documentElement.lang||'id'));return T[l]?l:'id';}catch(_){return 'id';}}
function t(k){return T[lang()][k]||T.id[k]||k;}
function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function player(){return typeof gameState!=='undefined'&&gameState&&gameState.player?gameState.player:null;}
function history(){if(typeof gameState==='undefined'||!gameState)return null;if(!gameState.history||typeof gameState.history!=='object')gameState.history={};if(!Array.isArray(gameState.history.growthEvents))gameState.history.growthEvents=[];return gameState.history.growthEvents;}
function rank(p){try{return getPlayerRank(p.level,p.stats).rankCode||getPlayerRank(p.level,p.stats).title||'E';}catch(_){return 'E';}}
function snapshot(p){if(!p)return null;return {level:Number(p.level)||1,xp:Number(p.xp)||0,maxHp:Number(p.maxHp)||100,stats:Object.fromEntries(STATS.map(k=>[k,Number(p.stats?.[k])||1])),rank:rank(p)};}
function at(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
let latest=null;
function capture(a,b){
 if(!a||!b)return null;
 const log=history();if(!log)return null;
 const changes=[];
 if(b.level>a.level)changes.push({type:'hunter',from:a.level,to:b.level,id:'hunter:'+b.level});
 for(const k of STATS)if(b.stats[k]>a.stats[k])changes.push({type:'stat',stat:k,from:a.stats[k],to:b.stats[k],id:'stat:'+k+':'+b.stats[k]});
 if(a.rank!==b.rank)changes.push({type:'rank',from:a.rank,to:b.rank,id:'rank:'+b.rank});
 const all=V84History.records(gameState,'growthEvents');
 const fresh=changes.filter(c=>!all.some(r=>r&&r.id===c.id));
 if(!fresh.length)return null;
 const date=at(),timestamp=new Date().toISOString();
 fresh.forEach(c=>log.push({...c,date,timestamp}));
 // V8.4: no expiry. Completed months move to the permanent archive on save.
 latest={before:a,after:b,changes:fresh};
 return latest;
}
function safeToShow(){
 if(typeof gameState==='undefined'||gameState?.pendingDailyReport)return false;
 const sp=document.getElementById('system-splash-screen');
 if(sp&&!sp.classList.contains('hidden')&&sp.style.display!=='none')return false;
 const msg=document.getElementById('modal-system-msg');
 if(msg&&!msg.classList.contains('hidden'))return false;
 return !document.body.classList.contains('sysrpg-tutorial-active');
}
function statText(k,l){
 try{
  const p=typeof getAttributePassives==='function'?getAttributePassives():null;
  if(p)return k==='STR'?`+${p.bonusMaxHp} Max HP`:
   k==='INT'?`+${(p.intXpBonus*100).toFixed(1)}% XP`:
   k==='WIS'?`−${(p.wisDmgReduce*100).toFixed(1)}% HP penalty`:
   `${Math.round(p.chrShopDiscount*100)}% Shop discount`;
 }catch(_){}
 return `Lv.${l}`;
}
function summary(evt){const b=evt.before,a=evt.after,changes=evt.changes;
 const parts=[];
 if(a.level>b.level){parts.push(`<div class="v7-growth-row">${esc(t('level'))}: <strong>${b.level} → ${a.level}</strong><small>${esc(t('xp'))}: ${typeof getRequiredXP==='function'?getRequiredXP(a.level):'—'} XP</small></div>`);}
 if(a.maxHp!==b.maxHp)parts.push(`<div class="v7-growth-row">❤️ ${esc(t('hp'))}: <strong>${b.maxHp} → ${a.maxHp}</strong></div>`);
 for(const c of changes.filter(c=>c.type==='stat'))parts.push(`<div class="v7-growth-row" style="border-color:${COLORS[c.stat]}"><strong>${c.stat} Lv.${c.from} → Lv.${c.to}</strong><small>${esc(t('passive'))}: ${esc(statText(c.stat,c.to))}</small></div>`);
 for(const c of changes.filter(c=>c.type==='rank'))parts.push(`<div class="v7-growth-row">🏆 ${esc(t('rankAwaken'))}: <strong>${esc(c.from)} → ${esc(c.to)}</strong></div>`);
 return parts.join('');
}
function decorateLevelModal(evt=latest){
 const el=document.getElementById('v7-growth-level-summary');
 if(!el)return;
 if(!evt){el.textContent='';return;}
 const isRank=evt.changes.some(c=>c.type==='rank');
 el.innerHTML=(isRank?'<div class="v7-growth-rank-sword" aria-hidden="true">⚔️ ✦</div>':'')+summary(evt);
 const card=document.querySelector('#modal-levelup .system-card');
 if(card){card.classList.toggle('v7-growth-rank-awakening',isRank);card.style.borderColor=isRank?'#fbbf24':'var(--cyan-400)';}
}
function toast(evt){
 if(!safeToShow())return;
 const old=document.getElementById('v7-growth-toast');if(old)old.remove();
 const el=document.createElement('section');el.id='v7-growth-toast';el.className='v7-growth-toast';el.setAttribute('role','status');
 el.innerHTML=`<strong>✨ ${esc(t('statUp'))}</strong>${summary(evt)}<button type="button">${esc(t('close'))}</button>`;
 document.body.appendChild(el);el.querySelector('button').onclick=()=>el.remove();
 window.R3Evolution?.decoratePromotion(el,evt);
}
function onReward(evt,options={}){if(options.silent)return; latest=evt;if(!evt.changes.some(c=>c.type==='hunter'||c.type==='rank')){setTimeout(()=>toast(evt),550);} }
let open=false;
function toggle(){open=!open;const d=document.getElementById('v7-growth-details'),b=document.getElementById('v7-growth-toggle');if(d)d.hidden=!open;if(b)b.setAttribute('aria-expanded',String(open));render();}
let galleryOpen=false;
function achievementCards(p){
 const r=String(rank(p)).replace(/-RANK$/,''),log=V84History.records(gameState,'growthEvents');
 const has=(id)=>log.some(c=>c.id===id);
 const raidArchive=(typeof gameState!=='undefined'&&gameState.v7Raid&&gameState.v7Raid.archive)||{};
 const defeated=Object.values(raidArchive).filter(r=>r&&r.won===true);
 const active=gameState.v7Raid?.active;if(active&&active.maxDamage>0&&active.damage+1e-6>=active.normalTarget&&!raidArchive[active.week])defeated.push(active);
 const arr=[
 {name:'Hunter Lv.10',ok:p.level>=10},{name:'Hunter Lv.20',ok:p.level>=20},
 {name:'Rank D',ok:r!=='E'},{name:'Rank C',ok:['C','B','A','S','NATIONAL'].includes(r)},
 ...STATS.map(k=>({name:k+' Lv.10',ok:p.stats[k]>=10})),
 {name:'🔥 Streak 7',ok:Number(p.streak)>=7||(Number(p.longestStreak)||0)>=7},
 {name:'🔥 Streak 30',ok:Number(p.streak)>=30||(Number(p.longestStreak)||0)>=30},
 {name:'🐉 First Boss Clear',ok:defeated.length>=1},
 {name:'🐉 5 Weekly Victories',ok:defeated.length>=5}
 ];
 return `<details class="v7-growth-row rpg-balance-gallery" ${galleryOpen?'open':''} ontoggle="V7Growth.galleryOpen(this.open)"><summary>🏅 ${esc(t('gallery'))} · ${arr.filter(x=>x.ok).length}/${arr.length}</summary><small>${esc(t('perfect'))}</small><div class="v7-growth-grid">${arr.map(x=>`<div class="v7-growth-badge" data-locked="${!x.ok}"><strong>${esc(x.ok?'🏆':'🔒')} ${esc(x.name)}</strong>${esc(x.ok?t('earned'):t('locked'))}</div>`).join('')}</div></details>`;
}
// V9.4 milestone reward ledger is saved with the player, never re-awarded after streak reset.
const STREAK_REWARDS=Object.freeze([
 {d:7,n:'First Flame',shield:1}, {d:14,n:'Rising Hunter',gold:250},
 {d:30,n:'Unbroken Will',items:[['frames','v94_streak_frame30']]},
 {d:60,n:'Beyond Limits',crystals:15},
 {d:100,n:'Relentless Hunter',items:[['auras','v94_streak_aura100']]},
 {d:180,n:'Eternal Flame',items:[['weapons','v94_streak_weapon180']]},
 {d:365,n:'Legendary Hunter',items:[['frames','v94_streak_frame365'],['auras','v94_streak_aura365'],['fingerprints','v94_streak_fp365']]}
]);
let streakRewardOpen=false,streakClaimBusy=false;
function recordStreak(p){return Math.max(0,Number(p?.streak)||0,Number(p?.longestStreak)||0);}
function claimedStreak(p,d){return !!(p?.v94StreakClaims&&Object.prototype.hasOwnProperty.call(p.v94StreakClaims,String(d)));}
function rewardLabel(r){return r.shield?'❄ 1 Streak Freeze':r.gold?`🪙 ${r.gold} Gold`:r.crystals?`💠 ${r.crystals} Raid Crystal`:r.d===365?v6Text('3 kosmetik eksklusif','3 exclusive cosmetics','限定コスメ3種'):v6Text('Kosmetik eksklusif','Exclusive cosmetic','限定コスメ');}
function renderStreakRewards(p){const best=recordStreak(p);return `<details class="v94-milestones" ${streakRewardOpen?'open':''} ontoggle="V7Growth.streakOpen(this.open)"><summary>🎁 ${esc(v6Text('Hadiah milestone streak','Streak milestone rewards','連続記録の報酬'))} · ${STREAK_REWARDS.filter(r=>claimedStreak(p,r.d)).length}/7</summary><small>${esc(v6Text('Satu kali per milestone. Freeze tetap dihitung.','Once per milestone. Freeze counts.','各節目につき1回。フリーズも有効。'))}</small>${STREAK_REWARDS.map(r=>{const claimed=claimedStreak(p,r.d),eligible=best>=r.d,full=r.shield&&Number(p.shields||0)>=2;return `<div class="v94-milestone-row"><div><b>${r.d} ${esc(t('days'))} · ${esc(r.n)}</b><small>${esc(rewardLabel(r))}</small></div>${claimed?`<small>✓ ${esc(v6Text('Diklaim','Claimed','受取済'))}</small>`:eligible?`<button type="button" onclick="V7Growth.claimStreak(${r.d})" ${full?'disabled':''}>${esc(full?v6Text('Stok penuh','Inventory full','所持上限'):v6Text('Klaim','Claim','受取'))}</button>`:`<small>🔒 ${esc(t('locked'))}</small>`}</div>`;}).join('')}</details>`;}
function claimStreak(d){const p=player(),r=STREAK_REWARDS.find(x=>x.d===d);if(streakClaimBusy||!p||!r||recordStreak(p)<d||claimedStreak(p,d)||r.shield&&Number(p.shields||0)>=2)return false;
 const raid=window.V7Raid?.state();if((r.items||r.crystals)&&!raid)return false;
 const previous={gold:p.gold,shields:p.shields,claims:p.v94StreakClaims,crystals:raid?.raidCrystals,owned:raid?JSON.parse(JSON.stringify(raid.cosmetics.owned)):null};streakClaimBusy=true;let ok=false;
 try{p.v94StreakClaims={...(p.v94StreakClaims||{}),[d]:at()};if(r.gold)p.gold=(Number(p.gold)||0)+r.gold;if(r.shield)p.shields=(Number(p.shields)||0)+r.shield;if(r.crystals)raid.raidCrystals+=r.crystals;for(const [kind,id] of r.items||[]){if(!raid.cosmetics.owned[kind].includes(id))raid.cosmetics.owned[kind].push(id);}ok=saveState()===true;}catch(e){console.warn('Streak reward save',e);}finally{if(!ok){p.gold=previous.gold;p.shields=previous.shields;p.v94StreakClaims=previous.claims;if(raid){raid.raidCrystals=previous.crystals;raid.cosmetics.owned=previous.owned;}}streakClaimBusy=false;}
 if(!ok){spawnFloatingReward(v6Text('Gagal menyimpan hadiah','Reward save failed','報酬の保存に失敗'));return false;}
 try{renderAll();SoundFX.playLevelUp();spawnFloatingReward('🎁 '+rewardLabel(r));}catch(e){console.warn(e);}return true;
}
// Read-only analytics: no reward changes and no inferred statistics for missing dates.
function developmentData(s,today){
 const month=today.slice(0,7),evals=s.history?.evaluations||{},rows=[];
 for(const [date,e] of Object.entries(evals)){
  if(date>today||e?.estimated||!Number.isInteger(e?.totalDaily)||e.totalDaily<=0||!Number.isInteger(e.doneCount)||e.doneCount<0||e.doneCount>e.totalDaily)continue;
  const weighted=Number.isFinite(e.weightedDone)&&e.weightedDone>=e.doneCount&&e.weightedDone<=e.totalDaily?e.weightedDone:e.doneCount;
  rows.push({date,total:e.totalDaily,done:weighted,full:e.doneCount});
 }
 if(!evals[today]&&s.lastRealDate===today){const q=s.dailyScheduleSnapshots?.[today];if(Array.isArray(q?.questIds)&&Array.isArray(q?.completedIds)){
  const ids=new Set(q.questIds.map(String)),full=new Set(q.completedIds.map(String).filter(id=>ids.has(id))),part=new Set((Array.isArray(q.partialIds)?q.partialIds:[]).map(String).filter(id=>ids.has(id)&&!full.has(id)));
  if(ids.size)rows.push({date:today,total:ids.size,done:full.size+.4*part.size,full:full.size});
 }}
 const sum=rs=>{const total=rs.reduce((n,r)=>n+r.total,0),done=rs.reduce((n,r)=>n+r.done,0);return {days:rs.length,total,full:rs.reduce((n,r)=>n+r.full,0),pct:total?Math.round(done/total*100):null};};
 const monthly=sum(rows.filter(r=>r.date.startsWith(month)));
 const end=new Date(today+'T12:00:00'),monday=new Date(end);monday.setDate(end.getDate()-(end.getDay()+6)%7);
 const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const weeks=[];for(let w=3;w>=0;w--){const start=new Date(monday);start.setDate(start.getDate()-7*w);const finish=new Date(start);finish.setDate(start.getDate()+6);weeks.push({start:key(start),end:key(finish),...sum(rows.filter(r=>r.date>=key(start)&&r.date<=key(finish)))});}
 const logs=V84History.records(s,'logs',month).filter(l=>l.dateStr<=today&&l.type==='Dungeon Clear');let minutes=0,knownFocus=0;for(const l of logs){const m=Number.isFinite(l.focusMinutes)?l.focusMinutes:Number(/^Deep Focus Dungeon \((\d+) Menit\)$/.exec(l.title||'')?.[1]);if(Number.isFinite(m)&&m>0){minutes+=m;knownFocus++;}}
 return {monthly,weeks,minutes,knownFocus,focusLogs:logs.length};
}
function developmentDashboard(p){
 const root=document.getElementById('rpg98-growth-dashboard');if(!root||!open)return;
 const tr=v6Text,d=developmentData(gameState,at()),m=d.monthly;
 const metric=(label,value,detail='')=>`<div class="rpg98-growth-metric"><small>${esc(label)}</small><b>${esc(value)}</b>${detail?`<small>${esc(detail)}</small>`:''}</div>`;
 const weekRows=d.weeks.map(w=>`<div class="rpg98-week"><small>${esc(w.start.slice(5))}</small><div class="rpg98-week-track" role="img" aria-label="${esc(w.pct===null?tr('Tidak ada data','No data','データなし'):w.pct+'%')}"><i style="width:${w.pct??0}%"></i></div><b>${w.pct===null?'—':w.pct+'%'}</b></div>`).join('');
 const attr=STATS.map(k=>{const level=Math.max(0,Math.min(100,Number(p.stats?.[k])||0));return `<div class="rpg98-attribute"><div><b>${k}</b><small>Lv. ${level}/100</small></div><div class="rpg98-week-track"><i style="width:${level}%;background:${COLORS[k]}"></i></div></div>`;}).join('');
 const last=d.weeks[3],prev=d.weeks[2];let insight=tr('Belum cukup catatan untuk membaca tren. Mulailah dari satu Quest yang realistis, lalu evaluasi setelah beberapa hari.','Not enough recorded days for a trend. Start with one realistic Quest and review after a few days.','傾向を判断する記録が不足しています。実行できるクエストを一つ選び、数日後に見直しましょう。');
 if(last.days>=3&&prev.days>=3){const diff=last.pct-prev.pct;insight=diff>=5?tr('Persentase Quest tercatat minggu ini lebih tinggi. Pertahankan rutinitas yang membantu.','Recorded Quest completion is higher this week. Keep the routine that helped.','今週の記録上の達成率は上昇しています。役立った習慣を続けましょう。'):diff<=-5?tr('Persentase tercatat menurun. Coba kurangi hambatan satu Quest, bukan menambah banyak target.','Recorded completion is lower. Remove friction from one Quest rather than adding targets.','記録上の達成率が低下。目標を増やすより一つの障害を減らしましょう。'):tr('Persentase tercatat relatif stabil. Pilih satu langkah kecil untuk ditingkatkan.','Recorded completion is fairly stable. Choose one small improvement.','記録上の達成率は安定しています。一つだけ改善しましょう。');}
 const weak=V8Core.analysis(gameState,d.weeks[0].start,at()).quests.find(q=>q.total>=3&&q.pct<60);if(weak)insight+=' '+tr('Quest yang bisa ditinjau: ','Quest to review: ','見直せるクエスト：')+weak.title+' ('+weak.pct+'%). '+tr('Coba pindahkan waktunya atau sederhanakan langkah pertama.','Try rescheduling it or simplifying the first step.','時間を変更するか最初の手順を簡単にしましょう。');
 root.innerHTML=`<div class="rpg98-growth-card"><small>${esc(tr('HUNTER DEVELOPMENT · BULAN INI','HUNTER DEVELOPMENT · THIS MONTH','ハンター成長 · 今月'))}</small><h3>Lv. ${Number(p.level)||1} · ${esc(rank(p))}</h3><div class="rpg98-growth-grid">${metric(tr('Daily Quest selesai','Daily Quests completed','完了デイリークエスト'),m.days?m.full:'—',tr('Penuh, hari tercatat','Full, recorded days','完全達成・記録日'))}${metric(tr('Waktu fokus tercatat','Recorded focus time','記録済み集中時間'),d.knownFocus?`${Math.floor(d.minutes/60)}h ${d.minutes%60}m`:d.focusLogs?'—':'0m',tr('Dungeon selesai','Completed Dungeon','完了ダンジョン'))}${metric(tr('Konsistensi','Consistency','達成率'),m.pct===null?'—':m.pct+'%',m.days+' '+tr('hari tercatat','recorded days','記録日'))}${metric(tr('Streak terbaik','Best streak','最長連続記録'),recordStreak(p)+' '+t('days'))}</div><h4>${esc(tr('4 minggu kalender terakhir','Last 4 calendar weeks','直近4暦週'))}</h4>${weekRows}<small>${esc(tr('Minggu berjalan bisa belum lengkap. Hari tanpa catatan atau estimasi tidak dihitung; progres parsial lama dihitung 40%.','Current week may be incomplete. Missing or estimated days are excluded; legacy partial credit counts as 40%.','今週は途中の場合があります。記録なし・推定日は除外し、旧部分達成は40%で計算。'))}</small><h4>${esc(tr('Level atribut aktual','Actual attribute levels','実際の能力レベル'))}</h4>${attr}<div class="rpg98-insight"><b>${esc(tr('Hunter Insight','Hunter Insight','成長アドバイス'))}</b><p>${esc(insight)}</p></div></div>`;
}

function render(){
 const p=player();if(!p)return;
 developmentDashboard(p);
 // Attribute Evolution is visual only: no extra passive, bonus, or Level computation.
 const names={id:{STR:'Vanguard',INT:'Scholar',WIS:'Sage',CHR:'Envoy'},en:{STR:'Vanguard',INT:'Scholar',WIS:'Sage',CHR:'Envoy'},ja:{STR:'守護者',INT:'学者',WIS:'賢者',CHR:'使者'}};
 for(const k of STATS){
   const v=document.getElementById('stat-'+k+'-val');
   const card=v?.closest('.stat-box');if(!card)continue;
   const upgraded=Number(p.stats[k])>=10;
   card.classList.toggle('v7-growth-evolved',upgraded);
   card.style.setProperty('--v7-growth-stat-color',COLORS[k]);
   let flair=card.querySelector('.v7-growth-stat-title');
   if(upgraded){if(!flair){flair=document.createElement('small');flair.className='v7-growth-stat-title';v.parentElement.appendChild(flair);}flair.textContent='✦ '+names[lang()][k];}
   else if(flair)flair.remove();
 }
 const button=document.getElementById('v7-growth-toggle');if(button)button.firstChild.textContent=t('section')+' ';
 const m=document.getElementById('v7-growth-milestones'),a=document.getElementById('v7-growth-achievements');if(!m||!a)return;
 let needed=0;try{needed=getRequiredXP(p.level);}catch(_){needed=0;}
 const current=Math.max(0,Number(p.xp)||0),pct=needed?Math.min(100,Math.round(current/needed*100)):0;
 const next=[7,14,30,60,100,180,365].find(x=>x>(Number(p.streak)||0))||365;
 const milestones=[`<div class="v7-growth-row"><strong>🎯 ${esc(t('next'))}: ${esc(t('level'))} ${p.level+1}</strong><small>${esc(Math.max(0,needed-current))} ${esc(t('remaining'))}</small><div class="v7-growth-bar"><span style="width:${pct}%"></span></div></div>`,
 `<div class="v7-growth-row">🔥 ${esc(t('streak'))}: <strong>${p.streak||0}/${next} ${esc(t('days'))}</strong><div class="v7-growth-bar"><span style="width:${Math.min(100,Math.round((Number(p.streak)||0)/next*100))}%"></span></div></div>`];
 const k=STATS.filter(x=>Number(p.stats[x])<10).sort((x,y)=>Number(p.stats[y])-Number(p.stats[x]))[0];
 if(k)milestones.push(`<div class="v7-growth-row">✨ ${esc(t('attribute'))}: <strong>${k} Lv.${p.stats[k]}/10</strong></div>`);
 m.innerHTML=milestones.join('')+renderStreakRewards(p);a.innerHTML=achievementCards(p);
}
function appendChronicle(container,week){
 if(!container||!week)return;
 const log=V84History.records(gameState,'growthEvents');
 const first=new Date(week+'T00:00:00'),end=new Date(first);end.setDate(end.getDate()+7);
 const entries=log.filter(x=>x?.timestamp&&new Date(x.timestamp)>=first&&new Date(x.timestamp)<end);
 const old=container.querySelector('#v7-growth-chronicle');if(old)old.remove();
 const area=document.createElement('details');area.className='v7-growth-chronicle';area.id='v7-growth-chronicle';
 area.innerHTML=`<summary class="font-display">✨ ${esc(t('growth'))} <small>(${entries.length})</small></summary>${entries.length?'<ul>'+entries.map(e=>`<li>${esc(e.date)} · ${esc(e.type==='stat'?e.stat+' Lv.'+e.from+' → '+e.to:e.type==='rank'?'Rank '+e.from+' → '+e.to:'Hunter Lv.'+e.from+' → '+e.to)}</li>`).join('')+'</ul>':`<p>${esc(t('none'))}</p>`}`;
 container.appendChild(area);
}
window.V7Growth={developmentData,claimStreak,galleryOpen:v=>{galleryOpen=!!v;},streakOpen:v=>{streakRewardOpen=!!v;},snapshot,capture,onReward,render,toggle,decorateLevelModal,appendChronicle};
})();
