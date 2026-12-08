/* Backup/restore controller with the existing v6 bundle, photo/PDF adapters, and backup timers. */

function installBackupCenter() {
 'use strict';
 const FORMAT='system-rpg-v6-backup', MAIN='system_rpg_productivity_offline_v2';
 const EXTRA=['system_rpg_writing_appearance_v1','system_rpg_notes_v1','system_rpg_flashcards_v1','sysrpg_tutorial_v2','system_rpg_lang','sysrpg_zoom_key','sysrpg_ffam_key','system_rpg_v6_journal','system_rpg_v85_journal_drafts','system_rpg_v6_journal_rewards','system_rpg_v6_library','system_rpg_v6_read_rewards'];
 const SLOT_PREFIX='system_rpg_manual_save_slot_v2_';
 let manualBackupBusy=false;
 const MAX_BACKUP_BYTES=100*1024*1024;
 async function completeBackup(includePdfFiles=false){
   const obj=readBackup();
   if(!window.V85Journal?.backupPhotos)throw Error(v6Text('Modul foto belum siap. Coba lagi.','Photo module not ready. Try again.','写真モジュールの準備ができていません。'));
   obj.journalMedia=await window.V85Journal.backupPhotos(obj.storage);
   obj.grimoireMedia=await grimoireCaptureBackup(includePdfFiles,MAX_BACKUP_BYTES-new Blob([JSON.stringify(obj)]).size);
   const raw=JSON.stringify(obj);
   if(new Blob([raw]).size>MAX_BACKUP_BYTES)throw Error(v6Text('Cadangan melebihi 100 MB. Ekspor foto per bulan dari Kenangan.','Backup exceeds 100 MB. Export photos by month from Memories.','100 MBを超えています。思い出から月ごとに書き出してください。'));
   return {obj,raw};
 }
 const css='background:#071827;color:#e2e8f0;border:1px solid #155e75;border-radius:12px;padding:14px;';
 const btn='border:1px solid #0891b2;border-radius:8px;background:#083344;color:#a5f3fc;padding:10px;font-weight:700;cursor:pointer;';
 function valid(s){return s&&typeof s==='object'&&!Array.isArray(s)&&s.player&&typeof s.player==='object'&&Array.isArray(s.quests)&&s.quests.every(q=>q&&typeof q==='object'&&q.id!=null);}
 function readBackup(){
   // saveState() is the game's existing persistence mechanism; do not recalculate penalties.
   if(typeof saveState==='function'&&saveState()!==true)throw Error('Save failed; export cancelled.');
   const raw=V84History.read(MAIN);
   if(!raw||!valid(JSON.parse(raw))) throw Error('Progres tidak valid; backup tidak dibuat.');
   const backupState=JSON.parse(raw);delete backupState.v88Dungeon;const storage={[MAIN]:JSON.stringify(backupState)};EXTRA.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){if(k==='system_rpg_notes_v1')window.RPGUnified.validateNotes(JSON.parse(v));storage[k]=v;}});
   return {format:FORMAT,version:1,createdAt:new Date().toISOString(),storage};
 }
 function parseBackup(obj){
   if(!obj||obj.format!==FORMAT||obj.version!==1||!obj.storage||typeof obj.storage!=='object'||Array.isArray(obj.storage))throw Error('Format backup tidak dikenali.');
   const raw=obj.storage[MAIN];if(typeof raw!=='string')throw Error('Backup tidak berisi progres.');
   const state=JSON.parse(raw);if(!valid(state)||!V84History.validRaw(raw))throw Error(v6Text('Struktur Quest, Hunter, atau arsip tidak valid.','Invalid Quest, Hunter, or archive data.','クエスト、ハンター、または記録データが無効です。'));
   for(const k of EXTRA)if(Object.hasOwn(obj.storage,k)&&typeof obj.storage[k]!=='string')throw Error('Data tambahan rusak: '+k);
   if(Object.hasOwn(obj.storage,'system_rpg_notes_v1'))window.RPGUnified.validateNotes(JSON.parse(obj.storage.system_rpg_notes_v1));
   if(Object.hasOwn(obj,'journalMedia')&&(!obj.journalMedia||typeof obj.journalMedia!=='object'||Array.isArray(obj.journalMedia)))throw Error('Invalid journal media');
   if(Object.hasOwn(obj,'grimoireMedia'))grimoireBackupValidate(obj.grimoireMedia);
   return {raw,state};
 }
 function modal(title,render){
   document.getElementById('sysrpg-save-overlay')?.remove();
   const overlay=document.createElement('div');overlay.id='sysrpg-save-overlay';overlay.className='modal-backdrop';
   overlay.setAttribute('aria-labelledby','sysrpg-save-title');
   const panel=document.createElement('section');panel.className='r3-surface ma-save-panel';
   const h=document.createElement('h2');h.id='sysrpg-save-title';h.textContent=title;panel.appendChild(h);
   const body=document.createElement('div');body.style.cssText='display:grid;gap:10px;';panel.appendChild(body);
   const close=document.createElement('button');close.dataset.r3Dismiss='';close.textContent=v6Text('TUTUP','CLOSE','閉じる');close.style.cssText=btn+'margin-top:14px;width:100%;';close.onclick=()=>overlay.remove();panel.appendChild(close);
   overlay.appendChild(panel);document.body.appendChild(overlay);render(body,()=>overlay.remove());
 }
 function line(body,text){const el=document.createElement('div');el.textContent=text;el.style.cssText='font-size:12px;line-height:1.5;color:#cbd5e1;';body.appendChild(el);return el;}
 function action(body,text,handler){const b=document.createElement('button');b.textContent=text;b.style.cssText=btn+'width:100%;text-align:left;';b.onclick=handler;body.appendChild(b);return b;}
 function notice(title,text){modal(title,(b)=>line(b,text));}
 function slot(i){try{let s=localStorage.getItem(SLOT_PREFIX+i);if(!s)return null;if(s===V84History.marker){s=window.AndroidBridge?.loadV84Slot?.(i);if(!s)throw Error('Slot unavailable');}const obj=JSON.parse(s);const {state}=parseBackup(obj);return {obj,state};}catch(_){return {invalid:true};}}
 function writeSlot(i,raw){const key=SLOT_PREFIX+i,old=localStorage.getItem(key);if(old!==V84History.marker){try{localStorage.setItem(key,raw);return;}catch(e){if(!window.AndroidBridge?.saveV84Slot)throw e;}}if(window.AndroidBridge?.saveV84Slot?.(i,raw)!==true)throw Error('Slot save failed');if(old!==V84History.marker)localStorage.setItem(key,V84History.marker);}
 function desc(s){if(!s)return 'KOSONG';if(s.invalid)return 'DATA RUSAK — jangan digunakan';return `${new Date(s.obj.createdAt).toLocaleString('id-ID')} · ${String(s.state.player.name||'Hunter').slice(0,30)} · ${s.state.quests.length} Quest`;}
 function confirmScreen(title,info,onYes){modal(title,(b,close)=>{line(b,info);action(b,v6Text('YA, LANJUTKAN','YES, CONTINUE','はい、続ける'),()=>{close();onYes();});action(b,v6Text('BATAL','CANCEL','キャンセル'),close);});}
 function restore(obj){
   if(isDungeonRunning||gameState.v88Dungeon){notice('DUNGEON',v6Text('Selesaikan atau batalkan Dungeon sebelum Load.','Finish or cancel Dungeon before loading.','ロード前にダンジョンを完了または中止してください。'));return;}
   let checked;try{checked=parseBackup(obj);}catch(e){notice('LOAD GAGAL',e.message);return;}
   const name=String(checked.state.player.name||'Hunter').slice(0,50);
   confirmScreen('KONFIRMASI LOAD GAME',`Hunter: ${name} · ${checked.state.quests.length} Quest. Progres aktif akan diganti dengan backup ${new Date(obj.createdAt).toLocaleString('id-ID')}. ${Object.hasOwn(obj,'journalMedia')?'':v6Text('Cadangan lama ini tidak menyertakan file foto.','This older backup does not include photo files.','このバックアップには写真ファイルが含まれていません。')} ${Object.hasOwn(obj,'grimoireMedia')?v6Text('Data PDF yang cocok dipulihkan; buku lain tetap ada. Buka ulang PDF asli jika file belum tersedia.','Matching PDF data will be restored; other books remain. Reopen original PDFs if files are missing.','一致するPDF情報を復元します。他の本は残ります。ファイルがない場合は元のPDFを開き直してください。'):''}`,async()=>{
     if(isDungeonRunning||gameState.v88Dungeon){notice('DUNGEON',v6Text('Selesaikan Dungeon dahulu.','Finish Dungeon first.','先にダンジョンを完了してください。'));return;}
     if(manualBackupBusy)return;manualBackupBusy=true;
     const keys=EXTRA;const old={};let undoReader=null;
     try{
       if(Object.hasOwn(obj,'journalMedia')){
         if(!window.V85Journal?.restorePhotos)throw Error('Photo module not ready');
         await window.V85Journal.restorePhotos(obj.storage,obj.journalMedia);
       }
       if(Object.hasOwn(obj,'grimoireMedia'))undoReader=await grimoireRestoreBackup(obj.grimoireMedia);
       if(isDungeonRunning||gameState.v88Dungeon)throw Error('Dungeon is running');
       keys.forEach(k=>old[k]=localStorage.getItem(k));
       EXTRA.forEach(k=>{if(Object.hasOwn(obj.storage,k))localStorage.setItem(k,obj.storage[k]);});
       const mode=V84History.write(MAIN,checked.raw,true);
       if(mode==='local'){try{window.AndroidBridge?.saveAutoBackup?.(checked.raw);}catch(_){} }
       // Reload immediately: no timer may overwrite the restored state with the old in-memory game.
       window.location.reload();
     }catch(e){keys.forEach(k=>{if(!Object.hasOwn(old,k))return;try{if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k]);}catch(_){}});let rollbackError='';if(undoReader)try{await undoReader();}catch(err){rollbackError=' / PDF rollback: '+err.message;}notice('LOAD GAGAL','Penyimpanan tidak berhasil: '+e.message+rollbackError);}finally{manualBackupBusy=false;}
   });
 }
 function deleteSlotCopy(n){
   if(manualBackupBusy)throw Error(v6Text('Tunggu proses cadangan selesai.','A backup operation is in progress.','バックアップ処理中です。'));
   const key=SLOT_PREFIX+n,old=localStorage.getItem(key);
   if(old===null)throw Error(v6Text('Slot kosong.','Slot is empty.','スロットは空です。'));
   if(old===V84History.marker&&window.AndroidBridge?.deleteV871Slot?.(n)!==true)throw Error(v6Text('Penghapusan slot native gagal. Pastikan APK terbaru terpasang.','Native slot deletion failed. Install the updated APK.','ネイティブスロットの削除に失敗しました。最新版をインストールしてください。'));
   localStorage.removeItem(key);if(localStorage.getItem(key)!==null)throw Error(v6Text('Slot gagal dikosongkan.','Slot could not be cleared.','スロットを空にできませんでした。'));
 }
 window.sysrpgOpenSaveCenter=function(feedback=''){modal('🛡️ HUNTER SAVE GAME',(b)=>{
   line(b,v6Text('Pilih slot untuk menyimpan progres saat ini.','Choose a slot to save your current progress.','現在の進行状況を保存するスロットを選択してください。'));
   if(feedback){const f=line(b,feedback);f.style.color='#86efac';f.setAttribute('role','status');}
   for(let n=1;n<=3;n++){
     const s=slot(n),card=document.createElement('div');card.style.cssText='display:grid;gap:7px;min-width:0;border:1px solid #155e75;border-radius:8px;padding:9px;';b.appendChild(card);
     line(card,`SLOT ${n} · ${s?desc(s):v6Text('KOSONG','EMPTY','空き')}`).style.overflowWrap='anywhere';
     const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:'+ (s?'minmax(0,1fr) auto':'minmax(0,1fr)')+';gap:7px;';card.appendChild(row);
     const save=action(row,s?v6Text('💾 Timpa','💾 Overwrite','💾 上書き'):v6Text('💾 Simpan','💾 Save','💾 保存'),()=>{
       const doSave=async()=>{if(manualBackupBusy)return;manualBackupBusy=true;try{const {raw}=await completeBackup();writeSlot(n,raw);window.sysrpgOpenSaveCenter(v6Text('Progres tersimpan di Slot ','Progress saved in Slot ','保存しました：スロット ')+n);}catch(e){notice(v6Text('SAVE GAGAL','SAVE FAILED','保存失敗'),e.message);}finally{manualBackupBusy=false;}};
       if(s)confirmScreen(v6Text('TIMPA SLOT ','OVERWRITE SLOT ','上書き：スロット ')+n,v6Text('Cadangan lama di slot ini akan diganti. Lanjutkan?','Replace the previous copy in this slot?','このスロットの以前のデータを上書きしますか？'),doSave);else doSave();
     });save.style.textAlign='center';
     if(s){const del=action(row,v6Text('🗑 Hapus','🗑 Delete','🗑 削除'),()=>{
       confirmScreen(v6Text('HAPUS SLOT ','DELETE SLOT ','スロット削除 ')+n,v6Text('Hanya salinan pada slot ini yang dihapus. Progres aktif dan backup lain tetap aman.','Only this slot copy is deleted. Active progress and other backups remain intact.','このスロットのコピーのみ削除します。現在の進行状況と他のバックアップは保持されます。'),()=>{
         try{deleteSlotCopy(n);window.sysrpgOpenSaveCenter(v6Text('Slot berhasil dikosongkan: ','Slot cleared: ','スロットを削除しました：')+n);}catch(e){notice(v6Text('HAPUS GAGAL','DELETE FAILED','削除失敗'),e.message);}
       });});del.classList.add('v871-danger');del.style.textAlign='center';del.setAttribute('aria-label',v6Text('Hapus Slot ','Delete Slot ','スロット削除 ')+n);}
   }
   line(b,v6Text('Save Slot, ekspor JSON, dan backup otomatis menyertakan foto jurnal serta metadata PDF. File PDF asli opsional pada ekspor manual. Slot lokal hilang jika data aplikasi dibersihkan.','Save slots, JSON exports and automatic backups include journal photos and PDF metadata. Original PDFs are optional for manual export. Local slots are lost if app data is cleared.','保存スロット、JSON、自動バックアップには日記の写真とPDF情報が含まれます。元のPDFは手動出力で選択できます。アプリデータを消去するとスロットも消えます。'));
 });};
 window.sysrpgOpenLoadCenter=function(){modal('📂 HUNTER LOAD GAME',(b)=>{
   line(b,'Pilih slot yang ingin dipulihkan. Tidak perlu mencari file di Drive.');
   for(let i=1;i<=3;i++){const s=slot(i);const button=action(b,`SLOT ${i} · ${desc(s)}`,()=>{if(s&&!s.invalid)restore(s.obj);});if(!s||s.invalid){button.disabled=true;button.style.opacity='.45';}}
   line(b,v6Text('Untuk file JSON, gunakan Pulihkan backup di Settings.','For JSON files, use Restore Backup in Settings.','JSONファイルは設定のバックアップ復元から読み込めます。'));
 });};
 let autoTimer=null,autoRunning=false,autoAgain=false,autoForce=false,autoPhotoSignature=null,autoPhotoCache=null;
 window.v91AutoBackup=function(raw,force=false){if(!window.AndroidBridge?.autoBackupEnabled?.())return;autoForce=autoForce||force;if(autoRunning){autoAgain=true;return;}if(autoTimer!==null){if(!force)return;clearTimeout(autoTimer);}autoTimer=setTimeout(runAutoBackup,force?0:1500);};
 async function runAutoBackup(){autoTimer=null;const bridge=window.AndroidBridge;if(!bridge?.autoBackupEnabled?.())return;autoRunning=true;const force=autoForce;autoForce=false;try{const raw=V84History.read(MAIN);if(!raw||!V84History.validRaw(raw))return;const state=JSON.parse(raw);if(!valid(state))return;delete state.v88Dungeon;const storage={[MAIN]:JSON.stringify(state)};EXTRA.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){if(k==='system_rpg_notes_v1')window.RPGUnified.validateNotes(JSON.parse(v));storage[k]=v;}});const grimoireMedia=await grimoireCaptureBackup(false);const stable=JSON.stringify({storage,grimoireMedia});if(!force&&stable===window.v91LastBackup)return;const ids=window.V85Journal.backupPhotoIds(storage),sig=JSON.stringify([...ids].sort());if(sig!==autoPhotoSignature||!autoPhotoCache){autoPhotoCache=await window.V85Journal.backupPhotos(storage);autoPhotoSignature=sig;}const payload=JSON.stringify({format:FORMAT,version:1,createdAt:new Date().toISOString(),storage,journalMedia:autoPhotoCache,grimoireMedia});if(new Blob([payload]).size>MAX_BACKUP_BYTES)throw Error('Backup exceeds 100 MB');if(!bridge.autoBackupEnabled?.())return;if(!bridge.queueExternalBackup(payload,force))throw Error('Backup queue rejected');window.v91LastBackup=stable;window.v91PhotoBackupError='';}catch(e){window.v91PhotoBackupError=v6Text('Backup foto gagal. Periksa ruang dan akses folder.','Photo backup failed. Check storage and folder access.','写真のバックアップに失敗しました。空き容量とフォルダ権限を確認してください。');console.warn('Auto backup:',e);window.v91LastBackup=null;}finally{autoRunning=false;if(autoAgain||autoForce){autoAgain=false;window.v91AutoBackup(null,autoForce);}window.v91RefreshControls();}}
 window.v91ChooseBackup=async function(){SoundFX.playClick();if(!await SystemDialog.ask(v6Text('Folder cadangan menyimpan Journal dan Treasury tanpa enkripsi. Pilih folder privat milikmu. Lanjut?','Backups include unencrypted Journal and Treasury. Choose a private folder. Continue?','バックアップには暗号化されていない日記・家計が含まれます。個人用フォルダを選びますか？')))return;window.AndroidBridge?.chooseExternalBackup?.();};
 window.v91DisableBackup=function(){window.AndroidBridge?.disableExternalBackup?.();const pdf=document.getElementById("pdf-auto-backup-status");if(pdf)pdf.textContent="";window.v91RefreshControls();};
 window.v91BackupNow=function(){SoundFX.playClick();window.v91AutoBackup(V84History.read(MAIN),true);window.schedulePdfLibraryBackup?.();};
 window.v91RefreshControls=function(){const pdfLabel=document.getElementById('sysrpg-backup-pdf-label'),pdfNote=document.getElementById('sysrpg-backup-pdf-note');if(pdfLabel)pdfLabel.textContent=v6Text('Sertakan file PDF asli','Include original PDF files','元のPDFファイルを含める');if(pdfNote)pdfNote.textContent=v6Text('Progres, bookmark dan data buku selalu ikut. Opsi PDF asli untuk ekspor JSON manual. Backup otomatis Android juga menyalin PDF ke folder PDF Library. Maks. JSON 100 MB.','Reading progress, bookmarks and book data are always included. Original PDFs are optional for manual JSON export. Android automatic backup also copies PDFs to the PDF Library folder. JSON max. 100 MB.','読書進捗・しおり・本の情報は常に保存されます。元のPDFは手動JSON出力で選択できます。Android自動バックアップはPDF Libraryフォルダにもコピーします。JSONは最大100 MB。');window.dailyBackupRefresh?.();
 const label=document.getElementById('v91-timer-label');if(label)label.textContent=v6Text('Sleep Timer','Sleep Timer','スリープタイマー');const sel=document.getElementById('v91-timer');if(sel){const n=v91LofiLimit();if(![...sel.options].some(o=>o.value===String(n))){const o=new Option(`${n/60} min`,String(n));o.dataset.custom='1';sel.querySelector('[data-custom]')?.remove();sel.add(o);}if(sel.value!=='custom')sel.value=String(n);}
 const fade=document.getElementById('v94-fade');if(fade)fade.checked=v94FadeEnabled();};
 window.v91BackupSelected=function(){window.schedulePdfLibraryBackup?.();window.v91LastBackup=null;autoPhotoSignature=null;autoPhotoCache=null;try{window.v91AutoBackup(V84History.read(MAIN),true);}catch(_){}window.v91RefreshControls();};
 function v91BackupTick(){try{window.v91RefreshControls();if(window.AndroidBridge?.autoBackupEnabled?.()){const status=window.AndroidBridge.externalBackupStatus?.()||'';if(status.includes('ERROR'))window.v91LastBackup=null;window.v91AutoBackup(V84History.read(MAIN));}}catch(_){}}
 setTimeout(v91BackupTick,1000);setInterval(v91BackupTick,30000);window.addEventListener('system-language-changed',window.v91RefreshControls);document.addEventListener('visibilitychange',()=>{if(!document.hidden)v91BackupTick();});
 window.sysrpgExportBackup=async function(){
   if(manualBackupBusy)return;manualBackupBusy=true;
   try{const {raw:json}=await completeBackup(document.getElementById('sysrpg-backup-pdf-files')?.checked===true),filename='SYSTEM_RPG_Backup_'+new Date().toISOString().slice(0,10)+'.json';
     if(window.AndroidBridge?.exportV84Backup){if(window.AndroidBridge.exportV84Backup(json,filename,v6UiLang())!==true)throw Error(v6Text('Ekspor tidak dapat dimulai.','Export could not start.','エクスポートを開始できません。'));notice(v6Text('EXPORT DIMULAI','EXPORT STARTED','エクスポート開始'),v6Text('Pilih lokasi penyimpanan JSON. Hasil akan dikonfirmasi oleh Android.','Choose where to save the JSON. Android will confirm the result.','JSONの保存先を選択してください。結果はAndroidで通知されます。'));return;}
     const blob=new Blob([json],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
     notice('EXPORT DIMULAI','Permintaan penyimpanan JSON sudah dikirim. Periksa folder Download atau lokasi yang dipilih; ekspor belum dapat dipastikan berhasil dari dalam WebView.');
   }catch(e){notice('EXPORT GAGAL',e.message);}finally{manualBackupBusy=false;}
 };
 window.sysrpgImportBackup=async function(event){const input=event?.target;const file=input?.files?.[0];if(!file)return;
   try{if(file.size>100*1024*1024)throw Error('File terlalu besar (maks. 100 MB).');const obj=JSON.parse(await file.text());if(obj?.format==='SYSTEM-RPG-JOURNAL-MEMORIES'){await window.V85Journal.importMemories(file);return;}parseBackup(obj);restore(obj);}catch(e){notice('IMPORT GAGAL',e.message);}finally{if(input)input.value='';}
 };
}

