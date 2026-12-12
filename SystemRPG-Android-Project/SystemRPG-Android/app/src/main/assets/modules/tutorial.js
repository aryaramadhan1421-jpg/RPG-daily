function installTutorial() {
    let tutStep = 0;
    let highlightedEl = null;
    let tutorialLaunchScheduled = false;
    let tutorialIsOpen = false;
    let tutorialCompletedThisSession = false, automaticTab=null, originTab=null, originPage=null, originShop=null, originScroll=0, originScrollNodes=[], guideAction=null, guideSteps=null;
    const progress=()=>gameState.rc2TutorialProgress||(gameState.rc2TutorialProgress={});
    const quiet=(fn)=>{const was=window.rpgQuietNavigation;window.rpgQuietNavigation=true;try{return fn();}finally{window.rpgQuietNavigation=was;}};
    const contextTabs=['status','quests','dungeon','shop','treasury'];
    const activeTab=()=>document.querySelector('.tab-content:not(.hidden)')?.id.slice(4)||'status';

    function hasCompletedTutorial() {
        if(tutorialCompletedThisSession)return true;
        try { return localStorage.getItem(window.TUTORIAL_STORAGE_KEY) === 'true'; }
        catch (_e) { return false; }
    }

    window.systemTutorialPending=()=>firstAlertPermissionPending()||tutorialIsOpen||!!document.getElementById('hunter-registration')||!!gameState.hunterRegistrationPending||(gameState.contextTutorialTabs? !gameState.contextTutorialTabs.status : (freshProfileTutorial&&!hasCompletedTutorial()));
    const tutorialFolds = new Map();
    const restoreTutorialPanels=[];
    function playTutorialSound(type) {
        try {
            if (type === 'finish') SoundFX.playLevelUp();
            else if(type!=='open') SoundFX.playClick();
        } catch (_) {}
    }
    function clearTutorialSpotlight(restore=true) {
        highlightedEl?.classList.remove('sft-highlighted');
        highlightedEl = null;
        document.getElementById('sft-spotlight')?.setAttribute('hidden','');
        if(restore){for (const [fold, wasOpen] of tutorialFolds) if (fold.isConnected) fold.open = wasOpen;
        tutorialFolds.clear();for(const fn of restoreTutorialPanels.splice(0).reverse())try{quiet(fn);}catch(_){}}
    }
    let tutorialSpotlightRequest = 0, tutorialScrollGeneration = 0;
    function syncTutorialViewport(){
        const root=document.getElementById('sysrpg-force-tutorial');
        if(!root)return;
        const nav=document.querySelector('.nav-btn')?.closest('nav');
        const navTop=nav?.getBoundingClientRect().top??window.innerHeight;
        const offset=Math.max(8,window.innerHeight-navTop+8);
        root.style.setProperty('--rc3-guide-bottom',offset+'px');
        const header=document.querySelector('header.hunter-hud');
        const headerBottom=Math.max(0,header?.getBoundingClientRect().bottom||0);
        const panel=root.querySelector('.ma-tour-panel');
        const natural=panel ? panel.scrollHeight : 220;
        const panelHeight=Math.max(110,Math.min(natural,Math.round(window.innerHeight*.40),window.innerHeight-offset-headerBottom-48));
        root.style.setProperty('--rc3-guide-height',panelHeight+'px');
        document.body.style.setProperty('--rc3-guide-spacer',panelHeight+offset+16+'px');
    }
    function tutorialScrollTo(el) {
        const root=document.getElementById('sysrpg-force-tutorial');
        const card=root?.firstElementChild;
        if(!card||!el)return;
        syncTutorialViewport();
        const rect=el.getBoundingClientRect(), header=document.querySelector('header.hunter-hud');
        const inHeader=!!el.closest('header.hunter-hud');
        const top=inHeader?4:Math.max(12,header?.getBoundingClientRect().bottom||0)+8;
        const bottom=card.getBoundingClientRect().top-10;
        const available=bottom-top;
        const marker=document.getElementById('sft-spotlight');
        if(marker)marker.hidden=true;
        if(available<=8)return;
        // Large cards are aligned by their top edge; show their visible part, never cover the guide.
        let delta=0;
        if(!inHeader){
            if(rect.height>available)delta=rect.top-top;
            else if(rect.top<top)delta=rect.top-top;
            else if(rect.bottom>bottom)delta=rect.bottom-bottom;
        }
        let scroller=el.parentElement;
        while(scroller&&scroller!==document.body&&scroller!==document.documentElement){
            if(/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)&&scroller.scrollHeight>scroller.clientHeight+4)break;
            scroller=scroller.parentElement;
        }
        const rootScroll=!scroller||scroller===document.body||scroller===document.documentElement;
        const generation=++tutorialScrollGeneration, request=tutorialSpotlightRequest;
        const showMarker=()=>{
            const r=el.getBoundingClientRect(),y=Math.max(top-4,r.top-4),end=Math.min(bottom,r.bottom+4);
            const x=Math.max(2,r.left-4),right=Math.min(window.innerWidth-2,r.right+4);
            if(marker&&end>y&&right>x&&r.width>0){
                marker.style.cssText=`left:${x}px;top:${y}px;width:${right-x}px;height:${end-y}px`;
                marker.hidden=false;
            }else if(marker)marker.hidden=true;
        };
        if(Math.abs(delta)<=2){showMarker();return;}
        const start=rootScroll?window.scrollY:scroller.scrollTop;
        const writeScroll=value=>{if(rootScroll)window.scrollTo({top:value,behavior:'instant'});else scroller.scrollTop=value;};
        if(Math.abs(delta)<24||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){writeScroll(start+delta);showMarker();return;}
        const started=performance.now();
        function move(now){
            if(generation!==tutorialScrollGeneration||request!==tutorialSpotlightRequest||!tutorialIsOpen||!el.isConnected)return;
            const t=Math.min(1,Math.max(0,(now-started)/260));
            writeScroll(start+delta*(1-Math.pow(1-t,3)));
            showMarker();
            if(t<1)requestAnimationFrame(move);
        }
        requestAnimationFrame(move);
    }
    function revealTutorialTarget(el) {
        const habitGroup=el.closest("[id^=unified-habit-]:not(#unified-habit-tabs)");
        if(habitGroup&&["unified-habit-habit","unified-habit-history","unified-habit-weekly"].includes(habitGroup.id))quiet(()=>window.RPGUnified?.habitView(habitGroup.id.slice("unified-habit-".length)));
        for (let parent=el.parentElement; parent; parent=parent.parentElement) {
            if(parent.tagName==='DETAILS' && !parent.open) {
                if(!tutorialFolds.has(parent))tutorialFolds.set(parent,parent.open);
                parent.open=true;
            }
        }
        return !!el.getClientRects().length && el.getBoundingClientRect().width>0 && el.getBoundingClientRect().height>0;
    }
    function switchAndHighlightFeature(tabName, targetSelectors, dungeonSubmode) {
        const request = ++tutorialSpotlightRequest;
        const targetPanel = targetSelectors.map(selector=>document.querySelector(selector)?.closest('.tab-content')?.id.slice(4)).find(Boolean);
        if (targetPanel) tabName = targetPanel;
        const targetNode = targetSelectors.map(selector => document.querySelector(selector)).find(Boolean);
        const targetPage = targetNode?.closest('[data-dungeon-page]')?.dataset.dungeonPage;
        const shopPage = targetNode?.closest('[data-shop-page]')?.dataset.shopPage;
        const treasuryPage = targetNode?.closest('[data-treasury-page]')?.dataset.treasuryPage;
        if (tabName === 'dungeon' && targetPage) dungeonSubmode = targetPage;
        const changingTab=tabName&&activeTab()!==tabName;const changingMode=tabName==='dungeon'&&dungeonSubmode&&document.querySelector(`[data-dungeon-page="${dungeonSubmode}"]`)?.classList.contains('hidden');
        clearTutorialSpotlight(!!(changingTab||changingMode));
        if (tabName&&activeTab()!==tabName) try { quiet(()=>switchTab(tabName,true)); } catch (_) {}
        if (tabName === 'dungeon' && dungeonSubmode && document.querySelector(`[data-dungeon-page="${dungeonSubmode}"]`)?.classList.contains('hidden')) try { quiet(()=>switchDungeonSubMode(dungeonSubmode,true)); } catch (_) {}
        if (shopPage && targetNode.closest('[data-shop-page]').classList.contains('hidden')) {
            window.R3Navigation?.showShopPage(shopPage);
        }
        if (treasuryPage && targetNode.closest('[data-treasury-page]').classList.contains('hidden')) {
            window.R3Navigation?.showTreasuryPage(treasuryPage, false);
        }
        if(targetSelectors.includes('#unified-habit-tabs')||targetSelectors.includes('[data-unified-habit=weekly]'))quiet(()=>window.RPGUnified?.habitView('gateway'));
        if (tabName === 'sanctuary' && !targetNode?.querySelector('#v8-room-theme')) window.V8?.openSanctuary();
        // Custom panels are not native <details>; open via their existing controllers.
        if(targetSelectors.includes('#v7-growth-toggle')){
            const button=document.getElementById('v7-growth-toggle');
            if(button?.getAttribute('aria-expanded')==='false'&&window.V7Growth?.toggle){
                quiet(()=>V7Growth.toggle());restoreTutorialPanels.push(()=>{if(button.getAttribute('aria-expanded')==='true')V7Growth.toggle();});
            }
        }else if(targetSelectors.includes('#v7cj-tab-insights')){
            const insights=document.getElementById('v7cj-tab-insights'), chronicle=document.getElementById('v7cj-tab-chronicle');
            if(insights?.getAttribute('aria-expanded')==='false'&&window.V7Chronicle?.toggle){
                const wasChronicle=chronicle?.getAttribute('aria-expanded')==='true';
                quiet(()=>V7Chronicle.toggle('insights'));restoreTutorialPanels.push(()=>{if(wasChronicle)V7Chronicle.toggle('chronicle');else if(insights.getAttribute('aria-expanded')==='true')V7Chronicle.toggle('insights');});
            }
        }
        function findTarget(attempt=0){
            if(request!==tutorialSpotlightRequest || !tutorialIsOpen)return;
            for(const sel of targetSelectors){
                const el=document.querySelector(sel);
                if(!el || !revealTutorialTarget(el))continue;
                highlightedEl=el;
                tutorialScrollTo(el);
                return;
            }
            if(attempt<7)setTimeout(()=>findTarget(attempt+1),100);else document.getElementById('sft-spotlight')?.setAttribute('hidden','');
        }
        setTimeout(findTarget,160);
    }

    const TUT_DATA = {
  "id": [
    {
      "tab": "status",
      "targets": [
        "#quick-oracle-card"
      ],
      "icon": "🔮",
      "title": "Oracle & Petuah Harian",
      "desc": "Baca kutipan harian. Klaim bonus sekali sehari; centang berarti sudah diklaim. Menu titik tiga berisi pilihan kutipan.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#quick-identity-card"
      ],
      "icon": "⚔️",
      "title": "Profil Hunter",
      "desc": "Profil menampilkan avatar, rank, level dan title. Ketuk avatar untuk mengatur penampilan.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar"
      ],
      "icon": "❤️",
      "title": "HP dan Streak Berbeda",
      "desc": "Target Streak default 70%. HP hanya bebas penalti jika semua Daily Habit terjadwal selesai.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#stats-radar-svg",
        "#xp-bar"
      ],
      "icon": "⚡",
      "title": "EXP & atribut",
      "desc": "Quest memberi EXP serta EXP atribut. STR, INT, WIS dan CHR menunjukkan perkembanganmu.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content"
      ],
      "icon": "📓",
      "title": "Habit Tracker & History",
      "desc": "Pilih tanggal untuk melihat aktivitas. Habit Statistics tersedia di Personal System.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "Menyelesaikan Quest",
      "desc": "Centang Quest setelah selesai. Ketuk nama Daily Quest untuk melihat statistik kebiasaannya.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "Buat Daily Quest",
      "desc": "Tekan New Quest. Pilih kategori, waktu, atribut, reward, dan jadwal hari aktif.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "Main Quest",
      "desc": "Main Quest dapat berulang atau satu kali. Pilih jenis yang sesuai saat membuatnya.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "Cari & filter",
      "desc": "Ketik nama quest di kolom pencarian. Gunakan filter kategori dan status untuk melihat tugas yang relevan.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-quest-manager",
        "#quest-search-input"
      ],
      "icon": "🛡️",
      "title": "Clear All & Preset Habit",
      "desc": "Ikon tempat sampah menghapus Quest setelah konfirmasi. Gunakan Habit Preset untuk mengatur kebiasaan.",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "[data-dungeon-page=gateway] .r3-gateway-links"
      ],
      "icon": "⏳",
      "title": "Dungeon Gateway",
      "desc": "Pilih fitur Dungeon.",
      "tip": "",
      "submode": "gateway"
    },
    {
      "tab": "dungeon",
      "submode": "focus",
      "targets": [
        "#lofi-toggle-btn",
        "#lofi-open-library"
      ],
      "icon": "🎧",
      "title": "Anime Lo-Fi & Focus",
      "desc": "Atur durasi fokus dan mulai sesi. Musik Lo-Fi bersifat opsional.",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "#r352-gateway-root"
      ],
      "icon": "🎓",
      "title": "Hunter Academy",
      "desc": "Pilih Vocabulary, Kana, Kanji atau Review Center sesuai tujuan belajar.",
      "tip": "",
      "submode": "academy"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "Weekly Boss & Adaptive Raid",
      "desc": "Daily Quest menghasilkan serangan. Tonton Battle untuk melihat serangan; klaim reward saat target tercapai.",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow-content"
      ],
      "icon": "🛡️",
      "title": "Shadow Conquest",
      "desc": "Pilih kebiasaan dan target hari. Catat relapse jika terjadi; rekor tetap tersimpan.",
      "tip": "",
      "submode": "shadow"
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "System Shop",
      "desc": "Habits yang tidak selesai bisa mengurangi HP saat evaluasi. Potion/Elixir memulihkan HP, Shield melindungi HP sesuai efeknya, dan Streak Freeze melindungi streak. Periksa efek sebelum membeli.",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "#armory-active-slots",
        "#rpg98-equip-heading"
      ],
      "icon": "⚔️",
      "title": "Hunter Equipment",
      "desc": "Buka katalog Equipment, lihat efek pasif dan harga, beli lalu pasang di slot aktif. Maksimal tiga slot aktif.",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "[data-r3-route=\"cosmetics\"]",
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "Raid Cosmetics & Hunter Appearance",
      "desc": "Pilih karakter pertarungan, Frame, Aura, Senjata, dan Fingerprint secara terpisah. Lihat preview sebelum membeli. Equipment memberi bonus pasif; kosmetik tidak.",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "#redeem-history-card",
        "#header-redeem-count"
      ],
      "icon": "🎁",
      "title": "Riwayat reward",
      "desc": "Lihat riwayat penukaran reward di bawah Shop. Gunakan item atau perlindungan sesuai keterangan yang tertera sebelum menukar.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#ma-treasury-calculator"
      ],
      "icon": "🧮",
      "title": "Kalkulator Treasury",
      "desc": "Hitung nominal, tekan =, lalu pilih Pakai Nominal untuk mengisi form transaksi.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-types",
        "#tx-amount"
      ],
      "icon": "💸",
      "title": "Catat transaksi",
      "desc": "Pilih pemasukan/pengeluaran, tanggal, nominal, mata uang, kategori dan catatan opsional.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#ref-period-mode",
        "#tx-currency"
      ],
      "icon": "🗓️",
      "title": "Periode & mata uang",
      "desc": "Pilih harian, bulanan, tahunan, rentang tanggal atau semua. Pilih mata uang yang ingin dilihat pada filter.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-transaction-list",
        "#unified-finance-tabs"
      ],
      "icon": "📜",
      "title": "Riwayat transaksi",
      "desc": "Periksa catatan transaksi; gunakan edit atau hapus pada catatan yang tersedia. Kelola transaksi terhapus melalui keranjang.",
      "tip": ""
    }
  ],
  "en": [
    {
      "tab": "status",
      "targets": [
        "#quick-oracle-card"
      ],
      "icon": "🔮",
      "title": "Oracle & Daily Wisdom",
      "desc": "Read the daily quote. Claim its bonus once a day; a check means claimed. Use the three-dot menu for quote options.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#quick-identity-card"
      ],
      "icon": "⚔️",
      "title": "Hunter Profile",
      "desc": "Your profile shows avatar, rank, level and title. Tap the avatar to change appearance.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar"
      ],
      "icon": "❤️",
      "title": "HP and Streak Are Different",
      "desc": "The default Streak target is 70%. Complete every scheduled Daily Habit to avoid HP penalties.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#stats-radar-svg",
        "#xp-bar"
      ],
      "icon": "⚡",
      "title": "EXP & attributes",
      "desc": "Quests grant EXP and attribute EXP. STR, INT, WIS and CHR reflect your growth.",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content"
      ],
      "icon": "📓",
      "title": "Habit Tracker & History",
      "desc": "Choose a date to view activity. Habit Statistics is available in Personal System.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "Complete a Quest",
      "desc": "Check off a completed quest. Tap a Daily Quest name to view its habit statistics.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "Create a daily quest",
      "desc": "Tap New Quest. Choose category, time, attribute, rewards and active days.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "Main Quest",
      "desc": "Main Quests can recur or be one-time. Choose the appropriate type when creating one.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "Search & filters",
      "desc": "Enter a quest name in Search. Use category and status filters to find the tasks you need.",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-quest-manager",
        "#quest-search-input"
      ],
      "icon": "🛡️",
      "title": "Clear All & Habit Preset",
      "desc": "The trash icon deletes quests after confirmation. Use Habit Preset to manage habits.",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "[data-dungeon-page=gateway] .r3-gateway-links"
      ],
      "icon": "⏳",
      "title": "Dungeon Gateway",
      "desc": "Choose a Dungeon feature.",
      "tip": "",
      "submode": "gateway"
    },
    {
      "tab": "dungeon",
      "submode": "focus",
      "targets": [
        "#lofi-toggle-btn",
        "#lofi-open-library"
      ],
      "icon": "🎧",
      "title": "Anime Lo-Fi & Focus",
      "desc": "Set a focus duration and start a session. Lo-Fi music is optional.",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "#r352-gateway-root"
      ],
      "icon": "🎓",
      "title": "Hunter Academy",
      "desc": "Choose Vocabulary, Flashcards or Kanji according to your learning goal.",
      "tip": "",
      "submode": "academy"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "Weekly Boss & Adaptive Raid",
      "desc": "Daily Quests queue attacks. Watch Battle to see attacks; claim rewards once the target is reached.",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow-content"
      ],
      "icon": "🛡️",
      "title": "Shadow Conquest",
      "desc": "Choose a habit and a day goal. Record a relapse if one occurs; your record is preserved.",
      "tip": "",
      "submode": "shadow"
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "System Shop",
      "desc": "Incomplete Habits may reduce HP at daily evaluation. Potions and Elixir restore HP, Shields protect HP according to their effects, and Streak Freeze protects streak. Check effects before buying.",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "#armory-active-slots",
        "#rpg98-equip-heading"
      ],
      "icon": "⚔️",
      "title": "Hunter Equipment",
      "desc": "Open the Equipment catalog, check passive effects and price, buy and equip in an active slot. Up to three active slots.",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "[data-r3-route=\"cosmetics\"]",
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "Raid Cosmetics & Hunter Appearance",
      "desc": "Choose your battle character, frames, auras, weapons and fingerprint styles independently. Preview before buying. Equipment grants passive bonuses; cosmetics do not.",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "#redeem-history-card",
        "#header-redeem-count"
      ],
      "icon": "🎁",
      "title": "Reward history",
      "desc": "Review redeemed rewards at the bottom of Shop. Read the item or protection description before redeeming.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#ma-treasury-calculator"
      ],
      "icon": "🧮",
      "title": "Treasury calculator",
      "desc": "Calculate an amount, press =, then Use Amount to fill the transaction form.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-types",
        "#tx-amount"
      ],
      "icon": "💸",
      "title": "Record a transaction",
      "desc": "Choose income/expense, date, amount, currency, category and an optional note.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#ref-period-mode",
        "#tx-currency"
      ],
      "icon": "🗓️",
      "title": "Period & currency",
      "desc": "Choose daily, monthly, yearly, date range or all. Select the currency you want to view.",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-transaction-list",
        "#unified-finance-tabs"
      ],
      "icon": "📜",
      "title": "Transaction history",
      "desc": "Review transaction records; use edit or delete on available entries. Manage deleted transactions in the trash.",
      "tip": ""
    }
  ],
  "ja": [
    {
      "tab": "status",
      "targets": [
        "#quick-oracle-card"
      ],
      "icon": "🔮",
      "title": "オラクルと今日の言葉",
      "desc": "毎日の名言を読み、1日1回ボーナスを受け取ります。チェックは受取済みです。三点メニューから名言を操作できます。",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#quick-identity-card"
      ],
      "icon": "⚔️",
      "title": "ハンターのプロフィール",
      "desc": "プロフィールでアバター、ランク、レベル、称号を確認できます。アバターをタップして外見を変更します。",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar"
      ],
      "icon": "❤️",
      "title": "HPとストリークの違い",
      "desc": "ストリークの初期目標は70%。HPペナルティを避けるには予定された毎日の習慣をすべて完了します。",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#stats-radar-svg",
        "#xp-bar"
      ],
      "icon": "⚡",
      "title": "経験値と能力値",
      "desc": "クエストで経験値と属性経験値を獲得します。STR・INT・WIS・CHRで成長を確認できます。",
      "tip": ""
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content"
      ],
      "icon": "📓",
      "title": "Habit Tracker & History",
      "desc": "日付を選んで活動を確認します。Habit StatisticsはPersonal Systemにあります。",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "クエストの完了",
      "desc": "クエストが完了したらチェックします。Daily Questの名前をタップすると習慣の統計が開きます。",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "デイリークエスト作成",
      "desc": "New Questを押し、種類、時間、属性、報酬、実施曜日を選びます。",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "メインクエスト",
      "desc": "Main Questは繰り返しまたは一回限りを作成できます。作成時に種類を選びます。",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "検索と絞り込み",
      "desc": "検索欄に名前を入力し、カテゴリや状態で絞り込みます。",
      "tip": ""
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-quest-manager",
        "#quest-search-input"
      ],
      "icon": "🛡️",
      "title": "全削除と習慣プリセット",
      "desc": "ごみ箱アイコンは確認後にクエストを削除します。Habit Presetで習慣を管理します。",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "[data-dungeon-page=gateway] .r3-gateway-links"
      ],
      "icon": "⏳",
      "title": "ダンジョンゲート",
      "desc": "ダンジョン機能を選択。",
      "tip": "",
      "submode": "gateway"
    },
    {
      "tab": "dungeon",
      "submode": "focus",
      "targets": [
        "#lofi-toggle-btn",
        "#lofi-open-library"
      ],
      "icon": "🎧",
      "title": "アニメLo-Fiと集中モード",
      "desc": "集中時間を設定してセッションを始めます。Lo-Fi音楽は任意です。",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "#r352-gateway-root"
      ],
      "icon": "🎓",
      "title": "ハンターアカデミー",
      "desc": "学習目的に合わせVocabulary、Flashcards、Kanjiを選びます。",
      "tip": "",
      "submode": "academy"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "ウィークリーボス",
      "desc": "Daily Questで攻撃がたまります。Watch Battleで攻撃を確認し、目標達成後に報酬を受け取ります。",
      "tip": ""
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow-content"
      ],
      "icon": "🛡️",
      "title": "シャドウ・コンクエスト",
      "desc": "習慣と目標日数を選びます。再発時は記録します。自己記録は保持されます。",
      "tip": "",
      "submode": "shadow"
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "システムショップ",
      "desc": "未達成の習慣は日次評価でHPを減らすことがあります。ポーションとエリクサーはHP回復、シールドはHP保護、ストリーク保護は連続記録を守ります。購入前に効果を確認しましょう。",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "#armory-active-slots",
        "#rpg98-equip-heading"
      ],
      "icon": "⚔️",
      "title": "ハンター装備",
      "desc": "装備カタログで効果と価格を確認し購入、アクティブスロットに装着。最大3枠。",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "[data-r3-route=\"cosmetics\"]",
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "レイド装飾とハンターの外見",
      "desc": "外見で戦闘キャラクター、フレーム、オーラ、武器、指紋を個別に選び、購入前に確認できます。装備にはパッシブ効果がありますが、装飾にはありません。",
      "tip": ""
    },
    {
      "tab": "shop",
      "targets": [
        "#redeem-history-card",
        "#header-redeem-count"
      ],
      "icon": "🎁",
      "title": "報酬履歴",
      "desc": "ショップ下部で交換履歴を確認。交換前にアイテムや保護効果の説明を読みましょう。",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#ma-treasury-calculator"
      ],
      "icon": "🧮",
      "title": "家計簿電卓",
      "desc": "金額を計算し、=を押してからUse Amountで取引フォームに入力します。",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-types",
        "#tx-amount"
      ],
      "icon": "💸",
      "title": "取引を記録",
      "desc": "収入・支出、日付、金額、通貨、カテゴリ、任意のメモを入力。",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#ref-period-mode",
        "#tx-currency"
      ],
      "icon": "🗓️",
      "title": "期間と通貨",
      "desc": "日・月・年・期間指定・すべてから選び、対象通貨を設定。",
      "tip": ""
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-transaction-list",
        "#unified-finance-tabs"
      ],
      "icon": "📜",
      "title": "取引履歴",
      "desc": "取引履歴を確認し、必要な項目を編集・削除。削除済みの取引はゴミ箱で管理。",
      "tip": ""
    }
  ]
};

    function detectActiveLang() {
        if(['id','en','ja'].includes(gameState?.language))return gameState.language;
        if (document.getElementById('lang-btn-ja')?.getAttribute('aria-pressed')==='true') return 'ja';
        if (document.getElementById('lang-btn-en')?.getAttribute('aria-pressed')==='true') return 'en';

        const saved = (typeof gameState !== 'undefined' && gameState.language) ||
                      localStorage.getItem('system_rpg_lang') ||
                      localStorage.getItem('sysrpg_language') ||
                      localStorage.getItem('sysrpg_lang') ||
                      localStorage.getItem('appLanguage') ||
                      localStorage.getItem('language') ||
                      (typeof currentLang !== 'undefined' ? currentLang : '') ||
                      document.documentElement.lang || 'id';

        if (saved.startsWith('ja')) return 'ja';
        if (saved.startsWith('en')) return 'en';
        return 'id';
    }

    const R340B_FEATURE_GUIDES={"en": {"focus": [{"tab": "dungeon", "submode": "focus", "targets": ["#dungeon-mode-selector"], "icon": "✦", "title": "Focus duration", "desc": "Choose a preset or custom duration before starting.", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#btn-start-dungeon"], "icon": "✦", "title": "Start Focus Raid", "desc": "Start the timer. Completing the session earns rewards; leaving early may incur HP penalties.", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#lofi-toggle-btn"], "icon": "✦", "title": "Anime Lo-Fi", "desc": "Play music and adjust volume while focusing.", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#v6-library-entry"], "icon": "✦", "title": "Knowledge Library", "desc": "Open your books or PDF collection.", "tip": ""}], "academy": [{"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root"], "icon": "✦", "title": "Choose your training path", "desc": "Vocabulary and Kanji use the existing modules; Kana adds Hiragana and Katakana.", "tip": ""}, {"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root [data-r352-route=\"kana\"]"], "icon": "✦", "title": "Kana Training", "desc": "Choose the script, character group and practice mode.", "tip": ""}, {"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root [data-r352-route=\"review\"]"], "icon": "✦", "title": "Review Center", "desc": "Open existing review schedules and Kana mistakes.", "tip": ""}], "raid": [{"tab": "dungeon", "submode": "weekly", "targets": [".v7-arena-title"], "icon": "✦", "title": "Weekly Boss", "desc": "Read lore and view the current boss. Daily quests queue attacks.", "tip": ""}, {"tab": "dungeon", "submode": "weekly", "targets": ["#v7-raid-content"], "icon": "✦", "title": "Raid progress", "desc": "Check boss HP, available attacks, and rewards in the raid panel.", "tip": ""}], "shadow": [{"tab": "dungeon", "submode": "shadow", "targets": ["#v96-shadow-content [data-v96=new-shadow]", "#v96-shadow-content .v961-shadow"], "icon": "✦", "title": "Personal goal", "desc": "Choose a habit and target days. The timer continues after reaching the goal.", "tip": ""}, {"tab": "dungeon", "submode": "shadow", "targets": ["#v96-shadow-content [data-v96=reset-shadow]"], "icon": "✦", "title": "Relapse and reflection", "desc": "Record a relapse with the required selections. Reflection is optional; progress history remains.", "tip": ""}]}, "id": {"focus": [{"tab": "dungeon", "submode": "focus", "targets": ["#dungeon-mode-selector"], "icon": "✦", "title": "Durasi fokus", "desc": "Pilih durasi sebelum memulai.", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#btn-start-dungeon"], "icon": "✦", "title": "Mulai Focus Raid", "desc": "Mulai timer. Selesaikan sesi untuk reward; berhenti lebih awal dapat mengurangi HP.", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#lofi-toggle-btn"], "icon": "✦", "title": "Anime Lo-Fi", "desc": "Putar musik dan sesuaikan volume selama fokus.", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#v6-library-entry"], "icon": "✦", "title": "Knowledge Library", "desc": "Buka koleksi buku atau PDF.", "tip": ""}], "academy": [{"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root"], "icon": "✦", "title": "Pilih jalur belajar", "desc": "Vocabulary dan Kanji memakai modul asli; Kana menyediakan latihan Hiragana dan Katakana.", "tip": ""}, {"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root [data-r352-route=\"kana\"]"], "icon": "✦", "title": "Kana Training", "desc": "Pilih jenis huruf, kelompok materi, dan mode latihan.", "tip": ""}, {"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root [data-r352-route=\"review\"]"], "icon": "✦", "title": "Review Center", "desc": "Buka jadwal review lama dan ulangi kesalahan Kana.", "tip": ""}], "raid": [{"tab": "dungeon", "submode": "weekly", "targets": [".v7-arena-title"], "icon": "✦", "title": "Weekly Boss", "desc": "Baca lore dan lihat boss. Daily Quest menyiapkan serangan.", "tip": ""}, {"tab": "dungeon", "submode": "weekly", "targets": ["#v7-raid-content"], "icon": "✦", "title": "Progres raid", "desc": "Periksa HP boss, serangan dan reward pada panel raid.", "tip": ""}], "shadow": [{"tab": "dungeon", "submode": "shadow", "targets": ["#v96-shadow-content [data-v96=new-shadow]", "#v96-shadow-content .v961-shadow"], "icon": "✦", "title": "Target pribadi", "desc": "Pilih kebiasaan dan target hari. Timer tetap berjalan setelah target tercapai.", "tip": ""}, {"tab": "dungeon", "submode": "shadow", "targets": ["#v96-shadow-content [data-v96=reset-shadow]"], "icon": "✦", "title": "Relapse dan refleksi", "desc": "Catat relapse dengan pilihan wajib. Refleksi opsional; riwayat tetap tersimpan.", "tip": ""}]}, "ja": {"focus": [{"tab": "dungeon", "submode": "focus", "targets": ["#dungeon-mode-selector"], "icon": "✦", "title": "集中時間", "desc": "開始前に時間を選びます。", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#btn-start-dungeon"], "icon": "✦", "title": "集中を開始", "desc": "完了で報酬を獲得。途中終了でHPが減る場合があります。", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#lofi-toggle-btn"], "icon": "✦", "title": "Anime Lo-Fi", "desc": "集中中に音楽と音量を調整できます。", "tip": ""}, {"tab": "dungeon", "submode": "focus", "targets": ["#v6-library-entry"], "icon": "✦", "title": "Knowledge Library", "desc": "書籍とPDFを開けます。", "tip": ""}], "academy": [{"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root"], "icon": "✦", "title": "学習コース", "desc": "既存の語彙・漢字学習と、ひらがな・カタカナ練習を選べます。", "tip": ""}, {"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root [data-r352-route=\"kana\"]"], "icon": "✦", "title": "かな学習", "desc": "文字種・グループ・練習モードを選択します。", "tip": ""}, {"tab": "dungeon", "submode": "academy", "targets": ["#r352-gateway-root [data-r352-route=\"review\"]"], "icon": "✦", "title": "復習センター", "desc": "既存の復習予定とかなの間違いを確認します。", "tip": ""}], "raid": [{"tab": "dungeon", "submode": "weekly", "targets": [".v7-arena-title"], "icon": "✦", "title": "Weekly Boss", "desc": "ボスと物語を確認。デイリークエストで攻撃を準備。", "tip": ""}, {"tab": "dungeon", "submode": "weekly", "targets": ["#v7-raid-content"], "icon": "✦", "title": "レイド進捗", "desc": "ボスHP・攻撃・報酬を確認します。", "tip": ""}], "shadow": [{"tab": "dungeon", "submode": "shadow", "targets": ["#v96-shadow-content [data-v96=new-shadow]", "#v96-shadow-content .v961-shadow"], "icon": "✦", "title": "個人目標", "desc": "習慣と目標日数を選択。達成後も計測は継続します。", "tip": ""}, {"tab": "dungeon", "submode": "shadow", "targets": ["#v96-shadow-content [data-v96=reset-shadow]"], "icon": "✦", "title": "再発と振り返り", "desc": "必須項目で再発を記録。振り返りは任意、履歴は保持。", "tip": ""}]}};
    function rawSteps() {
        const demo={tab:'dungeon',submode:'weekly',targets:[],icon:'⚔',title:v6Text('Coba serangan Hunter','Try a Hunter attack','ハンターの攻撃を試す'),desc:v6Text('Selesaikan Quest untuk memperoleh kesempatan menyerang Boss. Coba serangan di bawah ini tanpa menggunakan jatah atau mengurangi HP Boss.','Complete quests to earn attacks. Try the demonstration below without spending attacks or reducing Boss HP.','クエストを達成して攻撃回数を獲得します。下のデモでは攻撃回数やボスHPは消費されません。'),tip:'',r357Demo:true};
        const feature=R340B_FEATURE_GUIDES[detectActiveLang()]?.[automaticTab];if(automaticTab==='raid'&&feature)return [...feature,demo];if(feature)return automaticTab==='shadow'&&!document.querySelector('#v96-shadow-content [data-v96=reset-shadow]')?feature.slice(0,1):feature;
        const baseSteps=TUT_DATA[detectActiveLang()] || TUT_DATA.id;
        const disciplineIntro={tab:'dungeon',submode:'gateway',targets:['#dungeon-subtab-discipline'],icon:'✦',title:'Hunter Discipline',desc:v6Text('Pantau waktu layar, atur batas harian, jadwal, dan pembatasan langsung untuk mengurangi distraksi.','Monitor screen time, set daily limits, schedules and instant restrictions to reduce distractions.','利用時間を確認し、毎日の上限・予定・即時制限で気を散らすアプリを管理します。'),tip:'',disciplineInfo:true};
        const gatewayTarget='[data-dungeon-page=gateway] .r3-gateway-links';
        const steps=window.HunterDiscipline?.supported?baseSteps.flatMap(step=>step.targets.includes(gatewayTarget)?[step,disciplineIntro]:[step]):baseSteps;
        if(automaticTab==='dungeon'){const guides=R340B_FEATURE_GUIDES[detectActiveLang()]||{};return [...steps.filter(s=>s.tab==='dungeon'&&(s.targets.includes(gatewayTarget)||s.disciplineInfo)),...['focus','academy','raid','shadow'].flatMap(k=>k==='shadow'&&!document.querySelector('#v96-shadow-content [data-v96=reset-shadow]')?(guides[k]||[]).slice(0,1):k==='raid'?[...(guides[k]||[]),demo]:(guides[k]||[]))];}
        return automaticTab?steps.filter(s=>s.tab===automaticTab):steps;
    }

    function getSteps(){return guideSteps||rawSteps();}
    function buildGuideSteps(){const result=[];let mode=originTab==='dungeon'?originPage:null;const nav={focus:'dungeon-subtab-focus',flashcard:'dungeon-subtab-flashcard',academy:'dungeon-subtab-flashcard',weekly:'dungeon-subtab-weekly',shadow:'dungeon-subtab-shadow'};
        for(const item of rawSteps()){const actual=item.targets.map(x=>{try{return document.querySelector(x)?.closest('[data-dungeon-page]')?.dataset.dungeonPage;}catch(_){return null;}}).find(Boolean)||item.submode;
            if(item.tab==='dungeon'&&nav[actual]&&actual!==mode){result.push({tab:'dungeon',submode:'gateway',targets:['#'+nav[actual]],icon:'➜',title:v6Text('Buka fitur Dungeon','Open Dungeon feature','ダンジョン機能を開く'),desc:v6Text('Tekan tombol yang disorot untuk membuka fitur.','Tap the highlighted button to open the feature.','強調されたボタンを押して機能を開きます。'),tip:''});mode=actual;}
            result.push(item);if(item.tab!=='dungeon')mode=null;
        }return result;
    }
    function updateTutorialTriggerButtonLabel() {
        const lang = detectActiveLang();
        const labels = {
            id: '📖 BANTUAN & PANDUAN HUNTER (TUTORIAL)',
            en: '📖 HUNTER HELP & GUIDE (TUTORIAL)',
            ja: '📖 ハンターガイド＆チュートリアル'
        };
        document.querySelectorAll('#font-settings-modal button').forEach(btn => {
            if ((btn.getAttribute('onclick') || '').includes('openTutorialModal')) {
                btn.textContent = labels[lang] || labels.id;
            }
        });
    }

    function renderBox() {
        const lang = detectActiveLang();
        const steps = getSteps();
        const item = steps[tutStep] || steps[0];
        const box = document.getElementById('sysrpg-force-tutorial');
        if (!box) return;

        const uiText = {
            id: { skip: 'Lewati', prev: '← Kembali', next: 'Lanjut →', done: 'Selesai ✓' },
            en: { skip: 'Skip', prev: '← Back', next: 'Next →', done: 'Finish ✓' },
            ja: { skip: 'スキップ', prev: '← 戻る', next: '次へ →', done: '完了 ✓' }
        }[lang] || { skip: 'Lewati', prev: '← Kembali', next: 'Lanjut →', done: 'Selesai ✓' };

        box.querySelector('#sft-tour-heading').textContent = automaticTab? (tabTitle(automaticTab)+' · '+v6Text('PANDUAN','GUIDE','ガイド')):v6Text('PANDUAN SYSTEM','SYSTEM GUIDE','システムガイド');
        box.querySelector('#sft-counter').textContent = (tutStep + 1) + ' / ' + steps.length;
        box.querySelector('#sft-icon').textContent = item.icon;
        box.querySelector('#sft-title').textContent = item.title;
        box.querySelector('#sft-desc').textContent = item.desc.replaceAll('{threshold}', String(typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80));
        box.querySelector('#sft-tip').hidden=!item.tip;
        box.querySelector('.r357-guide-demo')?.remove();
        if(item.r357Demo){const host=document.createElement('div');host.className='r357-guide-demo';box.querySelector('#sft-desc').after(host);window.V7Raid?.tutorialAttackPreview?.(host);}
        box.querySelector('#sft-tip').textContent = item.tip.replaceAll('{threshold}', String(typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80));

        box.querySelector('#sft-skip').textContent = uiText.skip;
        const prevBtn = box.querySelector('#sft-prev');
        const nextBtn = box.querySelector('#sft-next');
        prevBtn.textContent = uiText.prev;
        prevBtn.style.visibility = tutStep === 0 ? 'hidden' : 'visible';
        nextBtn.textContent = tutStep === steps.length - 1 ? uiText.done : uiText.next;
        nextBtn.classList.toggle('sft-finish', tutStep === steps.length - 1);

        const dots = box.querySelector('#sft-dots');
        dots.innerHTML='';const fill=document.createElement('span');fill.style.width=`${(tutStep+1)/steps.length*100}%`;dots.append(fill);
        dots.setAttribute('aria-valuenow', String(tutStep + 1));dots.setAttribute('aria-valuemax', String(steps.length));


        box.querySelector('.rc3-guide-copy').scrollTop=0;
        syncTutorialViewport();
        if(contextTabs.includes(automaticTab)){progress()[automaticTab]={state:'inProgress',step:tutStep};saveState();}
        guideAction=null;const marker=box.querySelector('#sft-spotlight');marker.removeAttribute('role');marker.removeAttribute('tabindex');marker.setAttribute('aria-hidden','true');marker.classList.remove('r348-guide-action');
        const safe=['dungeon-subtab-focus','dungeon-subtab-flashcard','dungeon-subtab-weekly','dungeon-subtab-shadow'];
        const target=item.targets.map(x=>{try{return document.querySelector(x);}catch(_){return null;}}).find(x=>x&&safe.includes(x.id));
        if(target&&item.tab==='dungeon'){
            quiet(()=>{if(activeTab()!=='dungeon')switchTab('dungeon',true);switchDungeonSubMode('gateway',true);});
            guideAction=target.id;nextBtn.disabled=true;marker.classList.add("r348-guide-action");marker.setAttribute("role","button");marker.tabIndex=0;marker.removeAttribute("aria-hidden");marker.setAttribute("aria-label",target.innerText.trim()||target.id);
            const tip=box.querySelector('#sft-tip');tip.hidden=false;tip.textContent=v6Text('Tekan tombol yang disorot untuk melanjutkan.','Tap the highlighted button to continue.','強調されたボタンを押して進みます。');
            switchAndHighlightFeature('dungeon',['#'+target.id],'gateway');
        }else{nextBtn.disabled=false;switchAndHighlightFeature(item.tab, item.targets, item.submode);}
    }

    function closeTutorialTour(playDoneSound, silent=false) {
        tutorialSpotlightRequest++;
        if(!silent)playTutorialSound(playDoneSound?'finish':'back');
        tutorialScrollGeneration++;guideAction=null;guideSteps=null;
        clearTutorialSpotlight();document.body.classList.remove('sysrpg-tutorial-active');document.body.style.removeProperty('--rc3-guide-spacer');
        const finishedTab=automaticTab;automaticTab=null;tutorialLaunchScheduled=false;tutorialIsOpen=false;
        if(finishedTab){if(contextTabs.includes(finishedTab)){progress()[finishedTab]={state:playDoneSound?'completed':'paused',step:tutStep};if(gameState.contextTutorialTabs)gameState.contextTutorialTabs[finishedTab]=true;}}
        else {tutorialCompletedThisSession=true;freshProfileTutorial=false;if(playDoneSound&&gameState.contextTutorialTabs)contextTabs.forEach(k=>gameState.contextTutorialTabs[k]=true);try{localStorage.setItem(TUTORIAL_STORAGE_KEY,'true');}catch(_){}}
        if(gameState.contextTutorialTabs&&contextTabs.every(k=>gameState.contextTutorialTabs[k])){delete gameState.firstTutorialPendingRC3;freshProfileTutorial=false;}
        saveState();document.getElementById('sysrpg-force-tutorial')?.remove();
        if(!silent&&originTab){quiet(()=>{if(activeTab()!==originTab)switchTab(originTab,true);if(originTab==='dungeon'&&originPage)switchDungeonSubMode(originPage,true);if(originTab==='shop'&&originShop)window.R3Navigation?.showShopPage(originShop);});const y=originScroll,nodes=originScrollNodes.slice();requestAnimationFrame(()=>{for(const [n,pos] of nodes)if(n.isConnected)n.scrollTop=pos;window.scrollTo({top:y,behavior:'instant'});});}
        if(playDoneSound)spawnFloatingReward(v6Text('Panduan selesai','Guide complete','ガイド完了'));
        setTimeout(()=>window.V7Motivation?.offer(),500);
    }
    window.rpgCloseTutorial=()=>{if(!tutorialIsOpen)return false;closeTutorialTour(false);return true;};
    window.rpgPauseGuideForTab=(tab)=>{
        const from=activeTab();
        if(tab===from)return tutorialIsOpen?false:undefined;
        if(tutorialIsOpen)closeTutorialTour(false,true);
    };

    window.openTutorialModal = function (startIndex = 0, contextTab = null) {
        // Only automatic onboarding is once; Settings can replay the guided tour.
        if (tutorialIsOpen) return;
        const briefing=document.getElementById('v7-motivation-overlay');
        if(briefing&&!briefing.classList.contains('hidden')&&briefing.style.display!=='none')return;
        if(gameState?.pendingDailyReport)return;
        if (typeof startIndex !== 'number') startIndex = 0;
        originTab=activeTab();originPage=document.querySelector('[data-dungeon-page]:not(.hidden)')?.dataset.dungeonPage;originShop=document.querySelector('[data-shop-page]:not(.hidden)')?.dataset.shopPage;originScroll=window.scrollY;originScrollNodes=[document.scrollingElement,document.querySelector("main.r3-main"),document.querySelector(".tab-content:not(.hidden)")].filter(Boolean).map(n=>[n,n.scrollTop]);automaticTab=contextTab;guideSteps=buildGuideSteps();
        if(contextTabs.includes(contextTab)&&gameState.contextTutorialTabs)gameState.contextTutorialTabs[contextTab]=true;
        tutorialIsOpen = true;
        tutorialLaunchScheduled = true;
        document.body.classList.add('sysrpg-tutorial-active');
        document.querySelectorAll('.rc2-guide-entry').forEach(el=>el.remove());
        // No extra click: caller owns feedback.

        const fontModal = document.getElementById('font-settings-modal');
        if (fontModal) fontModal.classList.add('hidden');

        let box = document.getElementById('sysrpg-force-tutorial');
        if (!box) {
            box = document.createElement('div');
            box.id = 'sysrpg-force-tutorial';
            box.setAttribute('role', 'dialog');
            box.setAttribute('aria-labelledby', 'sft-title');
            box.innerHTML = `
                <div class="ma-tour-panel">
                    <div class="ma-tour-head">
                        <span id="sft-icon" aria-hidden="true"></span>
                        <div><p id="sft-tour-heading"></p><h3 id="sft-title"></h3></div>
                        <span id="sft-counter" aria-live="polite"></span>
                    </div>
                    <div class="rc3-guide-copy">
                        <p id="sft-desc"></p>
                        <p id="sft-tip"></p>
                    </div>
                    <div id="sft-dots" role="progressbar" aria-labelledby="sft-counter"></div>
                    <div class="ma-tour-actions">
                        <button type="button" id="sft-skip">Skip</button>
                        <button type="button" id="sft-prev">Previous</button>
                        <button type="button" id="sft-next">Next</button>
                    </div>
                </div>
            `;
            const marker=document.createElement('div');marker.id='sft-spotlight';marker.hidden=true;marker.setAttribute('aria-hidden','true');box.appendChild(marker);
            box.setAttribute('translate','no');
            document.body.appendChild(box);

            box.addEventListener('click', function (e) {
                e.stopPropagation();
                if(!guideAction||e.target.closest('.ma-tour-panel'))return;
                const target=document.getElementById(guideAction),r=target?.getBoundingClientRect();
                if(!r||(e.target.id!=='sft-spotlight'&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)))return;
                guideAction=null;quiet(()=>target.click());box.querySelector('#sft-next').disabled=false;box.querySelector('#sft-next').click();
            });

            marker.addEventListener('keydown',e=>{if(guideAction&&(e.key==='Enter'||e.key===' ')){e.preventDefault();marker.click();}});
            box.querySelector('#sft-skip').onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                closeTutorialTour(false);
            };
            box.querySelector('#sft-prev').onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (tutStep > 0) {
                    playTutorialSound('back');
                    tutStep--;
                    renderBox();
                }
            };
            box.querySelector('#sft-next').onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                const total = getSteps().length;
                if (tutStep < total - 1) {
                    playTutorialSound('next');
                    tutStep++;
                    renderBox();
                } else {
                    closeTutorialTour(true);
                }
            };
        }

        tutStep = Math.max(0, Math.min(startIndex, getSteps().length - 1));
        renderBox();
    };

    window.addEventListener('resize',()=>{if(tutorialIsOpen){syncTutorialViewport();if(highlightedEl?.isConnected)tutorialScrollTo(highlightedEl);}});
    const tabTitle=k=>({status:'Status',quests:'Quest',dungeon:'Dungeon',shop:'Shop',treasury:'Treasury',focus:'Focus & Grimoire',academy:'Hunter Academy',raid:'Weekly Boss',shadow:'Shadow Conquest'}[k]||k);
    // No permanent guide UI. Existing RC2 offers, skips and completions count as already visited.
    function eligibleFirstVisit(tab){
        if(!contextTabs.includes(tab)||!gameState.contextTutorialTabs||gameState.contextTutorialTabs[tab])return false;
        return !gameState.rc2TutorialProgress?.[tab]?.state;
    }
    function tutorialBlocked(){
        if(window.AndroidBridge?.skipNotesAwakeningAudio?.()||window.RPGUnified?.quickActive?.())return true;
        if(firstAlertPermissionPending()||gameState.hunterRegistrationPending||document.getElementById('hunter-registration')||tutorialIsOpen||!isSplashUnlocking||document.hidden||!fpNativeForeground||gameState.pendingDailyReport||gameState.v88Dungeon)return true;
        return Array.from(document.querySelectorAll('dialog[open],.modal-backdrop:not(.hidden),#v7-motivation-overlay:not(.hidden),#grimoire-reader-workspace:not(.hidden),#v6-overlay:not(.hidden),.v8-overlay:not(.hidden)')).some(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
    }
    function checkFirstTimeTutorial(){
        if(tutorialLaunchScheduled||tutorialBlocked())return;
        const tab=activeTab();
        if(!eligibleFirstVisit(tab))return;
        tutorialLaunchScheduled=true;
        setTimeout(()=>{
            tutorialLaunchScheduled=false;
            if(activeTab()===tab&&!tutorialBlocked()&&eligibleFirstVisit(tab))window.openTutorialModal(0,tab);
        },220);
    }
    window.addEventListener('focus',checkFirstTimeTutorial);
    setInterval(()=>{if(!document.hidden&&isSplashUnlocking&&!tutorialIsOpen&&eligibleFirstVisit(activeTab()))checkFirstTimeTutorial();},1200);
    window.systemResumeFirstTutorial=checkFirstTimeTutorial;
    document.addEventListener('click', function (e) {
        if (e.target.closest('#sysrpg-force-tutorial')) return;

        const btn = e.target.closest('button');
        if (!btn) return;

        if (btn.id === 'lang-btn-id' || btn.id === 'lang-btn-en' || btn.id === 'lang-btn-ja') {
            setTimeout(updateTutorialTriggerButtonLabel, 50);
            return;
        }

        const onclickStr = btn.getAttribute('onclick') || '';
        const label = (btn.textContent || '').toUpperCase();
        // Only the dedicated Settings tutorial button starts the tour.
        // Avoid hijacking unrelated buttons such as 'Baca Panduan' (Survival Guide).
        if (onclickStr.includes('openTutorialModal')) {
            e.preventDefault();
            e.stopPropagation();
            closeFontSettingsModal();
            window.openTutorialModal(0);
        }
    }, true);

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', () => {
            updateTutorialTriggerButtonLabel();
            checkFirstTimeTutorial();
        });
    } else {
        updateTutorialTriggerButtonLabel();
        checkFirstTimeTutorial();
    }
    setTimeout(updateTutorialTriggerButtonLabel, 200);
}
