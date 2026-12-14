/* Phase 4: optional side effects after V84History.write returns successfully.
   Do not call before commit; preserve bridge order and error isolation. */
function notifyStateCommitted(storageMode, serialized) {
    // The local save has committed. Nonessential Android bridges must not make
    // this operation appear to fail after progress is already persisted.
    try {
        if (storageMode === 'local' && window.AndroidBridge && typeof window.AndroidBridge.saveAutoBackup === 'function') {
            window.AndroidBridge.saveAutoBackup(serialized);
        }
    } catch (bridgeError) { console.error('Auto-backup Android gagal:', bridgeError); }
    try { window.v91AutoBackup?.(serialized); } catch(e) { console.warn('External backup:',e); }
    try {
        if (questCommitInProgress) queueCommittedQuestWidgets();
        else {
            const pending=questWidgetTimer!==null;
            syncCommittedQuestWidgets();
            if(pending)syncSystemReminders();
        }
    } catch(e){console.warn('Saved; widget/reminder refresh failed:',e);}
}