function installExternalPdfBackup() {
 let pending=null,busy=false,again=false;const bridge=()=>window.AndroidBridge;
 const status=(text)=>{const el=document.getElementById('pdf-auto-backup-status');if(el)el.textContent=text;};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 const toBase64=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
 window.schedulePdfLibraryBackup=function(){if(!bridge()?.pdfBackupInventory||!bridge().autoBackupEnabled?.())return;if(busy){again=true;return;}clearTimeout(pending);pending=setTimeout(sync,1200);};
 async function sync(){pending=null;if(busy||!bridge()?.autoBackupEnabled?.())return;const b=bridge();busy=true;try{const books=await grimoireRead('books'),raw=b.pdfBackupInventory();if(!raw)throw Error('folder');const inventory=JSON.parse(raw);let copied=0,missing=0;for(const meta of books){const prefix=b.pdfBackupPrefix(meta.key);if(inventory[prefix]===meta.size&&b.pdfBackupHas?.(meta.key,meta.size)===true)continue;const blob=await grimoireRead('files',meta.key);if(!(blob instanceof Blob)){missing++;continue;}if(inventory[prefix]===blob.size&&b.pdfBackupHas?.(meta.key,blob.size)===true)continue;status(v6Text('Menyalin PDF: ','Copying PDF: ','PDFをコピー中：')+meta.name);if(!b.pdfBackupBegin(meta.key,blob.size))throw Error('begin');try{for(let at=0;at<blob.size;at+=256*1024){if(!b.pdfBackupAppend(await toBase64(blob.slice(at,at+256*1024))))throw Error('append');await pause();}if(!b.pdfBackupFinish(meta.name))throw Error('finish');copied++;}finally{b.pdfBackupAbort();}}status(missing?v6Text('PDF tanpa file asli: ','PDFs missing original files: ','元のPDFなし：')+missing:v6Text('PDF Library tersinkronisasi · ','PDF Library synced · ','PDF Library同期済み · ')+new Date().toLocaleString());}
 catch(e){console.warn('PDF folder backup',e);status(v6Text('Backup PDF gagal. Periksa izin folder/ruang, lalu coba lagi.','PDF backup failed. Check folder permission/storage and retry.','PDFバックアップ失敗。フォルダ権限と空き容量を確認してください。'));}finally{busy=false;if(again){again=false;window.schedulePdfLibraryBackup();}}}
 window.readExternalPdfBackup=async function(meta){const b=bridge();if(!b?.pdfBackupReadBegin||!b.autoBackupEnabled?.()||!meta.size)return null;if(!b.pdfBackupReadBegin(meta.key,meta.size))return null;try{const chunks=[];let size=0;while(true){const data=b.pdfBackupReadChunk();if(data==='!ERROR')throw Error('PDF read failed');if(!data)break;const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));size+=bytes.length;if(size>meta.size)throw Error('PDF size mismatch');chunks.push(bytes);await pause();}if(size!==meta.size)throw Error('PDF size mismatch');const blob=new Blob(chunks,{type:'application/pdf'});if(!(await blob.slice(0,1024).text()).includes('%PDF-'))throw Error('Invalid PDF');return blob;}finally{b.pdfBackupReadClose();}};
 setTimeout(window.schedulePdfLibraryBackup,2500);setInterval(()=>{if(!document.hidden)window.schedulePdfLibraryBackup();},120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.schedulePdfLibraryBackup();});
}

