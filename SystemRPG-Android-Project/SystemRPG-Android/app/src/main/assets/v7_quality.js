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
  function ask(message, token) {
    return new Promise(resolve=>{
      const layer=document.createElement('div');layer.className='v7-quest-dialog-backdrop';
      const dialog=document.createElement('div');dialog.className='v7-quest-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
      const h=document.createElement('strong');h.textContent=t('Konfirmasi Quest','Quest Confirmation','クエストの確認');
      const p=document.createElement('p');p.textContent=message;
      const actions=document.createElement('div');actions.className='v7-quest-dialog-actions';
      const cancel=document.createElement('button');cancel.type='button';cancel.textContent=t('Batal','Cancel','キャンセル');
      const accept=document.createElement('button');accept.type='button';accept.textContent=t('Konfirmasi','Confirm','確認');
      let input=null;
      if(token){input=document.createElement('input');input.setAttribute('aria-label',t('Ketik kata konfirmasi','Type confirmation word','確認の言葉を入力'));input.placeholder=token;accept.disabled=true;input.oninput=()=>{accept.disabled=input.value.trim()!==token;};}
      function finish(value){document.removeEventListener('keydown',keyHandler,true);layer.remove();resolve(value);}
      const keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();finish(false);}};
      cancel.onclick=()=>finish(false);accept.onclick=()=>finish(true);
      actions.append(cancel,accept);dialog.append(h,p);if(input)dialog.append(input);dialog.append(actions);layer.append(dialog);document.body.appendChild(layer);
      document.addEventListener('keydown',keyHandler,true);(input||cancel).focus();
    });
  }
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
    host.innerHTML=`<button type="button" id="v7-bulk-toggle" class="v7-bulk-toggle v871-danger" ${gameState.quests.length?'':'disabled'}>🗑 ${t('Hapus Semua','Clear All','すべて削除')}</button>`;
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
    // Only an untouched day can change its denominator immediately. Existing gameplay is scheduled for next day.
    return gameState.lastRealDate===key && !gameState.pendingDailyReport && !gameState.quests.some(q=>q.completed||Number(q.currentCount)>0||q.v8Tier) &&
      gameState.lastStreakDate!==key && !(gameState.dailyScheduleSnapshots?.[key]?.completedIds||[]).length &&
      !Object.keys(h.slotCombosClaimed||{}).some(k=>k.startsWith(key+'_')) &&
      !Object.keys(h.evaluations||{}).length && !(h.dailyCounts?.[key]>0) && Number(gameState.player?.level||1)===1 && Number(gameState.player?.streak||0)===0;
  }
  async function clearAll(){
    const ids=gameState.quests.map(q=>String(q.id));if(!ids.length)return false;
    const immediate=canClearNow(),token=t('HAPUS','DELETE','削除');
    if(!(await ask(immediate?t(`Hapus semua ${ids.length} Quest sekarang? Progres dan riwayat lama tetap utuh. Ketik ${token}.`,`Clear all ${ids.length} Quests now? Progress and history remain. Type ${token}.`,`${ids.length}件を今すぐ削除します。進行状況と履歴は保持します。${token}と入力してください。`):t(`Jadwalkan penghapusan ${ids.length} Quest setelah evaluasi hari ini? Ketik ${token}.`,`Schedule removal of ${ids.length} Quests after today's evaluation? Type ${token}.`, `本日の評価後に${ids.length}件を削除しますか？${token}と入力してください。`),token)))return false;
    const snapshot=JSON.stringify(gameState);
    if(immediate&&canClearNow()){const set=new Set(ids);gameState.quests=gameState.quests.filter(q=>!set.has(String(q.id)));if(gameState.v7PendingQuestOps){for(const id of ids)delete gameState.v7PendingQuestOps.changes[id];if(!Object.keys(gameState.v7PendingQuestOps.changes).length)delete gameState.v7PendingQuestOps;}}
    else {const pending=data();pending.applyOn=tomorrow();for(const id of ids)pending.changes[id]={remove:true};}
    if(saveState()!==true){gameState=JSON.parse(snapshot);inform(t('Gagal menyimpan; perubahan dibatalkan.','Save failed; changes canceled.','保存できませんでした。'));return false;}
    renderAll();if(typeof syncSystemReminders==='function')syncSystemReminders();return true;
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
