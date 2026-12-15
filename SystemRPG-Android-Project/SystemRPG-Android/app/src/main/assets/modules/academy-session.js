/* R363B: explicit saved Academy checkpoints in the existing profile; consume before resuming. */
(function(){'use strict';
 const t=(i,e,j)=>v6Text(i,e,j), esc=V8Core.esc, key='r363AcademySessions';
 const allowed=['kana','words','academy'];
 function read(id){const x=gameState[key]?.[id];return x?.version===1&&x.data&&typeof x.data==='object'?x.data:null;}
 function update(id,data){if(!allowed.includes(id)||V8Core.batch)return false;const owner=gameState,old=owner[key];let next={...(old&&typeof old==='object'&&!Array.isArray(old)?old:{})};try{if(data===null)delete next[id];else{const raw=JSON.stringify(data);if(raw.length>200000)return false;next[id]={version:1,data:JSON.parse(raw)};}if(Object.keys(next).length)owner[key]=next;else delete owner[key];if(saveState()===true&&gameState===owner)return true;}catch(_){}if(gameState===owner){if(old===undefined)delete owner[key];else owner[key]=old;}return false;}
 function error(){SystemDialog.notice(t('Sesi belum dapat disimpan. Coba lagi.','Session could not be saved. Try again.','セッションを保存できません。再試行してください。'));}
 function store(id,data){if(update(id,data))return true;error();return false;}
 function consume(id){if(!read(id))return true;return store(id,null);}
 function current(){const page=document.querySelector('#tab-dungeon:not(.hidden) [data-dungeon-page]:not(.hidden)')?.dataset.dungeonPage;return {page,api:({flashcard:window.V89Academy,kana:window.R352Kana,'kana-words':window.R355Words})[page]};}
 function beforeLeave(next,retry){const {page,api}=current();if(!api||page===next||!api.sessionActive?.()||api.sessionPaused?.())return true;
   const owner=gameState;
   void SystemDialog.ask(t('Simpan sesi dan tinggalkan latihan?','Save session and leave training?','セッションを保存して練習を中断しますか？'),{title:t('Latihan','Training','練習'),acceptLabel:t('Simpan & keluar','Save & exit','保存して終了')}).then(ok=>{if(ok&&owner===gameState&&current().api===api&&api.sessionActive?.()&&!api.sessionPaused?.()&&api.pauseSession()!==false)retry?.();});
   return false;
 }
 function resumeMarkup(progress){return `<div class="r363-resume panel" role="status"><h3>${esc(t('Lanjutkan latihan?','Resume training?','練習を再開しますか？'))}</h3><p>${esc(progress)} · ${esc(t('Sesi belum selesai.','Unfinished session.','未完了のセッション。'))}</p><p class="note">${esc(t('Sesi disimpan saat keluar melalui konfirmasi. Jawaban yang tercatat tetap aman.','Session is saved when you confirm leaving. Recorded answers are kept.','中断確認時にセッションを保存します。記録済みの回答は残ります。'))}</p><div class="row"><button type="button" data-act="r363-resume" class="primary">${esc(t('Lanjutkan','Resume','再開'))}</button><button type="button" data-act="r363-discard">${esc(t('Akhiri sesi','End session','終了'))}</button></div></div>`;}
 function discard(){return SystemDialog.ask(t('Akhiri sesi ini? Jawaban yang sudah disimpan tetap aman.','End this session? Saved answers are kept.','セッションを終了しますか？保存済み回答は残ります。'),{title:t('Akhiri latihan','End training','練習を終了'),acceptLabel:t('Akhiri sesi','End session','終了')});}
 function nextReview(){if(!switchDungeonSubMode('academy-review'))return;const b=document.querySelector('#r352-review-root [data-r352-route="start-review"]');if(b&&!b.disabled)b.click();}
 const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 window.R363Academy={beforeLeave,resumeMarkup,discard,read,store,consume,nextReview,integer};
})();