function installDailyBackupSettings() {
 const E=id=>document.getElementById(id),T=(...a)=>v6Text(...a);
 const labels={title:['🛡️ BACKUP & RESTORE','🛡️ BACKUP & RESTORE','🛡️ バックアップと復元'],auto:['Backup otomatis','Automatic Backup','自動バックアップ'],last:['Backup terakhir berhasil','Last successful backup','最終バックアップ成功'],details:['Detail backup','Backup details','バックアップ詳細'],folder:['Folder backup','Backup folder','保存フォルダ'],nativeHint:['JSON + PDF Library','JSON + PDF Library','JSON + PDF Library'],now:['💾 Backup sekarang','💾 Backup Now','💾 今すぐバックアップ'],destination:['Pilih tujuan backup','Choose backup destination','保存先を選択'],toFolder:['Perbarui folder backup otomatis','Update automatic backup folder','自動バックアップを更新'],export:['Ekspor JSON ke lokasi lain','Export JSON to another location','別の場所にJSONを出力'],cancel:['Batal','Cancel','キャンセル'],restore:['📂 Pulihkan backup','📂 Restore Backup','📂 バックアップ復元'],slots:['Slot penyimpanan lokal','Local Save Slots','ローカルセーブスロット'],save:['Simpan Game','Save Game','セーブ'],load:['Muat Game','Load Game','ロード']};
 window.dailyBackupRefresh=function(){const bridge=window.AndroidBridge,box=E('v91-backup-box');if(!box)return;for(const el of document.querySelectorAll('#sysrpg-backup-settings [data-backup-label]')){const words=labels[el.dataset.backupLabel];if(words)el.textContent=T(...words);}
 const native=!!bridge?.chooseExternalBackup;let selected=false,access=false,folder='',last='',raw='';try{selected=!!bridge?.autoBackupEnabled?.();raw=bridge?.externalBackupStatus?.()||'';const d=JSON.parse(bridge?.externalBackupDetails?.()||'{}');access=selected&&(d.access??!raw.includes('ERROR (Folder permission lost)'));folder=d.folder||'';last=d.last||'';}catch(_){}
 box.hidden=!native;const toggle=E('daily-backup-switch');toggle.setAttribute('aria-checked',String(selected));toggle.setAttribute('aria-label',T(...labels.auto));
 const error=selected?(window.v91PhotoBackupError|| (raw.includes('ERROR')?T('Backup gagal. Periksa akses folder dan ruang penyimpanan.','Backup failed. Check folder access and available storage.','バックアップに失敗しました。フォルダ権限と空き容量を確認してください。'):'')):'';const state=E('daily-backup-state');state.dataset.state=error||selected&&!access?'error':selected?'active':'off';state.textContent=error||selected&&!access?T('Periksa backup','Check backup','バックアップを確認'):selected?T('Aktif','Active','有効'):T('Belum aktif','Not enabled','未設定');
 E('daily-backup-summary').hidden=!selected;E('daily-backup-folder').textContent=folder||'—';const stamp=(last||raw).match(/SYSTEM-RPG-(?:Alpha-)?auto-(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})(\d{2})_/);E('daily-backup-last').textContent=stamp?stamp[1]+' · '+stamp[2]+':'+stamp[3]+':'+stamp[4]:'—';E('v91-backup-status').textContent=error;E('v91-backup-status').hidden=!error;E('v91-backup-enable').textContent=selected?T('Ganti folder','Change folder','フォルダ変更'):T('Pilih folder','Choose folder','フォルダ選択');E('v91-backup-now').hidden=!native||!access;E('v91-backup-now').disabled=!access;
 };
 window.dailyBackupToggle=async function(){if(!window.AndroidBridge?.chooseExternalBackup)return;if(window.AndroidBridge.autoBackupEnabled?.()){if(await SystemDialog.ask(T('Nonaktifkan backup otomatis? File cadangan tidak dihapus.','Disable automatic backup? Existing backup files are kept.','自動バックアップを無効にしますか？既存のファイルは保持されます。')))window.v91DisableBackup();}else window.v91ChooseBackup();};
 window.dailyBackupOpen=function(force){const e=E('daily-backup-destinations');if(!e)return;e.hidden=typeof force==='boolean'?!force:!e.hidden;window.dailyBackupRefresh();};
 window.dailyBackupToFolder=function(){window.dailyBackupOpen(false);window.v91BackupNow();};
 window.dailyBackupExport=function(){window.dailyBackupOpen(false);window.sysrpgExportBackup();};
 window.dailyBackupRefresh();window.addEventListener('system-language-changed',window.dailyBackupRefresh);
}
