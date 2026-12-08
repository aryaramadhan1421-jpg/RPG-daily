/* Theme and font APIs, Settings modal, and appearance preview controller. */

// ==========================================
// 13. PENGATURAN FONT DINAMIS
// ==========================================
const FONT_SCALES = {
    small: '14.25px',
    normal: '15px',
    large: '15.75px'
};

const FONT_FAMILIES = {
    cyber: "'Orbitron', sans-serif",
    clean: "'Inter', system-ui, -apple-system, sans-serif",
    tactical: "'Rajdhani', sans-serif",
    modern: "'Outfit', 'Noto Sans CJK JP', system-ui, sans-serif"
};

const SYSRPG_THEME_KEY = 'sysrpg_theme';
const ALLOWED_THEMES = ['cyber', 'crimson', 'cobalt', 'solar', 'cursed', 'emerald', 'monarch'];

function syncThemeChips(themeName) {
    const activeTheme = ALLOWED_THEMES.includes(themeName) ? themeName : 'cyber';
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-theme-choice') === activeTheme);
    });
}

function v94ApplyTheme(){
    const root=document.documentElement,chosen=ALLOWED_THEMES.includes(gameState.uiTheme)?gameState.uiTheme:'cyber';
    root.dataset.theme=chosen;root.dataset.mode=gameState.uiMode==='light'?'light':'dark';
    if(typeof v941SyncPreview==='function')v941SyncPreview();
}
function v94SetAppearance(theme,mode){
    const oldTheme=gameState.uiTheme,oldMode=gameState.uiMode;
    gameState.uiTheme=ALLOWED_THEMES.includes(theme)?theme:'cyber';gameState.uiMode=mode==='light'?'light':'dark';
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
    const modal = document.getElementById('font-settings-modal');
    if (modal) {
        window.R3Surfaces?.syncSettings?.();
        modal.classList.remove('hidden');
        modal.scrollTop = 0; // Always open Settings at the top on small screens.
    }
}

function closeFontSettingsModal() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const modal = document.getElementById('font-settings-modal');
    if (modal) modal.classList.add('hidden');
    v941ResetPreview(false);
}

function applySavedFontSettings() {
    const scaleKey = (typeof gameState !== 'undefined' && gameState.fontScale) || localStorage.getItem('sysrpg_zoom_key') || 'normal';
    const famKey = (typeof gameState !== 'undefined' && gameState.fontFamily) || localStorage.getItem('sysrpg_ffam_key') || 'clean';

    document.documentElement.style.setProperty('--app-font-scale', FONT_SCALES[scaleKey] || '15px');
    document.documentElement.dataset.rpgTextScale=scaleKey;
    document.documentElement.dataset.r3Font = ['clean','cyber','tactical'].includes(famKey)?famKey:'clean';
    document.documentElement.style.setProperty('--app-display-font', famKey==='cyber'?'Outfit, Inter, sans-serif':famKey==='tactical'?'Inter, Arial, sans-serif':'Inter, Arial, sans-serif');

    const btnInactive = 'padding: 0.55rem 0.25rem; border-radius: 0.5rem; border: 1px solid var(--v941-line); background: var(--v941-panel); font-size: 11px; font-weight: 700; color: var(--text-main);';
    const btnActive = 'padding: 0.55rem 0.25rem; border-radius: 0.5rem; border: 1px solid var(--v941-a); background: var(--v941-accent-surface); font-size: 11px; font-weight: 700; color: var(--v941-a);';

    document.querySelectorAll('.font-scale-btn').forEach(btn => {
        btn.style.cssText = btnInactive;
    });
    const activeScaleBtn = document.getElementById(`font-scale-${scaleKey}`);
    if (activeScaleBtn) {
        activeScaleBtn.style.cssText = btnActive;
    }

    document.querySelectorAll('.font-fam-btn').forEach(btn => {
        btn.style.cssText = btnInactive;
    });
    const activeFamBtn = document.getElementById(`font-fam-${famKey}`);
    if (activeFamBtn) {
        activeFamBtn.style.cssText = btnActive;
    }
}

function setAppFontScale(scaleKey) {
    localStorage.setItem('sysrpg_zoom_key', scaleKey);
    if (typeof gameState !== 'undefined') {
        gameState.fontScale = scaleKey;
        if (typeof saveState === 'function') saveState();
    }
    applySavedFontSettings();
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
}

function setAppFontFamily(famKey) {
    localStorage.setItem('sysrpg_ffam_key', famKey);
    if (typeof gameState !== 'undefined') {
        gameState.fontFamily = famKey;
        if (typeof saveState === 'function') saveState();
    }
    applySavedFontSettings();
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
}


function initSystemThemeOnLoad() {
    let saved = 'cyber';
    if (typeof gameState !== 'undefined' && gameState.uiTheme && ALLOWED_THEMES.includes(gameState.uiTheme)) {
        saved = gameState.uiTheme;
    } else {
        try {
            saved = localStorage.getItem(SYSRPG_THEME_KEY) || 'cyber';
        } catch (_) {}
    }
    document.documentElement.setAttribute('data-theme', ALLOWED_THEMES.includes(saved) ? saved : 'cyber');
    if(!ALLOWED_THEMES.includes(gameState.uiTheme))gameState.uiTheme=ALLOWED_THEMES.includes(saved)?saved:'cyber';
    v94ApplyTheme();
}

