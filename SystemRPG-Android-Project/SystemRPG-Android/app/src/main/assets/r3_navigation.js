/* R3 navigation uses the existing views, modals and settings. */
(() => {
    const menu = document.getElementById('ma-menu');
    const trigger = document.getElementById('ma-menu-button');
    const close = document.getElementById('ma-menu-close');
    const text = {
        treasuryCalculator: ['Kalkulator belanja', 'Shopping Calculator', '買い物電卓'],
        menu: ['Menu sistem', 'System menu', 'システムメニュー'],
        close: ['Tutup', 'Close', '閉じる'],
        settings: ['Pengaturan sistem', 'System Settings', 'システム設定'],
        navigation: ['Navigasi utama', 'Main navigation', 'メインナビゲーション'],
        hunter: ['Hunter', 'Hunter', 'ハンター'],
        personal: ['Personal', 'Personal', '個人'],
        training: ['Pelatihan', 'Training', 'トレーニング'],
        system: ['Sistem', 'System', 'システム'],
        growth: ['Perkembangan Hunter', 'Hunter Growth', 'ハンターの成長'],
        appearance: ['Penampilan Hunter', 'Hunter Appearance', 'ハンターの外見'],
        equipment: ['Perlengkapan Hunter', 'Hunter Equipment', 'ハンター装備'],
        rank: ['Rank & Pencapaian', 'Rank & Achievements', 'ランクと実績'],
        titles: ['Gelar Hunter', 'Hunter Titles', 'ハンター称号'],
        oracle: ['✦ System Oracle', '✦ System Oracle', '✦ システムオラクル'],
        habit: ['Pelacak Kebiasaan & Riwayat', 'Habit Tracker & History', '習慣トラッカーと履歴'],
        journal: ['Jurnal Hunter', 'Hunter Journal', 'ハンター日記'],
        notes: ['Catatan Hunter', 'Hunter Notes', 'ハンターノート'],
        sanctuary: ['Hunter Sanctuary', 'Sanctuary', 'ハンターの部屋'],
        shadow: ['Shadow Conquest', 'Shadow Conquest', 'シャドウ征服'],
        academy: ['Akademi Hunter', 'Hunter Academy', 'ハンターアカデミー'],
        library: ['Perpustakaan Pengetahuan', 'Knowledge Library', '知識ライブラリ'],
        themes: ['Tema', 'Themes', 'テーマ'],
        backup: ['Cadangkan & Pulihkan', 'Backup & Restore', 'バックアップと復元'],
        tutorial: ['Tutorial', 'Tutorial', 'チュートリアル'],
        guide: ['Panduan Survival', 'Survival Guide', 'サバイバルガイド'],
        audio: ['Suara', 'Sound', 'サウンド'],
        nextQuote: ['Petuah berikutnya', 'Next quote', '次の言葉'],
        addQuote: ['+ Kutipan', '+ Quote', '＋ 言葉'],
        streak: ['Hari streak', 'Day streak', '連続日数'],
        shields: ['Perisai streak', 'Freeze shield', '継続シールド'],
        gold: ['Gold', 'Gold', 'ゴールド'],
        crystals: ['Kristal Raid', 'Raid Crystals', 'レイドクリスタル'],
        hunterStatus: ['Status Hunter', 'Hunter Status', 'ハンターステータス'],
        levelShort: ['Lv.', 'Lv.', 'Lv.'],
        job: ['Pekerjaan', 'Job', '職業'],
        roadmap: ['Peta rank', 'Rank roadmap', 'ランク一覧'],
        rankTitle: ['Peta Rank Hunter', 'Hunter Rank Roadmap', 'ハンターランク一覧'],
        rankDescription: ['Rank ditentukan oleh level Hunter dan rata-rata atribut. Rank lebih tinggi membuka bonus pasif.', 'Rank depends on Hunter level and average attribute level. Higher ranks unlock passive bonuses.', 'ランクはハンターレベルと平均能力値で決まります。上位ランクではパッシブボーナスが解放されます。'],
        active: ['Aktif', 'Active', '進行中'],
        completed: ['Selesai', 'Completed', '完了'],
        all: ['Semua', 'All', 'すべて'],
        questIntro: ['Target hari ini', 'Make today count', '今日の目標'],
        questBoard: ['Papan Quest', 'Quest Board', 'クエストボード'],
        dailyHabits: ['Kebiasaan harian', 'Daily habits', '毎日の習慣'],
        clearSearch: ['Hapus pencarian', 'Clear search', '検索をクリア'],
        questTools: ['Alat quest', 'Quest tools', 'クエストツール'],
        dungeonHeading: ['Dungeon', 'Dungeon', 'ダンジョン'],
        gatewayTitle: ['Gerbang Dungeon', 'Dungeon Gateway', 'ダンジョンゲート'],
        gatewayEyebrow: ['LATIH · FOKUS · TAKLUKKAN', 'TRAIN · FOCUS · CONQUER', '鍛錬・集中・征服'],
        gatewaySubtitle: ['Pilih tantangan berikutnya.', 'Choose your next challenge.', '次の挑戦を選びましょう。'],
        gatewayFocus: ['Focus & Grimoire', 'Focus & Grimoire', '集中・魔導書'],
        gatewayFocusHint: ['Focus Raid · Lofi · Pustaka PDF', 'Focus Raid · Lofi · PDF Library', '集中レイド・ローファイ・PDFライブラリ'],
        gatewayAcademy: ['Akademi Hunter', 'Hunter Academy', 'ハンターアカデミー'],
        gatewayAcademyHint: ['Kosakata · Kanji · Kuis', 'Vocabulary · Kanji · Quiz', '語彙・漢字・クイズ'],
        gatewayBoss: ['Boss Mingguan', 'Weekly Boss', '週間ボス'],
        gatewayBossHint: ['Pertarungan · Kristal Raid', 'Battle · Raid Crystals', '戦闘・レイドクリスタル'],
        shopBalance: ['Saldo kamu', 'Your balance', '所持残高']
    };
    const label = key => v6Text(...text[key]);
    function localize() {
        document.querySelectorAll('[data-r3-text]').forEach(node => {
            node.textContent = label(node.dataset.r3Text);
        });
        document.querySelectorAll('[data-r3-label]').forEach(node => {
            node.setAttribute('aria-label', label(node.dataset.r3Label));
        });
        trigger.setAttribute('aria-label', label('menu'));
        const settings = document.getElementById('btn-font-settings');
        settings.setAttribute('aria-label', label('settings'));
        settings.title = label('settings');
    }

    function reveal(tab, id, prepare = () => {}) {
        switchTab(tab);
        const panel = document.getElementById(`tab-${tab}`);
        if (panel.classList.contains('hidden')) return;
        prepare();
        const target = document.getElementById(id);
        if (!target) return;
        if (target instanceof HTMLDetailsElement) target.open = true;
        target.querySelector('summary, button')?.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
    }

    function revealSettings(id) {
        openFontSettingsModal();
        const target = document.getElementById(id);
        const group = target.closest('details');
        if (group) group.open = true;
        target.scrollIntoView({ block: 'nearest' });
    }

    const routes = {
        growth: () => reveal('status', 'v7-growth-section', () => {
            if (document.getElementById('v7-growth-details').hidden) V7Growth.toggle();
        }),
        appearance: () => reveal('shop', 'v7-appearance-details'),
        equipment: () => reveal('shop', 'rpg98-equip-heading'),
        rank: () => openRankRoadmapModal(),
        titles: () => openTitlesModal(),
        oracle: () => reveal('status', 'quick-oracle-card'),
        habit: () => reveal('status', 'unified-history-content'),
        journal: () => V6.openJournal(),
        notes: () => RPGUnified.openNotes(),
        sanctuary: () => document.querySelector('#v82-sanctuary-entry [data-v8-sanctuary]')?.click(),
        shadow: () => reveal('dungeon', 'v96-shadow', () => switchDungeonSubMode('focus', true)),
        academy: () => reveal('dungeon', 'v89-academy-nav', () => switchDungeonSubMode('flashcard', true)),
        library: () => V6.openLibrary(),
        themes: () => revealSettings('v94-theme-title'),
        backup: () => revealSettings('sysrpg-backup-settings'),
        tutorial: () => document.getElementById('r3-tutorial-entry').click(),
        guide: () => openHunterHealthGuide(),
        audio: () => toggleAudio()
    };

    function refreshIdentity() {
        const livePortrait = document.getElementById('player-portrait-render');
        const drawerPortrait = document.getElementById('r3-menu-portrait');
        const liveImage = livePortrait.querySelector('img');
        if (liveImage) {
            const image = document.createElement('img');
            image.src = liveImage.src;
            image.alt = '';
            drawerPortrait.replaceChildren(image);
        } else {
            drawerPortrait.replaceChildren(...Array.from(livePortrait.childNodes, node => node.cloneNode(true)));
        }
        document.getElementById('r3-menu-name').textContent = document.getElementById('player-name-display').textContent;
        document.getElementById('r3-menu-rank').textContent =
            `${label('levelShort')} ${document.getElementById('player-level').textContent} · ${document.getElementById('player-rank-badge').textContent.trim()}`;
    }

    trigger.addEventListener('click', () => {
        refreshIdentity();
        SoundFX.playClick();
        menu.showModal();
    });
    close.addEventListener('click', () => {
        SoundFX.playClick();
        menu.close();
    });
    const openDisclosures = ':is(.r3-quest-tools,.r3-schedule-menu,.r3-quest-row-actions)[open]';
    document.addEventListener('click', event => {
        const button = event.target.closest('[data-r3-route]');
        if (button) {
            if (menu.open) menu.close();
            if (button.closest('#modal-rank-roadmap')) closeModal('modal-rank-roadmap');
            routes[button.dataset.r3Route]();
        } else if (event.target === menu) {
            const bounds = menu.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) menu.close();
        }
        document.querySelectorAll(openDisclosures).forEach(disclosure => {
            if (!disclosure.contains(event.target) || event.target.closest('button')) disclosure.open = false;
        });
    });
    window.R3Navigation = {
        back() {
            const open = document.querySelector(openDisclosures);
            if (!open || open.closest('.hidden')) return false;
            open.open = false;
            open.querySelector('summary').focus({ preventScroll: true });
            return true;
        }
    };
    window.addEventListener('system-language-changed', localize);
    localize();
})();
