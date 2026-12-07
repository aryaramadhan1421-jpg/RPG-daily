/* Alpha 1 navigation delegates to the existing screens and controls. */
(() => {
    const menu = document.getElementById('ma-menu');
    const trigger = document.getElementById('ma-menu-button');
    const close = document.getElementById('ma-menu-close');
    const settings = document.getElementById('btn-font-settings');

    const labels = {
        menu: ['Menu', 'Menu', 'メニュー'],
        close: ['Tutup', 'Close', '閉じる'],
        settings: ['Pengaturan System', 'System Settings', 'システム設定'],
        hunter: ['Hunter', 'Hunter', 'ハンター'],
        personal: ['Personal', 'Personal', '個人'],
        system: ['System', 'System', 'システム'],
        growth: ['Perkembangan Hunter', 'Hunter Growth', 'ハンターの成長'],
        appearance: ['Penampilan Hunter', 'Hunter Appearance', 'ハンターの外見'],
        journal: ['Jurnal Hunter', 'Hunter Journal', 'ハンター日記'],
        notes: ['Catatan Hunter', 'Hunter Notes', 'ハンターノート'],
        sanctuary: ['Hunter Sanctuary', 'Hunter Sanctuary', 'ハンターの部屋'],
        shadow: ['Shadow Conquest', 'Shadow Conquest', 'シャドウ征服'],
        library: ['Perpustakaan Pengetahuan', 'Knowledge Library', '知識ライブラリ'],
        guide: ['Panduan Survival', 'Survival Guide', 'サバイバルガイド']
    };

    function localize() {
        const label = key => v6Text(...labels[key]);
        trigger.setAttribute('aria-label', label('menu'));
        close.setAttribute('aria-label', label('close'));
        settings.setAttribute('aria-label', label('settings'));
        settings.title = label('settings');
        menu.querySelectorAll('[data-ma-label]').forEach(node => {
            node.textContent = label(node.dataset.maLabel);
        });
    }

    function reveal(tab, id, expand, prepare = () => {}) {
        switchTab(tab);
        const target = document.getElementById(id);
        if (!target || target.closest('.tab-content.hidden')) return;
        prepare();
        expand(target);
        const focusTarget = target.querySelector('summary, button');
        focusTarget?.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
    }

    const openDetails = target => { target.open = true; };
    const routes = {
        growth: () => reveal('status', 'v7-growth-section', target => {
            if (target.querySelector('#v7-growth-details').hidden) V7Growth.toggle();
        }),
        appearance: () => reveal('shop', 'v7-appearance-details', openDetails),
        journal: () => V6.openJournal(),
        notes: () => RPGUnified.openNotes(),
        sanctuary: () => document.querySelector('#v82-sanctuary-entry [data-v8-sanctuary]')?.click(),
        shadow: () => reveal('dungeon', 'v96-shadow', openDetails, () => {
            if (document.getElementById('dungeon-mode-focus').classList.contains('hidden')) {
                switchDungeonSubMode('focus', true);
            }
        }),
        library: () => V6.openLibrary(),
        guide: () => openHunterHealthGuide()
    };

    trigger.addEventListener('click', () => {
        localize();
        SoundFX.playClick();
        menu.showModal();
    });
    close.addEventListener('click', () => {
        SoundFX.playClick();
        menu.close();
    });
    menu.addEventListener('click', event => {
        const button = event.target.closest('[data-ma-route]');
        if (button) {
            menu.close();
            routes[button.dataset.maRoute]();
        } else if (event.target === menu &&
            (event.clientX < menu.getBoundingClientRect().left ||
             event.clientX > menu.getBoundingClientRect().right)) {
            menu.close();
        }
    });

    new MutationObserver(localize).observe(document.documentElement, {
        attributes: true, attributeFilter: ['lang']
    });
    localize();
})();