function v94Localize(){const words={"v94-theme-title":['Tema Hunter','Hunter Theme','ハンターテーマ'],"v94-mode-label":['Mode tampilan','Appearance mode','表示モード'],"v94-dark":['Gelap','Dark','ダーク'],"v94-light":['Terang','Light','ライト'],"v94-sort-label":['Urutan quest','Quest order','クエスト順'],"v94-sort-manual":['Manual','Manual','手動'],"v94-sort-time":['Waktu','Time','時間順'],"v94-custom-opt":['Durasi custom','Custom duration','時間を指定'],"v94-custom-apply":['Terapkan','Apply','適用'],"v94-fade-text":['Fade-out 15 detik','15-second fade-out','15秒フェードアウト']};for(const [id,a] of Object.entries(words)){const e=document.getElementById(id);if(e)e.textContent=v6Text(...a);}const lab=document.getElementById('v91-timer-label');if(lab)lab.textContent=v6Text('Sleep Timer','Sleep Timer','スリープタイマー');}

/* V9.4.1: transactional, local theme preview; never write game data until Apply. */
var v941Draft;
function v941Saved(){return {theme:ALLOWED_THEMES.includes(gameState.uiTheme)?gameState.uiTheme:'cyber',mode:gameState.uiMode==='light'?'light':'dark'};}
function v941SyncPreview(){
 const actual=v941Saved(), d=v941Draft||actual, preview=document.getElementById('v941-preview');
 if(!preview)return;
 preview.dataset.theme=d.theme;preview.dataset.mode=d.mode;
 document.querySelectorAll('[data-r3-theme-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.r3ThemeMode === d.mode));
 });
 document.querySelectorAll('[data-theme-choice]').forEach(b=>{const yes=b.dataset.themeChoice===d.theme;b.classList.toggle('is-active',yes);b.setAttribute('aria-pressed',String(yes));b.dataset.mode=d.mode;});
 const changed=d.theme!==actual.theme||d.mode!==actual.mode;
 const current=document.getElementById('v941-current');if(current){const labelNode=document.querySelector(`[data-theme-choice="${actual.theme}"] .v941-theme-name`)||document.querySelector(`[data-theme-choice="${actual.theme}"] span:nth-child(2)`);const label=(labelNode?.textContent||actual.theme)+' · '+(actual.mode==='light'?v6Text('Terang','Light','ライト'):v6Text('Gelap','Dark','ダーク'));if(current.textContent!==label)current.textContent=label;}
 const apply=document.getElementById('v941-apply'),cancel=document.getElementById('v941-cancel');if(apply)apply.disabled=!changed;if(cancel)cancel.disabled=!changed;
}
function v941Message(s){const n=document.getElementById('v941-theme-note');if(n&&n.textContent!==s)n.textContent=s;}
function v941ResetPreview(sound){v941Draft=null;v941SyncPreview();v941Message(v6Text('Pilih tema dan mode untuk melihat pratinjau.','Select a theme and mode to preview.','テーマとモードを選んでプレビューします。'));if(sound)SoundFX.playClick();}
function v941Choose(theme){if(!ALLOWED_THEMES.includes(theme))return;v941Draft={...(v941Draft||v941Saved()),theme};v941SyncPreview();v941Message(v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'));SoundFX.playClick();}
function v941ChooseMode(mode){if(!['dark','light'].includes(mode))return;v941Draft={...(v941Draft||v941Saved()),mode};v941SyncPreview();v941Message(v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'));SoundFX.playClick();}
function v941Commit(){if(!v941Draft)return;const d={...v941Draft};if(v94SetAppearance(d.theme,d.mode)){v941Draft=null;v941SyncPreview();v941Message(v6Text('Tema berhasil diterapkan.','Theme applied.','テーマを適用しました。'));}else{v941SyncPreview();v941Message(v6Text('Gagal menyimpan. Tema lama dipertahankan.','Save failed. Previous theme retained.','保存できませんでした。以前のテーマを保持します。'));}}
function v941Localize(){const words={"v941-settings-title":['Pengaturan Sistem','System Settings','システム設定'],"v94-theme-title":['Tampilan & Tema','Appearance & Theme','表示とテーマ'],"v941-font-title":['Ukuran teks','Text size','文字サイズ'],"v941-lang-title":['Bahasa','Language','言語'],"v941-help-title":['Panduan aplikasi','Help & guide','ヘルプとガイド'],"v941-data-title":['Backup & data','Backup & data','バックアップとデータ'],"v941-preview-label":['PRATINJAU','PREVIEW','プレビュー'],"v941-close-label":['✕ Tutup','✕ Close','✕ 閉じる'],"v941-cancel":['Batal','Cancel','キャンセル'],"v941-apply":['Terapkan tema','Apply theme','テーマを適用']};for(const [id,a] of Object.entries(words)){const el=document.getElementById(id);const s=v6Text(...a);if(el&&el.textContent!==s)el.textContent=s;}v941SyncPreview();}
