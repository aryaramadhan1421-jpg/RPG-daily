function syncThemeChips(themeName) {
    const activeTheme = r337Theme(themeName);
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-theme-choice') === activeTheme);
    });
}

function v94ApplyTheme(){
    const a=RPGAppearance.apply(gameState);
    gameState.uiTheme=a.theme;
    RPGAppearance.syncChrome();
    syncAppearanceFontControls(a);
    if(typeof v941SyncPreview==='function')v941SyncPreview();
}

function v94SetAppearance(theme,mode){
    const oldTheme=gameState.uiTheme,oldMode=gameState.uiMode;
    gameState.uiTheme=r337Theme(theme);gameState.uiMode=mode==='light'?'light':'dark';
    if(saveState()!==true){gameState.uiTheme=oldTheme;gameState.uiMode=oldMode;v94ApplyTheme();return false;}
    try{localStorage.setItem(SYSRPG_THEME_KEY,gameState.uiTheme);}catch(_){}
    v94ApplyTheme();SoundFX.playClick();return true;
}

function setAppTheme(themeName){return v94SetAppearance(themeName,gameState.uiMode);}

function v94SetMode(mode){return v94SetAppearance(document.documentElement.dataset.theme,mode);}

function openFontSettingsModal() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const savedTheme = (typeof gameState !== 'undefined' && gameState.uiTheme) ||
        (() => {
            try { return localStorage.getItem(SYSRPG_THEME_KEY) || 'cyber'; } catch (_) { return 'cyber'; }
        })();
    syncThemeChips(savedTheme);
    v941ResetPreview(false);
    v941Localize();
    window.R3512Combat?.sync();
    const modal = document.getElementById('font-settings-modal');
    if (modal) {
        window.R3Surfaces?.syncSettings?.();
        modal.classList.remove('hidden');
        window.R337Settings?.home();
        modal.scrollTop = 0; // Always open Settings at the top on small screens.
    }
}

function closeFontSettingsModal() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const modal = document.getElementById('font-settings-modal');
    if (modal) modal.classList.add('hidden');
    v941ResetPreview(false);
}

function applySavedFontSettings(){syncAppearanceFontControls(RPGAppearance.apply(gameState));}

function setAppFontScale(scaleKey){
    if(!Object.prototype.hasOwnProperty.call(FONT_SCALES,scaleKey))return false;
    return commitAppearanceFont('fontScale','sysrpg_zoom_key',scaleKey);
}

function setAppFontFamily(famKey){
    if(!RPGAppearance.families.includes(famKey))return false;
    return commitAppearanceFont('fontFamily','sysrpg_ffam_key',famKey);
}

function v94Localize(){const words={"v94-theme-title":['Tema Hunter','Hunter Theme','ハンターテーマ'],"v94-mode-label":['Mode tampilan','Appearance mode','表示モード'],"v94-dark":['Gelap','Dark','ダーク'],"v94-light":['Terang','Light','ライト'],"v94-sort-label":['Urutan quest','Quest order','クエスト順'],"v94-sort-manual":['Manual','Manual','手動'],"v94-sort-time":['Waktu','Time','時間順'],"v94-custom-opt":['Durasi custom','Custom duration','時間を指定'],"v94-custom-apply":['Terapkan','Apply','適用'],"v94-fade-text":['Fade-out 15 detik','15-second fade-out','15秒フェードアウト']};for(const [id,a] of Object.entries(words)){const e=document.getElementById(id);if(e)e.textContent=v6Text(...a);}const lab=document.getElementById('v91-timer-label');if(lab)lab.textContent=v6Text('Sleep Timer','Sleep Timer','スリープタイマー');}

function v941Saved(){return {theme:r337Theme(gameState.uiTheme),mode:gameState.uiMode==='light'?'light':'dark'};}

function v941SyncPreview(){
 const actual=v941Saved(), d=v941Draft||actual, preview=document.getElementById('v941-preview');
 if(preview){preview.dataset.theme=d.theme;preview.dataset.mode=d.mode;}
 document.querySelectorAll('[data-r3-theme-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.r3ThemeMode === d.mode));
 });
 document.querySelectorAll('[data-theme-choice]').forEach(b=>{const yes=b.dataset.themeChoice===d.theme;b.classList.toggle('is-active',yes);b.setAttribute('aria-pressed',String(yes));b.dataset.mode=d.mode;});
 const changed=d.theme!==actual.theme||d.mode!==actual.mode;
 const current=document.getElementById('v941-current');if(current){const labelNode=document.querySelector(`[data-theme-choice="${actual.theme}"] .v941-theme-name`)||document.querySelector(`[data-theme-choice="${actual.theme}"] span:nth-child(2)`);const label=(labelNode?.textContent||actual.theme)+' · '+(actual.mode==='light'?v6Text('Terang','Light','ライト'):v6Text('Gelap','Dark','ダーク'));if(current.textContent!==label)current.textContent=label;}
 const apply=document.getElementById('v941-apply'),cancel=document.getElementById('v941-cancel');if(apply)apply.disabled=!changed;if(cancel)cancel.disabled=!changed;
}

function v941Message(s){const n=document.getElementById('v941-theme-note');if(n&&n.textContent!==s)n.textContent=s;}

function v941ResetPreview(sound){v941Draft=null;v941SyncPreview();v941Message(v6Text('Tema dan mode langsung diterapkan.','Theme and mode apply immediately.','テーマとモードはすぐに適用されます。'));if(sound)SoundFX.playClick();}

function v941Choose(theme){if(!ALLOWED_THEMES.includes(theme))return;v941Draft={...v941Saved(),theme};v941Commit();}

function v941ChooseMode(mode){if(!['dark','light'].includes(mode))return;v941Draft={...v941Saved(),mode};v941Commit();}

function v941Commit(){if(!v941Draft)return;const d={...v941Draft};if(v94SetAppearance(d.theme,d.mode)){v941Draft=null;v941SyncPreview();v941Message(v6Text('Tema berhasil diterapkan.','Theme applied.','テーマを適用しました。'));}else{v941SyncPreview();v941Message(v6Text('Gagal menyimpan. Tema lama dipertahankan.','Save failed. Previous theme retained.','保存できませんでした。以前のテーマを保持します。'));}}

function v941Localize(){const words={"v941-settings-title":['Pengaturan Sistem','System Settings','システム設定'],"v94-theme-title":['Tampilan & Tema','Appearance & Theme','表示とテーマ'],"v941-font-title":['Ukuran teks','Text size','文字サイズ'],"v941-lang-title":['Bahasa','Language','言語'],"v941-help-title":['Panduan aplikasi','Help & guide','ヘルプとガイド'],"v941-data-title":['Backup & data','Backup & data','バックアップとデータ'],"v941-preview-label":['PRATINJAU','PREVIEW','プレビュー'],"v941-close-label":['✕ Tutup','✕ Close','✕ 閉じる'],"v941-cancel":['Batal','Cancel','キャンセル'],"v941-apply":['Terapkan tema','Apply theme','テーマを適用']};for(const [id,a] of Object.entries(words)){const el=document.getElementById(id);const s=v6Text(...a);if(el&&el.textContent!==s)el.textContent=s;}v941SyncPreview();}
