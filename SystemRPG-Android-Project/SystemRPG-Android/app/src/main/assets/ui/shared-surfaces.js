/* Shared navigation and modal behavior for the Web app and Android WebView. */
(() => {
    const chrome = [...document.querySelectorAll('body > [data-r3-app-chrome]')];
    const header = document.querySelector('body > header.r3-header');
    if(header && typeof ResizeObserver==='function') new ResizeObserver(()=>{const h=Math.ceil(header.getBoundingClientRect().height);if(h)document.documentElement.style.setProperty('--r333-header-height',h+'px');}).observe(header);
    const fullscreen = '#hunter-registration,#system-splash-screen';
    const overlays = [
        fullscreen, 'dialog', '.modal-backdrop', '.hunter-guide-backdrop',
        '#sysrpg-force-tutorial', '#v6-overlay', '#grimoire-reader-workspace',
        '#sysrpg-save-overlay', '#v7-cosmetic-preview-overlay', '#v7-story-overlay',
        '#v7-claim-overlay', '#v7-motivation-overlay', '#sysrpg-dungeon-confirm-modal',
        '#sysrpg-dungeon-entry-warning', '.v8-overlay', '.v7-quest-dialog-backdrop', '#ha-dialog'
    ].join(',');
    const candidates = new Set();
    const stack = [];
    let activeSurface;
    let scrollFrame;

    function isOpen(node) {
        if (!node.isConnected || node.hidden || node.classList.contains('hidden')) return false;
        if (node instanceof HTMLDialogElement) return node.open;
        if (node.closest('[hidden],.hidden')) return false;
        const style = getComputedStyle(node);
        return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse' && !(node.id === 'system-splash-screen' && node.classList.contains('unlocked') && style.opacity === '0');
    }

    function sync() {
        const visible = new Set([...candidates].filter(isOpen));
        for (let i = stack.length - 1; i >= 0; i--) {
            const node = stack[i];
            if (!visible.has(node)) {
                delete node.dataset.r3Layer;
                node.style.removeProperty('--r3-overlay-z');
                node.inert = false;
                stack.splice(i, 1);
            }
        }
        for (const node of visible) {
            if (!stack.includes(node)) stack.push(node);
        }
        const nativeTop = stack.filter(node => node instanceof HTMLDialogElement).at(-1);
        const top = nativeTop || stack.at(-1);
        const coversChrome = stack.some(node => node.matches(fullscreen));
        document.documentElement.classList.toggle('r3-view-covered', coversChrome);
        document.documentElement.classList.toggle('r3-modal-open', Boolean(top));
        for (const node of chrome) node.inert = Boolean(top);
        stack.forEach((node, index) => {
            node.inert = node !== top;
            if (node instanceof HTMLDialogElement || node.matches(fullscreen)) return;
            node.dataset.r3Layer = node === top ? 'active' : 'behind';
            const z = String(80000 + index);
            if (node.style.getPropertyValue('--r3-overlay-z') !== z) node.style.setProperty('--r3-overlay-z', z);
            if (!node.hasAttribute('role')) node.setAttribute('role', 'dialog');
            node.setAttribute('aria-modal', String(node === top));
        });
        activeSurface = top;
    }

    // Track direct overlays and portals. Content, stats and timer updates need no observer.
    const observer = new MutationObserver(sync);
    function watch(node) {
        if (!(node instanceof HTMLElement) || !node.matches(overlays)) return;
        if (candidates.has(node)) return;
        candidates.add(node);
        observer.observe(node, {
            attributes: true, attributeFilter: ['open', 'class', 'style', 'hidden']
        });
    }
    [...document.body.children].forEach(watch);
    new MutationObserver(records => {
        for (const record of records) {
            record.removedNodes.forEach(node => { if (!node.isConnected) candidates.delete(node); });
            record.addedNodes.forEach(watch);
        }
        sync();
    }).observe(document.body, { childList: true });
    // Reconcile portal state on Android/Web resume without reloading or unlocking.
    function resume() {
        if (document.hidden) return;
        [...document.body.children].forEach(watch);
        document.querySelectorAll('.r331-enter').forEach(node=>node.classList.remove('r331-enter'));
        sync();
        requestAnimationFrame(sync);
    }
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', resume);
    sync();

    document.addEventListener('keydown', event => {
        if (event.key !== 'Tab' || !activeSurface || activeSurface instanceof HTMLDialogElement) return;
        const stops = [...activeSurface.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')]
            .filter(node => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length);
        if (!stops.length) return;
        const selected = document.activeElement;
        if (!stops.includes(selected) || selected === (event.shiftKey ? stops[0] : stops.at(-1))) {
            event.preventDefault();
            (event.shiftKey ? stops.at(-1) : stops[0]).focus();
        }
    });

    const motionSelect=document.getElementById('r331-motion');
    function syncMotion(){const mode=['smooth','immersive','off'].includes(gameState.r331Motion)?gameState.r331Motion:'smooth';document.documentElement.dataset.r331Motion=mode;if(motionSelect)motionSelect.value=mode;document.querySelectorAll('[data-r340b-motion]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.r340bMotion===mode)));}
    motionSelect?.addEventListener('change',()=>{const old=gameState.r331Motion;gameState.r331Motion=motionSelect.value;if(saveState()!==true){if(old===undefined)delete gameState.r331Motion;else gameState.r331Motion=old;}syncMotion();});
    const fontSelect=document.getElementById('r331-font'),sound=document.getElementById('r331-sound'),sfx=document.getElementById('r331-sfx'),haptic=document.getElementById('r331-haptic');
    const visualAccent=document.getElementById('r344-accent'),visualEffects=document.getElementById('r344-effects');
    function syncVisual(){const r=document.documentElement,mode=['minimal','balanced','immersive'].includes(gameState.r344Effects)?gameState.r344Effects:'balanced';r.dataset.r344Effects=mode;r.dataset.r344Accent=gameState.r344Accent===false?'off':'on';if(visualAccent)visualAccent.checked=gameState.r344Accent!==false;if(visualEffects)visualEffects.value=mode;for(const [id,txt] of [['r344-visual-label',v6Text('Pengalaman Visual','Visual Experience','視覚体験')],['r344-accent-label',v6Text('Warna Aksen Fitur','Feature Accent Colors','機能別アクセント色')],['r344-effects-label',v6Text('Efek Visual Antarmuka','Interface Visual Effects','画面の視覚効果')],['r364-accent-hint',v6Text('Warna khas tiap fitur, atau ikuti tema utama.','Use feature colors or follow the main theme.','機能別の色、またはメインテーマの色を使用します。')],['r364-effects-hint',v6Text('Atur cahaya, kilau dan dekorasi antarmuka.','Adjust glow and decorative interface effects.','画面の発光や装飾効果を調整します。')],['r364-motion-hint',v6Text('Atur transisi halaman dan panel.','Adjust page and panel transitions.','ページやパネルの切り替え効果を調整します。')]]){const el=document.getElementById(id);if(el)el.textContent=txt;}if(visualEffects){const labels=[v6Text('Minimal','Minimal','最小'),v6Text('Seimbang','Balanced','バランス'),v6Text('Imersif','Immersive','没入型')];[...visualEffects.options].forEach((o,i)=>o.textContent=labels[i]);document.querySelectorAll('[data-r345-effect]').forEach((btn,i)=>{btn.textContent=labels[i];btn.setAttribute('aria-pressed',String(btn.dataset.r345Effect===mode));});}}
    function changeVisual(k,v){const old=gameState[k];gameState[k]=v;if(saveState()!==true){if(old===undefined)delete gameState[k];else gameState[k]=old;}syncVisual();}
    visualAccent?.addEventListener('change',()=>changeVisual('r344Accent',visualAccent.checked));visualEffects?.addEventListener('change',()=>changeVisual('r344Effects',visualEffects.value));document.querySelectorAll('[data-r345-effect]').forEach(btn=>btn.addEventListener('click',()=>changeVisual('r344Effects',btn.dataset.r345Effect)));
    function syncSettings(){syncMotion();syncVisual();if(fontSelect){fontSelect.value=RPGAppearance.resolve(gameState).family;document.querySelectorAll('[data-r340b-font]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.r340bFont===fontSelect.value)));}if(sound)sound.checked=!SoundFX.muted;if(sfx){sfx.value=Math.round(V8Core.sfxVolume()*100);document.getElementById('r331-sfx-value').textContent=sfx.value+'%';}if(haptic)haptic.checked=localStorage.getItem('system_rpg_haptic_enabled')!=='false';}
    fontSelect?.addEventListener('change',()=>setAppFontFamily(fontSelect.value));sound?.addEventListener('change',()=>{if(sound.checked===SoundFX.muted)toggleAudio();syncSettings();});
    sfx?.addEventListener('input',()=>{V8Core.setPref('sfx',sfx.value);window.HunterDiscipline?.syncConfig();document.getElementById('r331-sfx-value').textContent=sfx.value+'%';if(SoundFX.masterSfxGain)SoundFX.masterSfxGain.gain.value=1.55*V8Core.sfxVolume();const other=document.querySelector('#lofi-extra-settings input[data-pref="sfx"]');if(other){other.value=sfx.value;other.nextElementSibling.textContent=sfx.value+'%';}});
    haptic?.addEventListener('change',()=>{try{localStorage.setItem('system_rpg_haptic_enabled',String(haptic.checked));if(gameState.v88Dungeon)window.AndroidBackground?.setDungeonHaptic?.(gameState.v88Dungeon.id,haptic.checked);}catch(_){}syncSettings();});
    syncSettings();window.addEventListener('system-language-changed',syncSettings);
    function resetPageScroll(page) {
        syncMotion();
        if(page && !page.closest('.hidden')&&!document.documentElement.classList.contains('r3-modal-open')&&!document.body.classList.contains('sysrpg-tutorial-active')&&document.documentElement.dataset.r331Motion!=='off'){
            page.classList.remove('r331-enter');void page.offsetWidth;page.classList.add('r331-enter');
        }

        cancelAnimationFrame(scrollFrame);
        const reset = () => {
            const nodes=new Set([document.scrollingElement,document.documentElement,document.body,document.querySelector('main.r3-main'),page]);
            for(let ancestor=page?.parentElement;ancestor&&ancestor!==document.body;ancestor=ancestor.parentElement){if(ancestor.scrollHeight>ancestor.clientHeight&&/(auto|scroll)/.test(getComputedStyle(ancestor).overflowY))nodes.add(ancestor);}
            for(const node of nodes){if(node){node.scrollTop=0;node.scrollLeft=0;}}
        };
        reset();
        scrollFrame = requestAnimationFrame(() => {
            if (!document.body.classList.contains('sysrpg-tutorial-active') &&
                !page?.closest('.hidden')) reset();
        });
    }

    window.R3Surfaces = {syncSettings, resume,
        refresh: sync,
        resetPageScroll,
        back() {
            sync();
            if (!activeSurface) return false;
            if (activeSurface.matches(fullscreen)) return true;
            if (activeSurface.id === 'hunter-health-guide-modal') {
                closeHunterHealthGuide();
                return true;
            }
            if (activeSurface.id === 'font-settings-modal') {
                if(!window.R337Settings?.back())closeFontSettingsModal();
                return true;
            }
            const dismiss = activeSurface.querySelector('[data-r3-dismiss]');
            if (dismiss) {
                dismiss.click();
                return true;
            }
            if (activeSurface.classList.contains('modal-backdrop') && activeSurface.id) {
                closeModal(activeSurface.id);
                return true;
            }
            return false;
        }
    };
})();
