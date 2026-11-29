/* SYSTEM RPG — Daily Motivation; presentation only. No HP, Quest, streak or Raid writes. */
(function () {
'use strict';
const KEY='system_rpg_motivation_view_v1';
const milestones=[7,14,30,60,100,365];
const copy={
 id:{heading:'DAILY HUNTER BRIEFING',sub:'Hari baru, satu langkah lebih maju.',streak:'Streak saat ini',goal:'Milestone berikutnya',start:'Mulai petualangan',later:'Lewati',mission:'Misi hari ini',missionText:'Pilih satu Quest yang paling mudah untuk dimulai. Centang hanya setelah benar-benar selesai.',comeback:'Kemarin terasa berat? Tidak apa-apa untuk memulai lagi dari satu langkah kecil.',milestone:'MILESTONE STREAK!',milestoneSub:'Konsistensimu membuahkan pencapaian baru.',days:'hari',noMilestone:'Teruskan langkahmu, satu hari pada satu waktu.'},
 en:{heading:'DAILY HUNTER BRIEFING',sub:'A new day, one step forward.',streak:'Current streak',goal:'Next milestone',start:'Begin adventure',later:'Skip',mission:'Today\'s mission',missionText:'Choose one easy Quest to start. Mark it complete only when it is truly done.',comeback:'Yesterday was tough? You can begin again with one small step.',milestone:'STREAK MILESTONE!',milestoneSub:'Your consistency has earned a new achievement.',days:'days',noMilestone:'Keep moving, one day at a time.'},
 ja:{heading:'デイリーハンターブリーフィング',sub:'新しい一日、小さな一歩。',streak:'現在の連続記録',goal:'次の節目',start:'冒険を始める',later:'スキップ',mission:'今日のミッション',missionText:'始めやすいクエストを一つ選ぼう。実際に完了したときだけチェックしてね。',comeback:'昨日は大変だった？ 今日も小さな一歩から始めよう。',milestone:'連続記録の節目！',milestoneSub:'続けてきた努力が実りました。',days:'日',noMilestone:'今日も一歩ずつ進もう。'}
};
const openings=[["Hari ini adalah halaman baru.", "Today is a new page.", "今日は新しい一ページです。"], ["Kemajuan kecil tetap berarti.", "Small progress still matters.", "小さな前進にも意味があります。"], ["Perjalanan setiap Hunter berbeda.", "Every Hunter has a different journey.", "ハンターの旅は一人ひとり違います。"], ["Tidak semua kemenangan terlihat.", "Not every victory is visible.", "すべての勝利が目に見えるわけではありません。"], ["Kekuatan tumbuh perlahan.", "Strength grows gradually.", "強さは少しずつ育ちます。"], ["Kegagalan bukan akhir cerita.", "Failure is not the end of the story.", "失敗は物語の終わりではありません。"], ["Waktu istirahat juga berharga.", "Rest is valuable too.", "休息も大切です。"], ["Masa depan tidak harus diputuskan hari ini.", "The future need not be decided today.", "未来を今日決める必要はありません。"], ["Keberanian bisa hadir dalam bentuk sederhana.", "Courage can take simple forms.", "勇気はささやかな形でも現れます。"], ["Usaha yang sunyi tetap layak dihargai.", "Quiet effort deserves recognition.", "人知れぬ努力も認める価値があります。"]];
const endings=[["Jalani hari ini dengan tenang dan penuh perhatian.", "Meet today with calm and care.", "落ち着いて丁寧に今日を過ごしましょう。"], ["Berikan dirimu ruang untuk belajar.", "Give yourself room to learn.", "学ぶための余白を自分に与えましょう。"], ["Hargai langkah yang sudah kamu tempuh.", "Value the distance you have already traveled.", "これまで歩んだ道のりを大切にしましょう。"], ["Tidak perlu membandingkan dirimu dengan orang lain.", "You need not compare yourself with others.", "他の人と自分を比べる必要はありません。"], ["Pilih sesuatu yang bisa kamu lakukan dengan baik.", "Choose something you can do well.", "自分ができることを一つ選びましょう。"], ["Simpan harapan tanpa menuntut kesempurnaan.", "Keep hope without demanding perfection.", "完璧を求めず、希望を持ち続けましょう。"], ["Luangkan waktu untuk hal yang membuatmu bahagia.", "Make time for something that brings you joy.", "喜びを感じることに時間を使いましょう。"], ["Ingat bahwa perubahan membutuhkan waktu.", "Remember that change takes time.", "変化には時間がかかることを忘れずに。"], ["Satu keputusan yang baik sudah merupakan awal.", "One good decision is already a beginning.", "一つの良い選択が始まりになります。"], ["Bergerak dengan ritme yang dapat kamu pertahankan.", "Move at a pace you can sustain.", "無理なく続けられるペースで進みましょう。"]];
function messageFor(day,lang){const n=((Math.floor(Date.parse(day+'T00:00:00Z')/86400000)%100)+100)%100,i=['id','en','ja'].indexOf(lang);return [openings[n%10][i],endings[(Math.floor(n/10)+n%10)%10][i]];}
function language(){try {let l=(window.gameState&&window.gameState.language)||document.documentElement.lang||localStorage.getItem('system_rpg_lang')||'id'; return copy[l]?l:'id';}catch(_){return 'id';}}
function state(){try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return x&&typeof x==='object'?x:{};}catch(_){return {};}}
function persist(x){try{localStorage.setItem(KEY,JSON.stringify(x));}catch(_){/* no gameplay mutation */}}
function dateKey(d){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`;}
function pendingCore(){
 if(typeof gameState==='undefined'||!gameState||!gameState.player)return true;
 if(gameState.pendingDailyReport)return true;
 const sp=document.getElementById('system-splash-screen');
 if(sp&&sp.style.display!=='none'&&!sp.classList.contains('hidden')&&!sp.classList.contains('is-hidden'))return true;
 const systemModal=document.getElementById('modal-system-msg');
 if(systemModal&&!systemModal.classList.contains('hidden')&&getComputedStyle(systemModal).display!=='none')return true;
 return !!(document.body.classList.contains('sysrpg-tutorial-active')||document.getElementById('sysrpg-force-tutorial'));
}
function create(){
 let root=document.getElementById('v7-motivation-overlay');if(root)return root;
 root=document.createElement('div');root.id='v7-motivation-overlay';root.className='hidden';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Daily Hunter Briefing');
 root.innerHTML='<section class="v7-motivation-card"><div class="v7-motivation-kicker" id="v7-motivation-kicker"></div><div class="v7-motivation-icon" aria-hidden="true">⚔️</div><h2 id="v7-motivation-title"></h2><p id="v7-motivation-message"></p><div class="v7-motivation-stats"><div><small id="v7-motivation-streak-label"></small><strong id="v7-motivation-streak"></strong></div><div><small id="v7-motivation-goal-label"></small><strong id="v7-motivation-goal"></strong></div></div><div class="v7-motivation-mission"><strong id="v7-motivation-mission-label"></strong><p id="v7-motivation-mission-text"></p></div><div class="v7-motivation-actions"><button type="button" id="v7-motivation-skip"></button><button type="button" id="v7-motivation-start"></button></div></section>';
 document.body.appendChild(root);
 function close(){root.classList.add('hidden');root.style.display='none';}
 root.querySelector('#v7-motivation-skip').addEventListener('click',()=>{SoundFX.playClick();close();});
 root.querySelector('#v7-motivation-start').addEventListener('click',()=>{SoundFX.playClick();close();});
 return root;
}
function offer(){
 if(pendingCore())return false;
 const today=dateKey(new Date()),x=state();if(x.lastShown===today)return false;
 const lang=language(),t=copy[lang],streak=Math.max(0,Math.floor(Number(gameState.player.streak)||0));
 const newMilestone=milestones.find(n=>streak===n && !(x.milestones||[]).includes(n));
 const next=milestones.find(n=>n>streak);
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
 const report=gameState.history&&gameState.history.evaluations&&gameState.history.evaluations[dateKey(yesterday)];
 const hardYesterday=report&&Number(report.totalDaily)>0&&Number(report.pct)<Number(report.thresholdPct||80);
 const root=create();
 root.querySelector('#v7-motivation-kicker').textContent=newMilestone?t.milestone:t.heading;
 root.querySelector('#v7-motivation-title').textContent=newMilestone?t.milestoneSub:t.sub;
 const [opening,ending]=messageFor(today,lang);root.querySelector('#v7-motivation-message').textContent=opening;
 root.querySelector('#v7-motivation-streak-label').textContent=t.streak;
 root.querySelector('#v7-motivation-streak').textContent=streak+' '+t.days;
 root.querySelector('#v7-motivation-goal-label').textContent=t.goal;
 root.querySelector('#v7-motivation-goal').textContent=next?next+' '+t.days:'★';
 root.querySelector('#v7-motivation-mission-label').textContent=({id:'Renungan hari ini',en:'Today’s reflection',ja:'今日の言葉'})[lang];
 root.querySelector('#v7-motivation-mission-text').textContent=ending;
 root.querySelector('#v7-motivation-skip').textContent=t.later;
 root.querySelector('#v7-motivation-start').textContent=t.start;
 root.classList.remove('hidden');root.style.display='flex';
 x.lastShown=today;
 if(newMilestone)x.milestones=[...new Set([...(x.milestones||[]),newMilestone])];
 persist(x);
 return true;
}
window.V7Motivation={offer,messageFor};
})();
