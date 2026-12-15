/* R3 navigation uses the existing views, modals and settings. */
(() => {
    const menu = document.getElementById('ma-menu');
    const trigger = document.getElementById('ma-menu-button');
    const close = document.getElementById('ma-menu-close');
    const text = {
        statusIntro: ["Setiap hari adalah kesempatan untuk berkembang.", "Every day is a chance to grow.", "毎日が成長のチャンス。"],
        shopIntro: ["Persiapkan tantangan berikutnya.", "Prepare for your next challenge.", "次の挑戦に備えよう。"],
        treasuryIntro: ["Kelola sumber daya dunia nyata.", "Manage your real-world resources.", "現実の資産を管理しよう。"],
        personalSystem: ["Sistem Personal", "Personal System", "パーソナルシステム"],
        habitHint: ["Pantau konsistensimu", "Track your consistency", "習慣の継続を確認"],
        analyticsHint: ["Pantau konsistensi kebiasaanmu", "Track your habit consistency", "習慣の継続状況を確認"],
        journalHint: ["Refleksikan harimu", "Reflect on your day", "一日を振り返る"],
        notesHint: ["Catat pemikiranmu", "Capture your thoughts", "考えを記録する"],
        sanctuaryHint: ["Ruang pribadimu", "Your personal space", "自分だけの空間"],

        back: ['Kembali', 'Back', '戻る'],
        hudCrystals: ['Kristal','Crystals','結晶'], hudFreeze: ['Freeze','Freeze','シールド'], hudStreak: ['Streak','Streak','連続日数'],
        survivalHint: ["Persediaan untuk memulihkan dan melindungi Hunter.","Supplies to restore and protect your Hunter.","ハンターの回復と保護に必要な物資。"],
        personalRewardsHint: ["Tukar Gold untuk hadiah pribadi.","Redeem Gold for personal rewards.","ゴールドを個人の報酬に交換。"],
        equipmentHint: ["Perlengkapan untuk petualangan berikutnya.","Gear for your next adventure.","次の冒険に備える装備。"],
        cosmeticsHint: ['Jelajahi skin pedang, frame, fingerprint dan aura.','Explore swords, frames, fingerprints and auras.','剣・フレーム・指紋・オーラのコレクション'],
        cosmeticSwords: ['Senjata','Weapons','武器'], cosmeticFrames: ['Bingkai','Frames','フレーム'], cosmeticFingerprints: ['Sidik Jari','Fingerprints','指紋'], cosmeticAuras: ['Aura','Auras','オーラ'],
        todayHabits: ['Habit hari ini','Today’s Habits','今日の習慣'],
        details: ['Lihat detail ›','View details ›','詳細を見る ›'],
        disciplineHint: ['Kebiasaan digital · batas aplikasi','Digital awareness · app restrictions','デジタル習慣・アプリ制限'],
        shadowHint: ['Tantangan pribadi · milestone','Personal challenges · milestones','個人の挑戦・節目'],
        motion: ['Animasi','Motion','アニメーション'], smooth: ['Halus','Smooth','スムーズ'], immersive: ['Imersif','Immersive','没入型'], off: ['Mati','Off','オフ'],
        fontStyle: ['Gaya font','Font style','フォントスタイル'], audioFeedback: ['Suara & umpan balik','Audio & feedback','音声・フィードバック'], sfxVolume: ['Volume efek suara','Sound effect volume','効果音音量'], haptic: ['Getaran','Haptic feedback','触覚フィードバック'],
        customMinutes: ['Menit kustom (1–180)','Custom minutes (1–180)','時間を指定（1〜180分）'],
        academyReset: ['Reset progres deck', 'Reset deck progress', 'デッキの進捗をリセット'],
        analytics: ['Statistik Kebiasaan', 'Habit Statistics', '習慣統計'],
        historyDate: ['Tanggal riwayat', 'History date', '履歴の日付'],
        historyToday: ['Hari ini', 'Today', '今日'],
        historySelect: ['Pilih hari untuk melihat riwayat', 'Select a day to view its history', '日付を選んで履歴を表示'],
        dailySettings: ['Evaluasi harian & pengingat', 'Daily evaluation & reminders', '日次評価とリマインダー'],
        deepFocus: ['Deep Focus Raid','Deep Focus Raid','ディープ集中レイド'],
        focusGate: ['Gerbang Dungeon','Instant Dungeon Gate','ダンジョンゲート'],
        focusQuest: ['Tautkan quest fokus (opsional)','Link a focus quest (optional)','集中クエストを関連付ける（任意）'],
        ambientFocus: ['Audio fokus','Ambient focus','集中用サウンド'],
        dungeonLibraries: ['Perpustakaan','Libraries','ライブラリ'],
        pdfLibrary: ['Perpustakaan PDF','PDF Library','PDFライブラリ'],
        pdfLibrarySub: ['Dokumen yang telah diimpor','Your imported documents','インポートしたドキュメント'],
        importPdf: ['＋ Impor PDF','＋ Import PDF','＋ PDFをインポート'],
        searchShop: ['Cari item atau hadiah…','Search items or rewards…','アイテムや報酬を検索…'],
        fingerprintHold: ['Tahan fingerprint untuk Awakening','Hold fingerprint to awaken','指紋を長押しして覚醒'],
        fingerprintHint: ['Autentikasi Hunter diperlukan untuk masuk.','Hunter authentication is required to enter.','入るにはハンター認証が必要です。'],
        clearShopSearch: ['Hapus pencarian','Clear search','検索をクリア'],
        editHunterName: ['Ubah nama Hunter','Edit Hunter name','ハンター名を編集'],
        editHunterPhoto: ['Ganti foto Hunter','Change Hunter photo','ハンターの写真を変更'],
        rewardName: ['Nama item atau hadiah','Item or reward name','アイテムまたは報酬の名前'],
        goldPrice: ['Harga (Gold)','Price (Gold)','価格（Gold）'],
        itemEffect: ['Efek item','Item effect','アイテムの効果'],
        realLifeReward: ['Hadiah dunia nyata','Real-life reward','現実のご褒美'],
        saveReward: ['Simpan hadiah','Save reward','報酬を保存'],
        rewardPlaceholder: ['Contoh: Beli kopi','Example: Buy coffee','例：コーヒーを買う'],
        systemShop: ['Toko Sistem','System Shop','システムショップ'],
        survivalShop: ['Toko Survival','Survival Shop','サバイバルショップ'],
        shopPotions: ['Ramuan pemulihan','Recovery potions','回復ポーション'],
        shopPotionsHint: ['Pulihkan HP secara instan','Instant HP recovery','すぐにHPを回復'],
        personalRewards: ['Hadiah Pribadi','Personal Rewards','個人報酬'],
        equipmentShop: ['Toko Perlengkapan','Equipment Shop','装備ショップ'],
        cosmeticsLuxury: ['Kosmetik & Koleksi','Cosmetics & Luxury','装飾とコレクション'],
        mysteryChest: ['Peti Misteri','Mystery Chest','ミステリーチェスト'],
        rewardOdds: ['Peluang hadiah','Reward odds','報酬の確率'],
        purchaseHistory: ['Riwayat Pembelian','Purchase History','購入履歴'],
        newReward: ['Hadiah pribadi baru','New personal reward','個人報酬を追加'],
        equipmentSub: ['Pasang perlengkapan · efek pasif','Equip owned items · passive buffs','所持アイテムを装備・パッシブ効果'],
        appearanceSub: ['Sesuaikan Hunter kamu','Personalize your Hunter','ハンターをカスタマイズ'],
        activeSlots: ['Slot aktif','Active slots','アクティブスロット'],
        ownedEquipment: ['Perlengkapan dimiliki','Owned equipment','所持装備'],
        modernTypography: ['Modern UI · tipografi konsisten', 'Modern UI · consistent typography', 'Modern UI · 統一された書体'],
        treasuryCalculator: ['Kalkulator belanja', 'Shopping Calculator', '買い物電卓'],
        treasuryVault: ['Brankas Keuangan', 'Treasury Vault', '財務金庫'],
        treasuryNet: ["Selisih bersih", "Net Difference", "収支差額"],
        treasuryPeriodTransactions: ["Transaksi periode ini", "Transactions in this period", "期間内の取引"],
        treasuryBalance: ['Saldo', 'Balance', '残高'],
        treasuryIncome: ['Pemasukan', 'Income', '収入'],
        treasuryExpense: ['Pengeluaran', 'Expense', '支出'],
        treasuryIncomeOption: ['↗ Pemasukan', '↗ Income', '↗ 収入'],
        treasuryExpenseOption: ['↘ Pengeluaran', '↘ Expense', '↘ 支出'],
        treasuryRecord: ['Catat transaksi', 'Record transaction', '取引を記録'],
        treasuryTransactions: ['Transaksi', 'Transactions', '取引'],
        treasuryCashflow: ['Dasbor arus kas', 'Cashflow dashboard', '収支ダッシュボード'],
        treasuryType: ['Jenis arus kas', 'Cashflow type', '収支区分'],
        treasuryCategory: ['Kategori', 'Category', 'カテゴリ'],
        treasuryManage: ['Kelola kategori', 'Manage categories', 'カテゴリ管理'],
        treasuryAddCategory: ['Tambah kategori', 'Add category', 'カテゴリを追加'],
        treasuryDetails: ['Rincian transaksi', 'Transaction details', '取引詳細'],
        treasuryDate: ['Tanggal', 'Date', '日付'],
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
        streakCard: ['Kartu Pencapaian', 'Achievement Card', '達成カード'],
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
        gatewayFocus: ['Focus & Grimoire', 'Focus & Grimoire', 'Focus & Grimoire'],
        gatewayFocusHint: ['Focus Raid · Lofi · Pustaka PDF', 'Focus Raid · Lofi · PDF Library', '集中レイド・ローファイ・PDFライブラリ'],
        gatewayAcademy: ['Akademi Hunter', 'Hunter Academy', 'ハンターアカデミー'],
        shadowConquest: ['Shadow Conquest', 'Shadow Conquest', 'Shadow Conquest'],
        weeklyBoss: ['Weekly Boss', 'Weekly Boss', 'Weekly Boss'],
        quickAccess: ['Akses Cepat', 'Quick Access', 'クイックアクセス'],
        focus: ['Deep Focus', 'Deep Focus', 'Deep Focus'],
        pdf: ['Pustaka PDF', 'PDF Library', 'PDFライブラリ'],
        reviewCenter: ['Review Center', 'Review Center', 'Review Center'],
        gatewayAcademyHint: ['Kosakata · Kana · Kanji', 'Vocabulary · Kana · Kanji', '語彙・かな・漢字'],
        gatewayBoss: ['Boss Mingguan', 'Weekly Boss', '週間ボス'],
        gatewayBossHint: ['Pertarungan · Kristal Raid', 'Battle · Raid Crystals', '戦闘・レイドクリスタル'],
        shopBalance: ['Saldo kamu', 'Your balance', '所持残高']
    };
    const protectedNames=new Set(["personalSystem", "analytics", "habit", "hunterStatus", "questBoard", "gatewayTitle", "systemShop", "treasuryVault", "oracle", "journal", "notes", "sanctuary", "academy", "gatewayAcademy", "gatewayBoss", "weeklyBoss", "shadowConquest", "growth", "gatewayFocus", "hudCrystals", "hudFreeze", "hudStreak", "shadow", "deepFocus"]);
    const label = key => protectedNames.has(key)?text[key][1]:v6Text(...text[key]);
    function localize() {
        document.querySelectorAll('[data-r3-text]').forEach(node => {
            node.textContent = label(node.dataset.r3Text);
        });
        document.querySelectorAll('[data-r3-label]').forEach(node => {
            node.setAttribute('aria-label', label(node.dataset.r3Label));
            if(node.hasAttribute('title') || node.classList.contains('r334-oracle-icon'))node.title=label(node.dataset.r3Label);
        });
        document.querySelectorAll('[data-r331-placeholder]').forEach(n=>n.placeholder=label(n.dataset.r331Placeholder));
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

    let storeScroll = null, appearanceFromStatus = false;
    const scrollNodes=()=>[...new Set([document.scrollingElement,document.querySelector('main.r3-main')].filter(Boolean))];
    const snapshotScroll=()=>scrollNodes().map(n=>n.scrollTop);
    function restoreScroll(values) {
        if (!values) return;
        const restore=()=>scrollNodes().forEach((n,i)=>n.scrollTop=values[i]||0);
        // Run after R3Surfaces' queued reset; no data or DOM rerender.
        requestAnimationFrame(()=>requestAnimationFrame(restore));
    }
    function showShopPage(name) {
        const pages = Array.from(document.querySelectorAll('[data-shop-page]'));
        const target = pages.find(page => page.dataset.shopPage === name);
        if (!target) return false;
        const old=pages.find(page=>!page.classList.contains('hidden'))?.dataset.shopPage;
        if (old==='store' && name!=='store') storeScroll=snapshotScroll();
        const returning = old && old!=='store' && name==='store';
        pages.forEach(page => page.classList.toggle('hidden', page !== target));
        const search = document.querySelector('.ma-shop-search');
        const searchHost = name==='cosmetics' ? document.getElementById('r333-cosmetics-search-host') : document.querySelector('[data-shop-page="store"] .ma-page-heading');
        if(search && searchHost && search.parentElement!==searchHost){
            searchHost.insertBefore(search, searchHost.querySelector('.r334-page-sub'));
        }
        if(name==='cosmetics') window.V7Raid?.render();
        window.R3Surfaces.resetPageScroll(target);
        if (returning) {restoreScroll(storeScroll);storeScroll=null;}
        syncBack();
        return true;
    }

    function openShopPage(name) {
        appearanceFromStatus=name==='appearance' && !document.getElementById('tab-status').classList.contains('hidden');
        if(name==='equipment') { openPersonalPage('equipment'); return; }
        if(document.getElementById('tab-shop').classList.contains('hidden')) {
            rememberTab('shop');
            switchTab('shop', true);
        }
        if (name==='purchase') { showShopPage('store'); document.getElementById('redeem-history-card')?.scrollIntoView({block:'start'}); return; }
        showShopPage(name);
        document.querySelector(`[data-shop-page="${name}"] h2`)?.focus({ preventScroll: true });
    }

    const treasury = document.getElementById('tab-treasury');
    const txType = document.getElementById('tx-type');
    const txCategory = document.getElementById('tx-category');
    const categories = treasury.querySelector('.ma-tx-categories');
    const txTypeButtons = treasury.querySelectorAll('[data-ma-tx-type]');
    const calculator = document.getElementById('ma-treasury-calculator');
    const treasuryPages = treasury.querySelectorAll('[data-treasury-page]');

    function showTreasuryPage(name, focus = true) {
        // Both calculator and editor are part of one continuous Treasury page.
        if (focus && name==='record') {
            document.getElementById('tx-amount')?.scrollIntoView({block:'center',behavior:'auto'});
        }
        return true;
    }

    function syncTreasuryEditor() {
        // Native selects are the source of truth; no parallel category grid.
    }

    treasury.addEventListener('click', event => {
        const page = event.target.closest('[data-ma-treasury]');
        if (page) showTreasuryPage(page.dataset.maTreasury);
        const type = event.target.closest('[data-ma-tx-type]');
        if (type) {
            txType.value = type.dataset.maTxType;
            txType.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const category = event.target.closest('[data-ma-tx-category]');
        if (category) {
            txCategory.value = category.dataset.maTxCategory;
            txCategory.dispatchEvent(new Event('change', { bubbles: true }));
            syncTreasuryEditor();
        }
    });

    const history = [];

    function rememberTab(next) {
        const previous = document.querySelector('.tab-content:not(.hidden)');
        if (!previous || previous.id === `tab-${next}`) return;
        const detail = previous.querySelector(':is([data-dungeon-page],[data-shop-page],[data-treasury-page]):not(.hidden)');
        history.push({
            tab: previous.id.slice(4),
            dungeon: detail?.dataset.dungeonPage,
            shop: detail?.dataset.shopPage,
            treasury: detail?.dataset.treasuryPage,
            scroll: snapshotScroll()
        });
        if (history.length > 30) history.shift();
    }

    function returnToTab() {
        if(!document.getElementById('tab-mastery')?.classList.contains('hidden')&&window.RPGGrowth?.masterBack())return true;
        if(!document.getElementById('tab-analytics')?.classList.contains('hidden')&&window.RPGUnified?.habitBack?.())return true;
        const previous = history.at(-1);
        if (!previous) return false;
        if(previous.tab!=='dungeon'&&window.R363Academy?.beforeLeave(null,returnToTab)===false)return true;
        history.pop();
        switchTab(previous.tab, true);
        if (previous.dungeon) switchDungeonSubMode(previous.dungeon, true);
        if (previous.shop) showShopPage(previous.shop);
        if (previous.treasury) showTreasuryPage(previous.treasury, false);
        if (previous.tab === 'sanctuary') window.V8?.openSanctuary();
        restoreScroll(previous.scroll);syncBack();
        return true;
    }

    function openPersonalPage(name,after=null) {
        return switchTab(name,false,()=>{
            if(name==='analytics')window.RPGUnified?.habitView('gateway');
            document.querySelector(`#tab-${name} h2`)?.focus({ preventScroll: true });
            after?.();
        });
    }
    function openDungeonRoute(mode){return switchTab('dungeon',false,()=>switchDungeonSubMode(mode));}

    const routes = {
        back: () => returnToTab() || switchTab('status', true),
        growth: () => openPersonalPage('growth',()=>{if(document.getElementById('v7-growth-details').hidden)V7Growth.toggle();}),
        appearance: () => openShopPage('appearance'),
        equipment: () => openPersonalPage('equipment'),
        shop: () => openShopPage('store'),
        purchase: () => openShopPage('purchase'),
        cosmetics: () => openShopPage('cosmetics'),
        equipmentShop: () => {
            openShopPage('store');
            const catalog = document.getElementById('ma-equipment-catalog');
            catalog.open = true;
            catalog.scrollIntoView({ block: 'start' });
        },
        rank: () => openRankRoadmapModal(),
        titles: () => openTitlesModal(),
        oracle: () => reveal('status', 'quick-oracle-card'),
        habit: () => { switchTab('status'); requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById('unified-history-content')?.scrollIntoView({block:'start',behavior:'auto'}))); },
        analytics: () => openPersonalPage('analytics'),
        mastery: () => openPersonalPage('mastery',()=>window.RPGGrowth.openMaster()),
        journal: () => V6.openJournal(),
        notes: () => RPGUnified.openNotes(),
        sanctuary: () => openPersonalPage('sanctuary',()=>window.V8?.openSanctuary()),
        shadow: () => openDungeonRoute('shadow'),
        academy: () => openDungeonRoute('academy'),
        focus: () => openDungeonRoute('focus'),
        pdf: () => openDungeonRoute('pdf'),
        reviewCenter: () => openDungeonRoute('academy-review'),
        shadowConquest: () => openDungeonRoute('shadow'),
        weeklyBoss: () => openDungeonRoute('weekly'),
        library: () => V6.openLibrary(),
        themes: () => revealSettings('v94-theme-title'),
        backup: () => revealSettings('sysrpg-backup-settings'),
        tutorial: () => document.getElementById('r3-tutorial-entry').click(),
        guide: () => openHunterHealthGuide(),
        streakCard: () => window.V8.openStreakCard(),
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
            `${label('levelShort')} ${document.getElementById('player-level').textContent} · ${(document.getElementById('player-rank-badge').dataset.fullRank || document.getElementById('player-rank-badge').textContent.trim())}`;
    }

    trigger.addEventListener('click', () => {
        refreshIdentity();
        SoundFX.playClick();
        menu.showModal();
    });
    function closeMenu(restoreFocus = true) {
        menu.close();
        window.R3Surfaces.refresh();
        if (restoreFocus && !trigger.closest('[inert]')) trigger.focus({ preventScroll: true });
    }
    close.addEventListener('click', () => {
        SoundFX.playClick();
        closeMenu();
    });
    menu.addEventListener('cancel', event => {
        event.preventDefault();
        closeMenu();
    });
    const openDisclosures = ':is(.r3-quest-tools,.r3-schedule-menu,.r3-quest-row-actions,.ma-store-actions)[open]';
    document.addEventListener('click', event => {
        const button = event.target.closest('[data-r3-route]');
        if (button) {
            if (menu.open) closeMenu(false);
            if (button.closest('#modal-rank-roadmap')) closeModal('modal-rank-roadmap');
            routes[button.dataset.r3Route]();
        } else if (event.target === menu) {
            const bounds = menu.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) closeMenu();
        }
        document.querySelectorAll(openDisclosures).forEach(disclosure => {
            if (!disclosure.contains(event.target) || event.target.closest('button')) disclosure.open = false;
        });
    });
    const backButton=document.getElementById('r334-back');
    function syncBack(){
        const tab=document.querySelector('.tab-content:not(.hidden)');
        const mainTabs=['tab-status','tab-quests','tab-dungeon','tab-shop','tab-treasury'];
        const sub=tab && (!mainTabs.includes(tab.id) || !!tab.querySelector('[data-dungeon-page]:not([data-dungeon-page="gateway"]):not(.hidden),[data-shop-page]:not([data-shop-page="store"]):not(.hidden)'));
        backButton.hidden=!sub; trigger.hidden=!!sub;
        document.documentElement.classList.toggle('r334-subpage',!!sub);
    }
    backButton.addEventListener('click',()=>{SoundFX.playClick();if(!window.R3Navigation.back())switchTab('status',true);syncBack();});
    window.R3Navigation = {syncBack,
        openShopPage,
        closeMenu,
        showShopPage,
        showTreasuryPage,
        syncTreasuryEditor,
        rememberTab,
        back() {
            const open = Array.from(document.querySelectorAll(openDisclosures)).find(node => !node.closest('.hidden'));
            if (open) {
                open.open = false;
                open.querySelector('summary').focus({ preventScroll: true });
                return true;
            }
            const dungeon = document.querySelector('#tab-dungeon:not(.hidden) [data-dungeon-page]:not(.hidden)');
            if (dungeon && dungeon.dataset.dungeonPage !== 'gateway') {
                if(dungeon.dataset.dungeonPage==='shadow'&&window.V96?.shadowBack())return true;
                if(dungeon.dataset.dungeonPage==='discipline')return window.HunterDiscipline?.back() ?? switchDungeonSubMode('gateway');
                if(dungeon.dataset.dungeonPage==='kana-words')return window.R355Words?.back() ?? switchDungeonSubMode('kana');
                if(dungeon.dataset.dungeonPage==='kana'&&window.R352Kana?.back())return true;
                const academyPage=['flashcard','kana','academy-review'].includes(dungeon.dataset.dungeonPage);
                const moved=switchDungeonSubMode(dungeon.dataset.dungeonPage === 'pdf' ? 'focus' : academyPage?'academy':'gateway');
                return academyPage?true:moved;
            }
            if (document.querySelector('#tab-shop:not(.hidden) [data-shop-page]:not([data-shop-page="store"]):not(.hidden)')) {
                if(appearanceFromStatus && document.querySelector('#tab-shop [data-shop-page="appearance"]:not(.hidden)')){appearanceFromStatus=false;return returnToTab() || (switchTab('status',true),true);}
                openShopPage('store');
                return true;
            }
            return returnToTab();
        }
    };
    window.addEventListener('system-language-changed', localize);
    localize();syncBack();
})();
