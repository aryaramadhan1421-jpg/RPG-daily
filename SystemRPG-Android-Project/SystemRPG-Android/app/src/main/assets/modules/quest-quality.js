/* SYSTEM RPG - Beta 23 safe offline Quest Management.
   This module never awards Gold/EXP, alters Raid hits, or reevaluates historical days. */
(function () {
  'use strict';
  const TIME_SLOTS = ['Pagi','Siang','Sore','Malam','Fleksibel'];
  const DAYS = [0,1,2,3,4,5,6];
  const selected = new Set();
  let managing = false;
  const t = (id,en,ja) => {
    const l = (typeof gameState !== 'undefined' && gameState.language) || 'id';
    return l === 'en' ? en : l === 'ja' ? ja : id;
  };
  // Non-destructive notices never use browser-native alert('This page says').
  function inform(message) {
    let toast=document.getElementById('v7-ui-toast');
    if(!toast){toast=document.createElement('div');toast.id='v7-ui-toast';toast.className='v7-ui-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);}
    toast.textContent=message;
    clearTimeout(inform._timer);
    inform._timer=setTimeout(()=>toast.remove(),3400);
  }
  function ask(message, token) {return SystemDialog.ask(message,{token,title:t('Konfirmasi Quest','Quest Confirmation','クエストの確認')});}
  function tomorrow() {
    const d = new Date(); d.setDate(d.getDate()+1);
    return typeof formatDateKey === 'function' ? formatDateKey(d) : [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function data() {
    if (!gameState.v7PendingQuestOps || typeof gameState.v7PendingQuestOps !== 'object' || Array.isArray(gameState.v7PendingQuestOps))
      gameState.v7PendingQuestOps = {applyOn:tomorrow(),changes:{}};
    if (!gameState.v7PendingQuestOps.changes || typeof gameState.v7PendingQuestOps.changes !== 'object')
      gameState.v7PendingQuestOps.changes = {};
    return gameState.v7PendingQuestOps;
  }
  function pureApply(quests, changes) {
    if(!Array.isArray(quests))return [];
    return quests.filter(q=>!changes[String(q.id)]?.remove).map(q=>{
      const c=changes[String(q.id)] || {};
      if(!Object.keys(c).length)return q;
      const next={...q};
      if(TIME_SLOTS.includes(c.timeSlot))next.timeSlot=c.timeSlot;
      if(Array.isArray(c.activeDays) && c.activeDays.length && c.activeDays.every(d=>DAYS.includes(d)))
        next.activeDays=[...new Set(c.activeDays)];
      return next;
    });
  }
  function questsForDate(dateKey) {
    const pending=gameState && gameState.v7PendingQuestOps;
    return pending && pending.changes && pending.applyOn && dateKey>=pending.applyOn
      ? pureApply(gameState.quests,pending.changes) : gameState.quests;
  }
  function applyPendingQuestOps(today) {
    const pending=gameState && gameState.v7PendingQuestOps;
    if(!pending || !pending.applyOn || today<pending.applyOn || !pending.changes)return false;
    gameState.quests=pureApply(gameState.quests,pending.changes);
    delete gameState.v7PendingQuestOps;
    // Already settled evaluation records, daily snapshot, and Raid hit ledger are untouched.
    return true;
  }
  function visibleIds() {
    return [...document.querySelectorAll('#quest-list [data-quest-order-id]')].map(el=>el.dataset.questOrderId);
  }
  function renderControls() {
    const host=document.getElementById('v7-quest-manager');
    const panel=document.getElementById('v7-quest-manager-panel');if(!host||!panel)return;
    const pending=gameState && gameState.v7PendingQuestOps;
    const count=pending && pending.changes ? Object.keys(pending.changes).length:0;
    const status=count?`<p class="v7-bulk-pending">🕒 ${count} ${t('perubahan dijadwalkan mulai','changes scheduled for','件の変更：')} ${pending.applyOn} <button type="button" id="v7-bulk-cancel">${t('Batalkan perubahan','Cancel scheduled changes','変更を取り消す')}</button></p>`:'';
    managing=false;selected.clear();
    host.innerHTML=`<button type="button" id="v7-bulk-toggle" class="v7-bulk-toggle v871-danger" ${gameState.quests.length?'':'disabled'} aria-label="${t('Hapus Semua Quest','Delete All Quests','全クエストを削除')}" title="${t('Hapus Semua Quest','Delete All Quests','全クエストを削除')}"><svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg></button>`;
    panel.innerHTML=status;panel.hidden=!count;
    host.querySelector('#v7-bulk-toggle').onclick=clearAll;
    const cancel=panel.querySelector('#v7-bulk-cancel');if(cancel)cancel.onclick=async()=>{
      if(!(await ask(t('Batalkan semua perubahan Quest terjadwal?','Cancel all scheduled Quest changes?','予約済みの変更を全て取り消しますか？'))))return;
      const old=gameState.v7PendingQuestOps;delete gameState.v7PendingQuestOps;
      if(saveState()===false)gameState.v7PendingQuestOps=old;
      renderControls();
    };
  }
  function canClearNow(){
    const key=typeof formatDateKey==='function'?formatDateKey(new Date()):'';
    const h=gameState.history||{};
    // Preserve settled history; only today's untouched schedule may be cleared.
    const qs=gameState.quests||[], raid=gameState.v7Raid||{};
    return !!key && gameState.lastRealDate===key && !gameState.pendingDailyReport &&
      !h.evaluations?.[key] && h.questTouchedDate!==key && gameState.lastStreakDate!==key &&
      !qs.some(q=>q.rewardCritDate===key||q.completedAt===key||((q.repeatType!=='once'||!q.completedAt)&&(q.completed||Number(q.currentCount)>0||q.v8Tier))) &&
      !(gameState.dailyScheduleSnapshots?.[key]?.completedIds||[]).length && !(gameState.dailyScheduleSnapshots?.[key]?.partialIds||[]).length &&
      !Object.keys(h.slotCombosClaimed||{}).some(k=>k.startsWith(key+'_')) &&
      !Object.keys(raid.questHitLedger||{}).some(k=>k.startsWith(key+'|')) &&
      !Object.keys(raid.active?.hits||{}).some(k=>k.startsWith(key+'|')) &&
      !(h.dailyCounts?.[key]>0) &&
      !(typeof V84History!=='undefined' && V84History.onDate(gameState,'logs',key).some(l=>l.questId!=null));
  }
  async function clearAll(){
    const ids=gameState.quests.map(q=>String(q.id));if(!ids.length)return false;
    const immediate=canClearNow(),token=t('HAPUS','DELETE','削除');
    if(!(await ask(immediate?t(`Hapus semua ${ids.length} Quest sekarang? Progres dan riwayat lama tetap utuh. Ketik ${token}.`,`Clear all ${ids.length} Quests now? Progress and history remain. Type ${token}.`,`${ids.length}件を今すぐ削除します。進行状況と履歴は保持します。${token}と入力してください。`):t(`Quest tidak akan langsung hilang karena perlindungan progres. Jadwalkan penghapusan ${ids.length} Quest setelah evaluasi hari ini? Ketik ${token}.`,`Quests remain visible to protect progress. Schedule removal of ${ids.length} Quests after today's evaluation? Type ${token}.`, `進行状況を守るためすぐには消えません。本日の評価後に${ids.length}件を削除しますか？${token}と入力してください。`),token)))return false;
    const snapshot=JSON.stringify(gameState);
    if(immediate&&canClearNow()){const set=new Set(ids);gameState.quests=gameState.quests.filter(q=>!set.has(String(q.id)));if(gameState.v7PendingQuestOps){for(const id of ids)delete gameState.v7PendingQuestOps.changes[id];if(!Object.keys(gameState.v7PendingQuestOps.changes).length)delete gameState.v7PendingQuestOps;}}
    else {const pending=data();pending.applyOn=tomorrow();for(const id of ids)pending.changes[id]={remove:true};}
    if(saveState()!==true){gameState=JSON.parse(snapshot);inform(t('Gagal menyimpan; perubahan dibatalkan.','Save failed; changes canceled.','保存できませんでした。'));return false;}
    renderAll();if(typeof syncSystemReminders==='function')syncSystemReminders();
    inform(ids.some(id=>gameState.quests.some(q=>String(q.id)===id))?t('Penghapusan dijadwalkan setelah evaluasi harian. Quest masih tampil hari ini.','Removal scheduled after daily evaluation. Quests remain visible today.','日次評価後に削除します。本日は表示されたままです。'):t('Semua Quest telah dihapus. Progres lama tetap aman.','Quests removed. Previous progress is preserved.','クエストを削除しました。以前の進行状況は保持されます。'));return true;
  }
  function decorateQuestCards() {
    const host=document.getElementById('v7-quest-manager');if(!host)return;
    renderControls();
    for(const card of document.querySelectorAll('#quest-list [data-quest-order-id]')) {
      const id=card.dataset.questOrderId;
      card.classList.toggle('v7-manage-active',managing);
      card.querySelector('.v7-select-quest')?.remove();
      if(managing){
        const label=document.createElement('label');label.className='v7-select-quest';
        label.setAttribute('aria-label',t('Pilih Quest','Select Quest','クエスト選択'));
        const check=document.createElement('input');check.type='checkbox';check.checked=selected.has(id);
        check.onchange=()=>{if(check.checked)selected.add(id);else selected.delete(id);renderControls();};
        label.appendChild(check);card.prepend(label);
      }
    }
  }
  document.addEventListener('DOMContentLoaded',decorateQuestCards);
  window.addEventListener('system-language-changed',()=>{renderControls();decorateQuestCards();});
  window.V7Quality={pureApply,questsForDate,applyPendingQuestOps,decorateQuestCards,clearAll,canClearNow,isManaging:()=>managing};
})();
