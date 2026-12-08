/* Localized tutorial steps, placement, and completion state. */

function installHunterTutorial() {
    let tutStep = 0;
    let highlightedEl = null;
    let tutorialLaunchScheduled = false;
    let tutorialIsOpen = false;
    let tutorialCompletedThisSession = false, automaticTab=null, originTab=null;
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
        const panelHeight=Math.max(110,Math.min(320,Math.round(window.innerHeight*.44),window.innerHeight-offset-headerBottom-56));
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
            const t=Math.min(1,Math.max(0,(now-started)/180));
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
        setTimeout(findTarget,70);
    }

    const TUT_DATA = {
  "id": [
    {
      "tab": "status",
      "targets": [
        "#player-name-display"
      ],
      "icon": "⚔️",
      "title": "Profil Hunter",
      "desc": "Pantau HP, EXP, Level, Rank, dan atribut STR/INT/WIS/CHR. HP dapat berubah karena hasil evaluasi dan aktivitas tertentu.",
      "tip": "Periksa status sebelum dan sesudah aktivitas."
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar",
        "#player-name-display"
      ],
      "icon": "❤️",
      "title": "HP dan Streak Berbeda",
      "desc": "HP tidak mengikuti target Streak. Habits 100% = tanpa penalti. Jika kurang: 90–99% = −5, 80–89% = −10, 70–79% = −15, 50–69% = −20, 0–49% = −25 HP dasar (dapat dipengaruhi WIS).",
      "tip": "Target Streak yang bisa diatur hanya menentukan apakah Streak bertahan."
    },
    {
      "tab": "status",
      "targets": [
        "#xp-bar",
        "#stats-radar-svg"
      ],
      "icon": "⚡",
      "title": "EXP & atribut",
      "desc": "Quest dan aktivitas yang memenuhi syarat memberi EXP. Lihat bar EXP untuk naik level dan panel atribut untuk perkembangan STR, INT, WIS, CHR.",
      "tip": "Contoh: belajar dapat menggunakan atribut INT saat membuat quest."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🎯",
      "title": "Target Streak Fleksibel",
      "desc": "Atur persentase penyelesaian untuk mempertahankan Streak. Target ini tidak mengubah penalti HP harian.",
      "tip": "Target Streak saat ini: {threshold}%."
    },
    {
      "tab": "status",
      "targets": [
        "#oracle-quote-text",
        "#btn-claim-oracle"
      ],
      "icon": "🔮",
      "title": "Oracle & Petuah Harian",
      "desc": "Oracle menampilkan petuah sesuai bahasa aplikasi. Ganti kutipan untuk inspirasi baru dan klaim bonus harian satu kali.",
      "tip": "Kutipan buatan sendiri tetap tampil sesuai bahasa saat kamu menulisnya."
    },
    {
      "tab": "status",
      "targets": [
        "#v7-growth-toggle"
      ],
      "icon": "📈",
      "title": "Hunter Growth",
      "desc": "Buka Hunter Growth untuk melihat statistik, perkembangan atribut, dan pencapaian.",
      "tip": "Statistik mengikuti aktivitas yang tercatat."
    },
    {
      "tab": "status",
      "targets": [
        "#v96-habit summary",
        "#unified-habit-tabs"
      ],
      "icon": "📊",
      "title": "Analisis habit",
      "desc": "Buka Habit Analytics, pilih semua habit atau satu habit, lalu lihat kalender dan statistik penyelesaian berdasarkan jadwal.",
      "tip": "Gunakan data untuk melihat pola, bukan menghukum diri. Streak Freeze tidak mengubah riwayat habit."
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content",
        "#history-log-list"
      ],
      "icon": "📓",
      "title": "Hunter Journal & History",
      "desc": "Tulis refleksi, suasana hati, dan rencana besok di Journal. History mencatat aktivitas dan laporan evaluasi harian.",
      "tip": "Journal opsional, tetapi berguna untuk melihat perkembangan."
    },
    {
      "tab": "status",
      "targets": [
        "#v7cj-tab-insights"
      ],
      "icon": "📊",
      "title": "Weekly Insights & Hunter Chronicle",
      "desc": "Buka tombol Insight Mingguan untuk statistik Habits, atau Hunter Chronicle untuk kisah mingguan. Keduanya membaca History, tidak mengubah HP, Streak, atau Raid.",
      "tip": "Jika riwayat belum lengkap, aplikasi menandai data tidak tersedia."
    },
    {
      "tab": "status",
      "targets": [
        "#v82-sanctuary-entry"
      ],
      "icon": "🏠",
      "title": "Hunter Sanctuary",
      "desc": "Atur dekorasi permanen dan suasana kamar. Lihat preview sebelum membeli.",
      "tip": "Dekorasi tidak mengubah damage atau atribut."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "💾",
      "title": "Pengaturan: Save & Load Game",
      "desc": "Buka roda gigi untuk mengatur tampilan, bahasa, audio, tutorial, Save Slot dan ekspor JSON. Backup manual juga menyertakan foto jurnal. Di Android, backup otomatis menyalin PDF asli ke folder PDF Library.",
      "tip": "Slot di aplikasi bisa hilang jika data aplikasi dihapus; simpan juga backup eksternal."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🔔",
      "title": "Pengingat & Notifikasi",
      "desc": "Atur jadwal pengingat di STATUS. Notifikasi saat layar terkunci bergantung pada izin alarm/notifikasi dan pembatasan baterai Android.",
      "tip": "Jika notifikasi terlambat, periksa izin dan pengaturan baterai HP."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "Quest Board & Target Streak",
      "desc": "Centang Quest yang selesai. Quest selesai otomatis pindah ke bawah. Target Streak tidak harus 80%: atur sendiri persentasenya di STATUS.",
      "tip": "Target saat ini: {threshold}%."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "Buat Daily Quest",
      "desc": "Tekan tombol tambah, isi nama, pilih Daily Quest, atribut, reward dan hari aktif. Simpan saat siap.",
      "tip": "Contoh: Baca 10 halaman setiap hari, pilih INT."
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "Main Quest",
      "desc": "Pilih Main Quest untuk tujuan besar. Gunakan jadwal atau rencana sesuai jenis misi yang tersedia.",
      "tip": "Contoh: persiapan ujian bahasa."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "📌",
      "title": "Misi satu kali",
      "desc": "Dalam form Main Quest, pilih mode satu kali, tentukan tenggat jika diperlukan, lalu simpan. Quest diarsipkan saat selesai.",
      "tip": "Contoh: kirim lamaran. Undo hanya pada hari penyelesaian."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "Cari & filter",
      "desc": "Ketik nama quest di kolom pencarian. Gunakan filter kategori dan status untuk melihat tugas yang relevan.",
      "tip": "Contoh: cari “baca” untuk menemukan kebiasaan membaca."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "✋",
      "title": "Atur Urutan & Jadwal Quest",
      "desc": "Tekan dan tahan kartu Quest untuk mengubah urutan. Kamu juga bisa membuat, mengedit, dan memilih hari aktif Quest.",
      "tip": "Jangan menghapus data aplikasi untuk memperbaiki tampilan."
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-bulk-toggle"
      ],
      "icon": "🛡️",
      "title": "Clear All & Preset Habit",
      "desc": "Clear All meminta konfirmasi. Jika hari sudah memiliki progres, penghapusan dijadwalkan setelah evaluasi. Preset Habit mengikuti urutan default.",
      "tip": "Penghapusan terjadwal dapat dibatalkan dari Quest Board."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#dungeon-timer-text",
        "[data-dungeon-page=gateway]"
      ],
      "icon": "⏳",
      "title": "Dungeon Focus & Audio",
      "desc": "Gunakan timer fokus untuk belajar atau bekerja. Di Dungeon juga tersedia PDF Reader dan Anime Lo-Fi untuk menemani sesi.",
      "tip": "Mengakhiri sesi lebih awal dapat memicu penalti HP.",
      "submode": "focus"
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
      "desc": "Pilih soundtrack dari Koleksi Musik di Dungeon untuk menemani sesi fokus. Semua musik bawaan dapat dimainkan tanpa internet.",
      "tip": "Pilih lagu yang paling nyaman untuk belajar."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow>summary"
      ],
      "icon": "🛡️",
      "title": "Shadow Conquest",
      "desc": "Buka Shadow Conquest, tekan + jika belum punya target. Pilih satu kebiasaan dan target hari, lalu simpan. Durasi dihitung otomatis.",
      "tip": "Contoh: atasi bergadang selama 30 hari. Setelah target tercapai, conquest tetap berjalan.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        ".v96-relapse-action",
        "#v96-shadow>summary"
      ],
      "icon": "↻",
      "title": "Catat relapse",
      "desc": "Jika relapse, tekan Record Relapse dan isi lima kategori emoji. Tambahkan refleksi opsional. Simpan untuk memulai durasi dari nol.",
      "tip": "Rekor terbaik dan milestone tetap tersimpan. Contoh refleksi: jauhkan HP sebelum tidur.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow details[data-shadow-detail$=\"-progress\"]>summary",
        "#v96-shadow>summary"
      ],
      "icon": "📈",
      "title": "Relapse Insights",
      "desc": "Buka Progress & History lalu pilih Insights untuk melihat pola pemicu, emosi, lokasi dan aktivitas. Kalender dan riwayat tersedia di panel yang sama.",
      "tip": "Analisis hanya menggunakan data yang dicatat untuk conquest tersebut.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v6-library-entry"
      ],
      "icon": "📚",
      "title": "Knowledge Library",
      "desc": "Buka Library untuk membaca materi pengembangan diri dan menyimpan catatan belajar.",
      "tip": "Bahasa materi mengikuti ketersediaan terjemahan.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "label[for=\"grimoire-pdf-input\"]",
        "#grimoire-recent-heading"
      ],
      "icon": "📖",
      "title": "PDF Reader",
      "desc": "Buka satu atau beberapa PDF. Reader layar penuh mendukung swipe, pinch zoom, seleksi teks, dan riwayat bacaan.",
      "tip": "Tutup reader untuk kembali; halaman terakhir disimpan.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-academy-nav"
      ],
      "icon": "🎓",
      "title": "Hunter Academy",
      "desc": "Latih kosakata, Kanji, listening, dan review kesalahan melalui pilihan mode Academy.",
      "tip": "Pilih latihan sesuai kebutuhan belajar.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-study h2",
        "#dungeon-subtab-flashcard"
      ],
      "icon": "🃏",
      "title": "Flashcard & Review",
      "desc": "Belajar dengan Flashcard, pilihan jawaban, dan jadwal pengulangan. Buka mode Flashcard di Dungeon untuk membuat deck dan meninjau kartu jatuh tempo.",
      "tip": "Latihan bebas tersedia untuk mengulang kartu di luar jadwal.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "Weekly Boss & Adaptive Raid",
      "desc": "Daily Quest memberi serangan sekali per tanggal. Jatah maksimum 100 damage per hari aktif. Target Normal dan Challenge ditampilkan di bawah Battle Replay.",
      "tip": "Quest baru dapat memakai sisa jatah damage hari ini."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v7-raid-content .v97-character-choice select",
        ".v7-arena-title"
      ],
      "icon": "🗡️",
      "title": "Karakter Hunter",
      "desc": "Pilih Classic, Illustrated, atau Female Hunter langsung di Weekly Boss. Pilihan tersinkronisasi dengan Shop.",
      "tip": "Pergantian visual tidak menambah damage.",
      "submode": "weekly"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        "#v7-watch-battle",
        "#v7-visual-replay",
        ".v7-arena-title"
      ],
      "icon": "⚔️",
      "title": "Saksikan Pertarungan & Replay",
      "desc": "Saksikan serangan yang menunggu untuk melihat HP Boss berkurang saat tebasan. Battle Replay boleh ditonton berkali-kali tanpa damage atau hadiah tambahan.",
      "tip": "Centang ulang Quest yang sama tidak membuat serangan baru."
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v83-codex .v7-codex-row summary",
        ".v83-codex summary"
      ],
      "icon": "📖",
      "title": "Abyss Codex & Boss Lore",
      "desc": "Temui Boss dan kumpulkan kemenangan untuk membuka fragmen Lore. Baca cerita melalui Abyss Codex.",
      "tip": "Cerita dan Raid Archive tersedia di menu Weekly Boss."
    },
    {
      "tab": "shop",
      "targets": [
        "#r3-shop-gold"
      ],
      "icon": "🪙",
      "title": "Gold",
      "desc": "Gold adalah mata uang game dari aktivitas dan reward. Lihat saldo di bagian atas sebelum membeli item.",
      "tip": "Gold bukan uang sungguhan dan terpisah dari Treasury."
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "System Shop",
      "desc": "Belanjakan Gold untuk Potion, Elixir, Streak Freeze, dan hadiah pribadi. Harga dasar item Survival terkunci.",
      "tip": "Periksa saldo Gold sebelum membeli."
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
      "tip": "Kosmetik berbeda dari equipment yang memiliki efek pasif."
    },
    {
      "tab": "shop",
      "targets": [
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "Raid Cosmetics & Hunter Appearance",
      "desc": "Atur Frame, Aura, Pedang, dan Fingerprint. Pilih item di kartu penampilan dan lihat preview sebelum membeli. Equipment memberi bonus pasif; kosmetik tidak.",
      "tip": "Aura dan Frame hanya tampilan, bukan peningkat damage atau atribut."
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
      "tip": "Streak Shield memiliki batas stok dan aturan pemakaian."
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-calc"
      ],
      "icon": "🧮",
      "title": "Kalkulator Treasury",
      "desc": "Hitung 15.000 + 5.000, tekan = lalu Pakai Nominal untuk mengisi form transaksi.",
      "tip": "Riwayat kalkulator bukan transaksi; simpan transaksi terpisah."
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
      "tip": "Contoh: pengeluaran IDR 20.000 kategori makanan."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-quick-title",
        "#tx-note"
      ],
      "icon": "📝",
      "title": "Smart Note & favorit",
      "desc": "Isi catatan singkat; gunakan saran atau buka Transaksi Favorit untuk mengisi kembali transaksi berulang.",
      "tip": "Periksa nominal, kategori dan tanggal sebelum menyimpan."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-submit"
      ],
      "icon": "✓",
      "title": "Simpan & Undo",
      "desc": "Tekan Simpan Transaksi. Jika salah, gunakan Undo yang muncul setelah penyimpanan jika tersedia.",
      "tip": "Bonus RPG dibatasi per hari; transaksi tidak sama dengan gold."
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
      "tip": "Mata uang berbeda tidak dikonversi otomatis."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-net-balance",
        "#tr-total-expense"
      ],
      "icon": "📊",
      "title": "Dashboard arus kas",
      "desc": "Lihat pemasukan, pengeluaran, saldo bersih dan rasio pada periode dan mata uang terpilih.",
      "tip": "Saldo bersih = pemasukan − pengeluaran pada periode itu."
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
      "tip": "Hapus permanen hanya setelah memastikan datanya tidak dibutuhkan."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-auto-insights-title",
        "#tr-category-breakdown"
      ],
      "icon": "📈",
      "title": "Analisis keuangan",
      "desc": "Pilih grafik pengeluaran, pemasukan atau tren. Baca Insights untuk memahami pola kategori dari catatan yang tersedia.",
      "tip": "Gunakan hasilnya untuk mengevaluasi pengeluaran rutin."
    }
  ],
  "en": [
    {
      "tab": "status",
      "targets": [
        "#player-name-display"
      ],
      "icon": "⚔️",
      "title": "Hunter Profile",
      "desc": "Track HP, XP, Level, Rank, and STR/INT/WIS/CHR. HP can change after evaluations and certain activities.",
      "tip": "Check your status before and after activities."
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar",
        "#player-name-display"
      ],
      "icon": "❤️",
      "title": "HP and Streak Are Different",
      "desc": "HP loss does not depend on your Streak target. 100% Habits = no penalty. Below 100%: 90–99% = −5, 80–89% = −10, 70–79% = −15, 50–69% = −20, 0–49% = −25 base HP (WIS may reduce damage).",
      "tip": "Your adjustable Streak threshold only determines whether the Streak continues."
    },
    {
      "tab": "status",
      "targets": [
        "#xp-bar",
        "#stats-radar-svg"
      ],
      "icon": "⚡",
      "title": "EXP & attributes",
      "desc": "Eligible quests and activities grant EXP. Check the EXP bar for level progress and the attributes panel for STR, INT, WIS and CHR.",
      "tip": "Example: assign INT to a study quest."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🎯",
      "title": "Flexible Streak Target",
      "desc": "Choose the completion percentage required to maintain your Streak. This target does not change daily HP penalties.",
      "tip": "Current Streak target: {threshold}%."
    },
    {
      "tab": "status",
      "targets": [
        "#oracle-quote-text",
        "#btn-claim-oracle"
      ],
      "icon": "🔮",
      "title": "Oracle & Daily Wisdom",
      "desc": "Oracle shows wisdom in your app language. Shuffle quotes for inspiration and claim the daily bonus once.",
      "tip": "Custom quotes keep the language in which you wrote them."
    },
    {
      "tab": "status",
      "targets": [
        "#v7-growth-toggle"
      ],
      "icon": "📈",
      "title": "Hunter Growth",
      "desc": "Open Hunter Growth to see activity statistics, attribute development and achievements.",
      "tip": "Statistics follow recorded activity."
    },
    {
      "tab": "status",
      "targets": [
        "#v96-habit summary",
        "#unified-habit-tabs"
      ],
      "icon": "📊",
      "title": "Habit analytics",
      "desc": "Open Habit Analytics, choose all habits or one habit, and review the calendar and scheduled completion statistics.",
      "tip": "Use the data to identify patterns. Streak Freeze does not rewrite habit history."
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content",
        "#history-log-list"
      ],
      "icon": "📓",
      "title": "Hunter Journal & History",
      "desc": "Record reflections, mood, and tomorrow’s plan in Journal. History tracks activity and daily evaluations.",
      "tip": "Journal is optional but useful for tracking growth."
    },
    {
      "tab": "status",
      "targets": [
        "#v7cj-tab-insights"
      ],
      "icon": "📊",
      "title": "Weekly Insights & Hunter Chronicle",
      "desc": "Use Weekly Insights for Habit trends and Hunter Chronicle for weekly stories. Both read History without changing HP, Streak, or Raid.",
      "tip": "Incomplete records are marked as unavailable rather than guessed."
    },
    {
      "tab": "status",
      "targets": [
        "#v82-sanctuary-entry"
      ],
      "icon": "🏠",
      "title": "Hunter Sanctuary",
      "desc": "Arrange permanent decorations and room ambience. Preview before buying.",
      "tip": "Decorations do not affect damage or attributes."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "💾",
      "title": "Settings: Save & Load Game",
      "desc": "Open the gear for appearance, language, audio, tutorial, save slots and JSON export. Manual backups also include journal photos. On Android, automatic backup copies original PDFs into the PDF Library folder.",
      "tip": "In-app slots can be lost if app data is cleared; keep an external backup too."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🔔",
      "title": "Reminders & Notifications",
      "desc": "Set reminder times in STATUS. Locked-screen delivery depends on Android alarm/notification permissions and battery restrictions.",
      "tip": "If notifications are delayed, check permissions and battery settings."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "Quest Board & Streak Goal",
      "desc": "Check off completed quests; they move to the bottom. The Streak target is adjustable in STATUS, not fixed at 80%.",
      "tip": "Current target: {threshold}%."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "Create a daily quest",
      "desc": "Tap Add, enter a title, choose Daily Quest, an attribute, rewards and active days. Save when ready.",
      "tip": "Example: Read 10 pages daily, assign INT."
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "Main Quest",
      "desc": "Choose Main Quest for a larger goal. Use the available schedule or plan for that mission type.",
      "tip": "Example: prepare for a language exam."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "📌",
      "title": "One-time quest",
      "desc": "In the Main Quest form, choose one-time mode, optionally set a deadline, then save. The quest is archived when completed.",
      "tip": "Example: submit an application. Undo is available on the completion day only."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "Search & filters",
      "desc": "Enter a quest name in Search. Use category and status filters to find the tasks you need.",
      "tip": "Example: search “read” to find your reading habit."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "✋",
      "title": "Reorder & Schedule Quests",
      "desc": "Long-press a quest card to reorder it. You can also add, edit, and set active weekdays for quests.",
      "tip": "Never clear app data just to fix the display."
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-bulk-toggle"
      ],
      "icon": "🛡️",
      "title": "Clear All & Habit Preset",
      "desc": "Clear All requires confirmation. If progress is already recorded, removal is scheduled after evaluation. Habit Preset follows the default order.",
      "tip": "Scheduled removal can be canceled on the Quest Board."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#dungeon-timer-text",
        "[data-dungeon-page=gateway]"
      ],
      "icon": "⏳",
      "title": "Dungeon Focus & Audio",
      "desc": "Use the focus timer for study or work. Dungeon also includes a PDF reader and Anime Lo-Fi audio.",
      "tip": "Ending a session early may cause an HP penalty.",
      "submode": "focus"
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
      "desc": "Choose a soundtrack from the Dungeon music library while focusing. Built-in tracks play offline.",
      "tip": "Find a comfortable soundtrack for your sessions."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow>summary"
      ],
      "icon": "🛡️",
      "title": "Shadow Conquest",
      "desc": "Open Shadow Conquest, tap + if you have no active target. Choose one habit and a day goal, then save. Duration is tracked automatically.",
      "tip": "Example: avoid staying up late for 30 days. Conquest continues after the goal.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        ".v96-relapse-action",
        "#v96-shadow>summary"
      ],
      "icon": "↻",
      "title": "Record relapse",
      "desc": "If a relapse occurs, tap Record Relapse and select all five emoji categories. Add optional reflection, then save to restart the duration.",
      "tip": "Personal best and milestones remain. Example reflection: put your phone away before bed.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow details[data-shadow-detail$=\"-progress\"]>summary",
        "#v96-shadow>summary"
      ],
      "icon": "📈",
      "title": "Relapse Insights",
      "desc": "Open Progress & History, then Insights to see trigger, emotion, location and activity patterns. Calendar and History are in the same panel.",
      "tip": "Insights use only recorded data for that conquest.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v6-library-entry"
      ],
      "icon": "📚",
      "title": "Knowledge Library",
      "desc": "Open the Library to read learning material and keep study notes.",
      "tip": "Material language depends on available translations.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "label[for=\"grimoire-pdf-input\"]",
        "#grimoire-recent-heading"
      ],
      "icon": "📖",
      "title": "PDF Reader",
      "desc": "Import one or more PDFs. The full-screen reader supports swipe, pinch zoom, text selection and reading history.",
      "tip": "Close the reader to return; your last page is saved.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-academy-nav"
      ],
      "icon": "🎓",
      "title": "Hunter Academy",
      "desc": "Practice vocabulary, kanji, listening and mistakes using Academy modes.",
      "tip": "Choose practice that matches your needs.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-study h2",
        "#dungeon-subtab-flashcard"
      ],
      "icon": "🃏",
      "title": "Flashcards & Review",
      "desc": "Study with flashcards, answer choices, and spaced review. Open Flashcards in Dungeon to create decks and review due cards.",
      "tip": "Free practice lets you review outside the schedule.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "Weekly Boss & Adaptive Raid",
      "desc": "Daily Quests grant one attack per date, up to 100 damage per active day. Normal and Challenge targets are shown below Battle Replay.",
      "tip": "New quests can use remaining daily damage."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v7-raid-content .v97-character-choice select",
        ".v7-arena-title"
      ],
      "icon": "🗡️",
      "title": "Hunter character",
      "desc": "Choose Classic, Illustrated or Female Hunter directly in Weekly Boss. The choice is shared with Shop.",
      "tip": "Visual changes do not add damage.",
      "submode": "weekly"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        "#v7-watch-battle",
        "#v7-visual-replay",
        ".v7-arena-title"
      ],
      "icon": "⚔️",
      "title": "Watch Battle & Replay",
      "desc": "Watch queued attacks as the visible Boss HP drops at each strike. Battle Replay can be enjoyed unlimited times without awarding extra damage or rewards.",
      "tip": "Rechecking the same Quest never gives a second attack."
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v83-codex .v7-codex-row summary",
        ".v83-codex summary"
      ],
      "icon": "📖",
      "title": "Abyss Codex & Boss Lore",
      "desc": "Encounter bosses and earn victories to unlock lore fragments in the Abyss Codex.",
      "tip": "The story and Raid Archive are available from Weekly Boss."
    },
    {
      "tab": "shop",
      "targets": [
        "#r3-shop-gold"
      ],
      "icon": "🪙",
      "title": "Gold",
      "desc": "Gold is in-game currency earned through activities and rewards. Check your balance before buying items.",
      "tip": "Gold is not real money and is separate from Treasury."
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "System Shop",
      "desc": "Spend Gold on Potions, Elixir, Streak Freeze, and personal rewards. Survival item base prices cannot be edited.",
      "tip": "Check your Gold before buying."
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
      "tip": "Cosmetics are separate from equipment with passive effects."
    },
    {
      "tab": "shop",
      "targets": [
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "Raid Cosmetics & Hunter Appearance",
      "desc": "Choose frames, auras, swords and fingerprint styles in Appearance and preview before buying. Equipment grants passive bonuses; cosmetics do not.",
      "tip": "Frames and Auras have no stat or damage bonuses."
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
      "tip": "Streak Shields have inventory and usage limits."
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-calc"
      ],
      "icon": "🧮",
      "title": "Treasury calculator",
      "desc": "Calculate 15,000 + 5,000, press = then Use Amount to fill the transaction form.",
      "tip": "Calculator history is not a transaction; save the transaction separately."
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
      "tip": "Example: IDR 20,000 expense, food category."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-quick-title",
        "#tx-note"
      ],
      "icon": "📝",
      "title": "Smart notes & favorites",
      "desc": "Enter a short note; use suggestions or open Favorites to reuse recurring transaction details.",
      "tip": "Check amount, category and date before saving."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-submit"
      ],
      "icon": "✓",
      "title": "Save & undo",
      "desc": "Press Save Transaction. If you make a mistake, use Undo shown after saving when available.",
      "tip": "RPG bonuses have a daily limit; transactions are not gold."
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
      "tip": "Currencies are not automatically converted."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-net-balance",
        "#tr-total-expense"
      ],
      "icon": "📊",
      "title": "Cashflow dashboard",
      "desc": "Review income, expenses, net balance and ratio for the selected period and currency.",
      "tip": "Net balance = income minus expenses for that period."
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
      "tip": "Permanently delete only when you no longer need the data."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-auto-insights-title",
        "#tr-category-breakdown"
      ],
      "icon": "📈",
      "title": "Financial insights",
      "desc": "Choose expense, income or trend charts. Read Insights to understand category patterns from recorded transactions.",
      "tip": "Use the results to review recurring expenses."
    }
  ],
  "ja": [
    {
      "tab": "status",
      "targets": [
        "#player-name-display"
      ],
      "icon": "⚔️",
      "title": "ハンターのプロフィール",
      "desc": "HP、経験値、レベル、ランク、能力値を確認。HPは評価などで変化します。",
      "tip": "活動の前後にステータスを確認しましょう。"
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar",
        "#player-name-display"
      ],
      "icon": "❤️",
      "title": "HPとストリークの違い",
      "desc": "HPの減少はストリーク目標と別です。習慣100%なら減少なし。90～99%：−5、80～89%：−10、70～79%：−15、50～69%：−20、0～49%：−25基本HP（WISで軽減可能）。",
      "tip": "変更できるストリーク目標は連続記録の維持だけに関係します。"
    },
    {
      "tab": "status",
      "targets": [
        "#xp-bar",
        "#stats-radar-svg"
      ],
      "icon": "⚡",
      "title": "経験値と能力値",
      "desc": "対象のクエストや活動でEXPを獲得。EXPバーでレベル進捗、能力パネルでSTR・INT・WIS・CHRを確認できます。",
      "tip": "例：勉強のクエストにはINTを設定。"
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🎯",
      "title": "ストリーク目標",
      "desc": "ストリークを維持するための達成率を変更できます。この目標はHP減少量には影響しません。",
      "tip": "現在のストリーク目標：{threshold}%。"
    },
    {
      "tab": "status",
      "targets": [
        "#oracle-quote-text",
        "#btn-claim-oracle"
      ],
      "icon": "🔮",
      "title": "オラクルと今日の言葉",
      "desc": "オラクルはアプリの言語で表示されます。言葉を切り替え、毎日の報酬を受け取りましょう。",
      "tip": "自作の言葉は入力した言語のまま表示されます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v7-growth-toggle"
      ],
      "icon": "📈",
      "title": "ハンターの成長",
      "desc": "ハンターの成長で活動統計、能力の成長、実績を確認できます。",
      "tip": "統計は記録された活動に基づきます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v96-habit summary",
        "#unified-habit-tabs"
      ],
      "icon": "📊",
      "title": "習慣分析",
      "desc": "習慣分析を開き、全習慣または個別の習慣を選んで、予定に基づく達成状況を確認。",
      "tip": "傾向を把握しましょう。フリーズは習慣履歴を書き換えません。"
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content",
        "#history-log-list"
      ],
      "icon": "📓",
      "title": "日記と履歴",
      "desc": "日記に気分や振り返りを記録。履歴で活動と日次評価を確認できます。",
      "tip": "日記は任意ですが、成長の振り返りに役立ちます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v7cj-tab-insights"
      ],
      "icon": "📊",
      "title": "週間分析とハンター記録",
      "desc": "週間分析で習慣の傾向を、Hunter Chronicleで物語を確認。履歴を読むだけでHPやレイドの結果は変わりません。",
      "tip": "記録が不足する週は未集計として表示されます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v82-sanctuary-entry"
      ],
      "icon": "🏠",
      "title": "ハンターの部屋",
      "desc": "永久装飾と部屋の雰囲気を設定できます。購入前にプレビューしましょう。",
      "tip": "装飾はダメージや能力値に影響しません。"
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "💾",
      "title": "設定：セーブとロード",
      "desc": "歯車から表示、言語、音声、チュートリアル、セーブとJSON書き出しを設定できます。手動バックアップには日記写真も含まれます。",
      "tip": "アプリデータ削除でスロットが消えるため、外部バックアップも保存しましょう。"
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🔔",
      "title": "リマインダーと通知",
      "desc": "STATUSで通知時刻を設定。画面ロック中の通知はAndroidの権限や省電力設定に左右されます。",
      "tip": "通知が遅れる場合は権限と省電力設定を確認してください。"
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "クエストとストリーク目標",
      "desc": "完了したクエストは下に移動します。ストリークの目標は80%固定ではなく、STATUSで変更できます。",
      "tip": "現在の目標：{threshold}%。"
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "デイリークエスト作成",
      "desc": "追加を押し、名前・デイリークエスト・能力・報酬・実施曜日を選び保存。",
      "tip": "例：毎日10ページ読む、INTを設定。"
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "メインクエスト",
      "desc": "大きな目標にはメインクエストを選び、種類に合う日程や計画を設定。",
      "tip": "例：語学試験の準備。"
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "📌",
      "title": "一回限りのクエスト",
      "desc": "メインクエスト作成で一回限りを選択し、必要なら期限を設定して保存。完了後はアーカイブされます。",
      "tip": "例：応募書類提出。取り消しは完了当日のみ。"
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "検索と絞り込み",
      "desc": "検索欄に名前を入力し、カテゴリや状態で絞り込みます。",
      "tip": "例：「読む」で読書の習慣を探す。"
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "✋",
      "title": "クエストの並び替えと曜日設定",
      "desc": "クエストを長押しして並び替え。追加・編集・実行曜日の設定もできます。",
      "tip": "表示の問題でアプリデータを消さないでください。"
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-bulk-toggle"
      ],
      "icon": "🛡️",
      "title": "全削除と習慣プリセット",
      "desc": "全削除には確認が必要です。進行状況が記録済みの場合は評価後に削除されます。プリセットは初期順序に従います。",
      "tip": "予約された削除はクエスト画面で取り消せます。"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#dungeon-timer-text",
        "[data-dungeon-page=gateway]"
      ],
      "icon": "⏳",
      "title": "ダンジョン集中モード",
      "desc": "集中タイマーで勉強や作業。PDFリーダーとアニメLo-Fiも利用できます。",
      "tip": "途中終了するとHPが減る場合があります。",
      "submode": "focus"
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
      "desc": "ダンジョンの音楽ライブラリから曲を選び、集中時間を楽しめます。標準楽曲はオフラインで再生できます。",
      "tip": "集中しやすい曲を選びましょう。"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow>summary"
      ],
      "icon": "🛡️",
      "title": "シャドウ・コンクエスト",
      "desc": "シャドウ・コンクエストを開き、目標がなければ＋を押す。習慣を一つ選び、目標日数を設定し保存。自動計測されます。",
      "tip": "例：30日間夜更かしを控える。達成後も継続。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        ".v96-relapse-action",
        "#v96-shadow>summary"
      ],
      "icon": "↻",
      "title": "再発を記録",
      "desc": "再発したら記録ボタンを押し、5つの絵文字カテゴリを入力。任意の振り返りを追加して保存すると日数がリセット。",
      "tip": "自己記録と実績は保持。例：寝る前にスマホを離す。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow details[data-shadow-detail$=\"-progress\"]>summary",
        "#v96-shadow>summary"
      ],
      "icon": "📈",
      "title": "再発分析",
      "desc": "進捗と履歴から分析を選ぶと、きっかけ・感情・場所・行動の傾向がわかります。同じパネルにカレンダーと履歴もあります。",
      "tip": "分析はその目標に記録したデータのみを使用。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v6-library-entry"
      ],
      "icon": "📚",
      "title": "ナレッジライブラリ",
      "desc": "ライブラリで学習資料を読み、メモを残しましょう。",
      "tip": "資料の言語は翻訳の有無によります。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "label[for=\"grimoire-pdf-input\"]",
        "#grimoire-recent-heading"
      ],
      "icon": "📖",
      "title": "PDFリーダー",
      "desc": "PDFを複数選択できます。全画面でスワイプ、ピンチズーム、文字選択、閲覧履歴を利用できます。",
      "tip": "閉じると元の画面に戻り、最後のページが保存されます。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-academy-nav"
      ],
      "icon": "🎓",
      "title": "ハンターアカデミー",
      "desc": "語彙、漢字、リスニング、間違いの復習をモードから選べます。",
      "tip": "目的に合う練習を選びましょう。",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-study h2",
        "#dungeon-subtab-flashcard"
      ],
      "icon": "🃏",
      "title": "フラッシュカードと復習",
      "desc": "選択式フラッシュカードと間隔反復。ダンジョンでデッキを作成し、復習できます。",
      "tip": "自由練習では予定外のカードも復習できます。",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "ウィークリーボス",
      "desc": "デイリークエストの攻撃は1日1回、活動日ごとに最大100ダメージです。通常・チャレンジ目標はリプレイの下に表示されます。",
      "tip": "新しいクエストは当日の残りダメージ枠を利用できます。"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v7-raid-content .v97-character-choice select",
        ".v7-arena-title"
      ],
      "icon": "🗡️",
      "title": "ハンターの外見",
      "desc": "週間ボスでクラシック、イラスト、女性ハンターを選択できます。ショップと同期します。",
      "tip": "外見を変えてもダメージは増えません。",
      "submode": "weekly"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        "#v7-watch-battle",
        "#v7-visual-replay",
        ".v7-arena-title"
      ],
      "icon": "⚔️",
      "title": "バトルとリプレイ",
      "desc": "未再生の攻撃を表示すると、命中時にボスHPの表示が減少します。リプレイは何度でも視聴できますが、追加ダメージや報酬はありません。",
      "tip": "同じクエストの再チェックでは攻撃は増えません。"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v83-codex .v7-codex-row summary",
        ".v83-codex summary"
      ],
      "icon": "📖",
      "title": "深淵の図鑑と物語",
      "desc": "ボスとの遭遇や勝利で物語の断片を解放し、深淵の図鑑で読めます。",
      "tip": "週刊ボスの画面から物語とレイド履歴を開けます。"
    },
    {
      "tab": "shop",
      "targets": [
        "#r3-shop-gold"
      ],
      "icon": "🪙",
      "title": "ゴールド",
      "desc": "ゴールドは活動や報酬で得るゲーム内通貨。購入前に残高を確認。",
      "tip": "実際のお金とは別で、家計簿とは連動しません。"
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "システムショップ",
      "desc": "ゴールドでポーション、エリクサー、ストリーク保護やご褒美を購入。回復アイテムの基本価格は固定です。",
      "tip": "購入前にゴールド残高を確認しましょう。"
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
      "tip": "外見アイテムとパッシブ効果のある装備は別です。"
    },
    {
      "tab": "shop",
      "targets": [
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "レイド装飾とハンターの外見",
      "desc": "外見でフレーム、オーラ、剣、指紋を選び購入前に確認できます。装備にはパッシブ効果がありますが、装飾にはありません。",
      "tip": "装飾品に能力値やダメージの効果はありません。"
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
      "tip": "ストリークシールドには所持数と使用制限があります。"
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-calc"
      ],
      "icon": "🧮",
      "title": "家計簿電卓",
      "desc": "15,000＋5,000を計算し、＝を押して金額を反映すると取引フォームに入力されます。",
      "tip": "計算履歴は取引ではありません。取引は別途保存。"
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
      "tip": "例：食費20,000 IDRの支出。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-quick-title",
        "#tx-note"
      ],
      "icon": "📝",
      "title": "スマートメモとお気に入り",
      "desc": "短いメモを入力し、候補またはお気に入りから繰り返し取引を再利用。",
      "tip": "保存前に金額・カテゴリ・日付を確認。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-submit"
      ],
      "icon": "✓",
      "title": "保存と取り消し",
      "desc": "取引を保存。誤入力した場合は保存後に表示される取り消しを利用できます。",
      "tip": "RPG報酬には日次上限があり、取引額はゴールドと別です。"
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
      "tip": "異なる通貨は自動換算されません。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-net-balance",
        "#tr-total-expense"
      ],
      "icon": "📊",
      "title": "収支ダッシュボード",
      "desc": "選択した期間と通貨の収入、支出、純収支、比率を確認。",
      "tip": "純収支＝対象期間の収入−支出。"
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
      "tip": "不要と確認した場合だけ完全削除。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-auto-insights-title",
        "#tr-category-breakdown"
      ],
      "icon": "📈",
      "title": "家計分析",
      "desc": "支出・収入・推移グラフを選び、分析で記録済み取引のカテゴリ傾向を確認。",
      "tip": "定期的な支出の見直しに活用。"
    }
  ]
};

    function detectActiveLang() {
        if(['id','en','ja'].includes(gameState?.language))return gameState.language;
        if (document.getElementById('lang-btn-ja')?.style.borderColor.includes('6, 182, 212') ||
            document.getElementById('lang-btn-ja')?.style.background.includes('8, 51, 68')) return 'ja';
        if (document.getElementById('lang-btn-en')?.style.borderColor.includes('6, 182, 212') ||
            document.getElementById('lang-btn-en')?.style.background.includes('8, 51, 68')) return 'en';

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

    function getSteps() {
        const steps=TUT_DATA[detectActiveLang()] || TUT_DATA.id;return automaticTab?steps.filter(s=>s.tab===automaticTab):steps;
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
        if(automaticTab){progress()[automaticTab]={state:'inProgress',step:tutStep};saveState();}
        switchAndHighlightFeature(item.tab, item.targets, item.submode);
    }

    function closeTutorialTour(playDoneSound, silent=false) {
        tutorialSpotlightRequest++;
        if(!silent)playTutorialSound(playDoneSound?'finish':'back');
        clearTutorialSpotlight();document.body.classList.remove('sysrpg-tutorial-active');document.body.style.removeProperty('--rc3-guide-spacer');
        const finishedTab=automaticTab;automaticTab=null;tutorialLaunchScheduled=false;tutorialIsOpen=false;
        if(finishedTab){progress()[finishedTab]={state:playDoneSound?'completed':'paused',step:tutStep};if(gameState.contextTutorialTabs)gameState.contextTutorialTabs[finishedTab]=true;}
        else {tutorialCompletedThisSession=true;freshProfileTutorial=false;if(playDoneSound&&gameState.contextTutorialTabs)contextTabs.forEach(k=>gameState.contextTutorialTabs[k]=true);try{localStorage.setItem(TUTORIAL_STORAGE_KEY,'true');}catch(_){}}
        if(gameState.contextTutorialTabs&&contextTabs.every(k=>gameState.contextTutorialTabs[k])){delete gameState.firstTutorialPendingRC3;freshProfileTutorial=false;}
        saveState();document.getElementById('sysrpg-force-tutorial')?.remove();
        if(!silent&&!finishedTab&&originTab&&activeTab()!==originTab)quiet(()=>switchTab(originTab,true));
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
        originTab=activeTab();automaticTab=contextTab;
        if(contextTab&&gameState.contextTutorialTabs)gameState.contextTutorialTabs[contextTab]=true;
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
            });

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
    const tabTitle=k=>({status:'Status',quests:'Quest',dungeon:'Dungeon',shop:'Shop',treasury:'Treasury'}[k]||k);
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
