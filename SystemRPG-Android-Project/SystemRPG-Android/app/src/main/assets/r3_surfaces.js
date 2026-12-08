/* Shared navigation and modal behavior for the Web app and Android WebView. */
(() => {
    const chrome = [...document.querySelectorAll('body > [data-r3-app-chrome]')];
    const fullscreen = '#hunter-registration,#system-splash-screen';
    const overlays = [
        fullscreen, 'dialog', '.modal-backdrop', '.hunter-guide-backdrop',
        '#sysrpg-force-tutorial', '#v6-overlay', '#grimoire-reader-workspace',
        '#sysrpg-save-overlay', '#v7-cosmetic-preview-overlay', '#v7-story-overlay',
        '#v7-claim-overlay', '#v7-motivation-overlay', '#sysrpg-dungeon-confirm-modal',
        '#sysrpg-dungeon-entry-warning', '.v8-overlay', '.v7-quest-dialog', '#ha-dialog'
    ].join(',');
    const candidates = new Set();
    const stack = [];
    let activeSurface;
    let scrollFrame;

    function isOpen(node) {
        if (!node.isConnected || node.hidden || node.classList.contains('hidden')) return false;
        if (node instanceof HTMLDialogElement) return node.open;
        const style = getComputedStyle(node);
        return style.display !== 'none' && style.visibility !== 'hidden';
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
    window.addEventListener('pageshow', sync);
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

    function resetPageScroll(page) {
        cancelAnimationFrame(scrollFrame);
        const reset = () => {
            for (const node of new Set([document.scrollingElement, document.querySelector('main.r3-main'), page])) {
                node?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            }
        };
        reset();
        scrollFrame = requestAnimationFrame(() => {
            if (!document.body.classList.contains('sysrpg-tutorial-active') &&
                !page?.closest('.hidden')) reset();
        });
    }

    window.R3Surfaces = {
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
                closeFontSettingsModal();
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
