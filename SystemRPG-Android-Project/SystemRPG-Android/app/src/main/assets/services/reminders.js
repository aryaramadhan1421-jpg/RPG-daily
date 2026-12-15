function ensureReminderState() {
    if (!gameState.reminders || typeof gameState.reminders !== 'object') {
        gameState.reminders = { enabled: false, times: {}, lastFired: {} };
    }
    const rem = gameState.reminders;
    if (!rem.times || typeof rem.times !== 'object') rem.times = {};
    if (!rem.lastFired || typeof rem.lastFired !== 'object') rem.lastFired = {};
    if ((rem.scheduleVersion || 0) < 2) {
        // Keep manually customized legacy slots; replace only the historical stock values.
        const oldDefaults = { Pagi: '07:30', Sore: '16:30', Malam: '20:30' };
        for (const slot of Object.keys(oldDefaults)) {
            if (!rem.times[slot] || rem.times[slot] === oldDefaults[slot]) {
                rem.times[slot] = SYSTEM_REMINDER_DEFAULT_TIMES[slot];
            }
        }
        rem.scheduleVersion = 2;
    }
    for (const slot of SYSTEM_REMINDER_SLOTS) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(rem.times[slot] || ''))) {
            rem.times[slot] = SYSTEM_REMINDER_DEFAULT_TIMES[slot];
        }
    }
    return rem;
}

function getReminderLang() {
    const saved = (typeof gameState !== 'undefined' && gameState.language) ||
                  localStorage.getItem('system_rpg_lang') ||
                  (typeof appLanguage !== 'undefined' ? appLanguage : 'id');
    if (saved.startsWith('ja')) return 'ja';
    if (saved.startsWith('en')) return 'en';
    return 'id';
}

function getReminderDict() {
    const lang = getReminderLang();
    const dicts = {
        id: {
            active: 'AKTIF',
            inactive: 'NONAKTIF',
            turnOff: '🔕 Matikan Notifikasi',
            turnOn: '🔔 Aktifkan Notifikasi',
            saved: '⏰ Jadwal Reminder Disimpan',
            permTitle: 'IZIN NOTIFIKASI DIBUTUHKAN',
            permBody: 'Browser / HP memblokir izin notifikasi. Buka Pengaturan Browser / Info Aplikasi Android → Notifikasi → Izinkan agar pengingat layar atas muncul.',
            deniedTitle: 'NOTIFIKASI DIBLOKIR SISTEM',
            deniedBody: 'Izin notifikasi saat ini berstatus Diblokir. Silakan aktifkan izin Notifikasi untuk aplikasi/situs ini di Pengaturan HP Anda.',
            enabledToast: '🔔 Reminder Notifikasi HP Aktif!',
            disabledToast: '🔕 Reminder Notifikasi Dimatikan',
            slots: { Pagi: 'Subuh', Siang: 'Siang', Sore: 'Sore', Petang: 'Petang', Malam: 'Malam' },
            testPending: (name, count, list) => `Hunter ${name}, masih ada ${count} Daily Quest belum selesai (${list})!`,
            testDone: (name) => `Luar biasa Hunter ${name}! Semua Daily Quest hari ini sudah selesai 100%!`,
            testTitle: 'Pengingat Daily Quest',
            testSent: '📲 Notifikasi Terkirim ke Layar Atas HP!',
            previewTitle: 'PREVIEW NOTIFIKASI',
            previewBody: (body) => `Izin notifikasi OS belum diizinkan di browser ini, namun isi pesan pengingatmu adalah:\n\n"${body}"`,
            slotFocus: (cnt, slotLbl, list) => `${cnt} misi ${slotLbl} menunggumu (${list})`,
            dayFocus: (cnt) => `${cnt} Daily Quest hari ini masih menunggu diselesaikan`,
            schedTitle: (slotLbl) => `Pengingat ${slotLbl}`,
            schedBody: (name, focus, streak) => `Hunter ${name}, ${focus}. Jaga Streak ${streak} harimu!`
        },
        en: {
            active: 'ACTIVE',
            inactive: 'INACTIVE',
            turnOff: '🔕 Disable Notifications',
            turnOn: '🔔 Enable Notifications',
            saved: '⏰ Reminder Schedule Saved',
            permTitle: 'NOTIFICATION PERMISSION REQUIRED',
            permBody: 'Your browser/device blocked notifications. Open Browser Settings / Android App Info → Notifications → Allow to receive top-bar alerts.',
            deniedTitle: 'NOTIFICATIONS BLOCKED BY SYSTEM',
            deniedBody: 'Notifications are currently blocked. Please enable Notification permission for this app/site in your phone Settings.',
            enabledToast: '🔔 Mobile Push Reminders Enabled!',
            disabledToast: '🔕 Push Reminders Disabled',
            slots: { Pagi: 'Early Morning', Siang: 'Noon', Sore: 'Afternoon', Petang: 'Evening', Malam: 'Night' },
            testPending: (name, count, list) => `Hunter ${name}, you still have ${count} unfinished Daily Quests (${list})!`,
            testDone: (name) => `Outstanding, Hunter ${name}! All Daily Quests for today are 100% complete!`,
            testTitle: 'Daily Quest Alert',
            testSent: '📲 Notification Sent to Phone Status Bar!',
            previewTitle: 'NOTIFICATION PREVIEW',
            previewBody: (body) => `OS notification permission is not granted in this browser, but your reminder message is:\n\n"${body}"`,
            slotFocus: (cnt, slotLbl, list) => `${cnt} ${slotLbl} quests await you (${list})`,
            dayFocus: (cnt) => `${cnt} Daily Quests today are still waiting to be completed`,
            schedTitle: (slotLbl) => `${slotLbl} Reminder`,
            schedBody: (name, focus, streak) => `Hunter ${name}, ${focus}. Protect your ${streak}-day Streak!`
        },
        ja: {
            active: '有効',
            inactive: '無効',
            turnOff: '🔕 通知をオフにする',
            turnOn: '🔔 通知をオンにする',
            saved: '⏰ リマインダー時間を保存しました',
            permTitle: '通知の許可が必要です',
            permBody: 'ブラウザまたは端末で通知がブロックされています。設定 → 通知 → 許可をオンにしてください。',
            deniedTitle: 'システムにより通知がブロックされています',
            deniedBody: '現在通知がブロックされています。端末の設定からこのアプリ/サイトの通知を許可してください。',
            enabledToast: '🔔 スマホ通知リマインダーを有効にしました！',
            disabledToast: '🔕 通知リマインダーをオフにしました',
            slots: { Pagi: '早朝', Siang: '昼', Sore: '午後', Petang: '夕方', Malam: '夜' },
            testPending: (name, count, list) => `ハンター ${name}、未完了のデイリークエストが残り ${count} 件あります（${list}）！`,
            testDone: (name) => `素晴らしい、ハンター ${name}！本日のデイリークエストは100%完了しています！`,
            testTitle: 'デイリークエスト通知',
            testSent: '📲 ステータスバーに通知を送信しました！',
            previewTitle: '通知プレビュー',
            previewBody: (body) => `このブラウザではOS通知が許可されていません。送信されるメッセージ内容：\n\n「${body}」`,
            slotFocus: (cnt, slotLbl, list) => `${slotLbl}のクエスト ${cnt} 件が待機中です（${list}）`,
            dayFocus: (cnt) => `本日のデイリークエスト ${cnt} 件がまだ未完了です`,
            schedTitle: (slotLbl) => `${slotLbl}のリマインダー`,
            schedBody: (name, focus, streak) => `ハンター ${name}、${focus}。${streak}日連続ストリークを守り抜け！`
        }
    };
    return dicts[lang] || dicts.id;
}

function renderReminderUI() {
    const rem = ensureReminderState();
    if (typeof updateHunterHealthGuideLanguage === 'function') updateHunterHealthGuideLanguage();
    const d = getReminderDict();
    const badge = document.getElementById('notif-status-badge');
    const btn = document.getElementById('btn-toggle-notif');
    for (const slot of SYSTEM_REMINDER_SLOTS) {
        const el = document.getElementById('rem-time-' + slot.toLowerCase());
        if (el) el.value = rem.times[slot];
    }

    document.querySelectorAll('[data-rem-label]').forEach(label => {
        const slot = label.getAttribute('data-rem-label');
        const icon = {Pagi:'🌄', Siang:'☀️', Sore:'🌤️', Petang:'🌇', Malam:'🌙'}[slot] || '⏰';
        label.textContent = `${icon} ${d.slots[slot] || slot}`;
    });
    if (badge && btn) {
        badge.textContent = rem.enabled ? d.active : d.inactive;
        badge.dataset.enabled = String(rem.enabled);
        btn.textContent = rem.enabled ? d.turnOff : d.turnOn;
        btn.setAttribute('aria-pressed', String(rem.enabled));
    }

    if (rem.enabled && typeof syncSystemReminders === 'function') {
        syncSystemReminders();
    }
}

function saveReminders() {
    const rem = ensureReminderState();
    const d = getReminderDict();
    for (const slot of SYSTEM_REMINDER_SLOTS) {
        const value = document.getElementById('rem-time-' + slot.toLowerCase())?.value;
        if (value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)) rem.times[slot] = value;
    }
    saveState();
    syncSystemReminders();
    spawnFloatingReward(d.saved);
    if(rem.enabled)void offerAndroidAlertSettings();
}

async function togglePushReminder() {
    SoundFX.playClick();
    const rem = ensureReminderState();
    const d = getReminderDict();

    if (!rem.enabled) {
        if (!window.AndroidBridge && 'Notification' in window) {
            if (Notification.permission === 'default') {
                const perm = await Notification.requestPermission();
                if (perm !== 'granted') {
                    showSystemModal(d.permTitle, d.permBody);
                    return;
                }
            } else if (Notification.permission === 'denied') {
                showSystemModal(d.deniedTitle, d.deniedBody);
                return;
            }
        }
        rem.enabled = true;
        saveState();
        renderReminderUI();
        syncSystemReminders();
        spawnFloatingReward(d.enabledToast);
        if(!requestFirstNotificationPermission())void offerAndroidAlertSettings();
    } else {
        rem.enabled = false;
        saveState();
        renderReminderUI();
        cancelNativeSystemReminders();
        spawnFloatingReward(d.disabledToast);
    }
}

function getPendingDailySummary() {
    const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
    const pending = dailyQuests.filter(q => !q.completed);
    return {
        total: dailyQuests.length,
        done: V8Core.sum(dailyQuests),
        fullDone: dailyQuests.filter(q=>V8Core.credit(q)===1).length,
        pendingCount: dailyQuests.filter(q=>V8Core.credit(q)<1).length,
        sampleTitles: dailyQuests.filter(q=>V8Core.credit(q)<1).slice(0, 3).map(q => q.title)
    };
}

async function fireOsNotification(title, body, tag = 'system-rpg-reminder') {
    if (window.AndroidBridge && typeof window.AndroidBridge.showNotification === 'function') {
        window.AndroidBridge.showNotification(title, body);
        return true;
    }
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return false;
    }
    const brandedTitle = `SYSTEM RPG · ${title}`;
    const icon = new URL('icon-192.png', document.baseURI).href;
    try {
        if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(brandedTitle, {
                    body,
                    icon,
                    tag,
                    renotify: true,
                    vibrate: [200, 100, 200]
                });
                return true;
            }
        }
    } catch (e) {}

    try {
        new Notification(brandedTitle, { body, tag, icon });
        return true;
    } catch (e) {
        return false;
    }
}

async function sendTestSystemNotification() {
    SoundFX.playClick();
    const d = getReminderDict();
    if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
    }
    const summary = getPendingDailySummary();
    const body = summary.pendingCount > 0
        ? d.testPending(gameState.player.name, summary.pendingCount, summary.sampleTitles.join(', '))
        : d.testDone(gameState.player.name);

    const ok = await fireOsNotification(d.testTitle, body, 'system-rpg-test');
    if (ok) {
        spawnFloatingReward(d.testSent);
    } else {
        showSystemModal(d.previewTitle, d.previewBody(body));
    }
}

function syncSystemReminders() {
    if(V8Core.batch)return;
    const rem = ensureReminderState();
    if (!rem.enabled) { cancelNativeSystemReminders(); return; }
    const summary = getPendingDailySummary();
    const pct = summary.total > 0 ? Math.floor((summary.done / summary.total) * 100 + 1e-9) : 0;
    const thresholdPct = getStreakThresholdPct();
    const lang = getReminderLang();
    try {
        if (window.AndroidBridge) {
            if (typeof window.AndroidBridge.scheduleDailyRemindersFull === 'function') {
                window.AndroidBridge.scheduleDailyRemindersFull(JSON.stringify({
                    times: rem.times,
                    pendingCount: summary.pendingCount,
                    doneCount: summary.fullDone,
                    totalCount: summary.total,
                    pct: pct,
                    thresholdPct: thresholdPct,
                    playerName: gameState.player.name,
                    streak: gameState.player.streak,
                    language: lang
                }));
            }
            else if (typeof window.AndroidBridge.scheduleDailyReminders === 'function') {
                // Fallback for older APKs only; avoid scheduling all alarms twice.
                window.AndroidBridge.scheduleDailyReminders(
                    JSON.stringify(rem.times), summary.pendingCount, gameState.player.name
                );
            }
        }
    } catch (e) {}
}

function cancelNativeSystemReminders() {
    try {
        if (window.AndroidBridge && typeof window.AndroidBridge.cancelDailyReminders === 'function') {
            window.AndroidBridge.cancelDailyReminders();
        }
    } catch (e) {}
}

function v91StreakDays(start, length=7) {
    const actual=formatDateKey(new Date()), active=getCurrentGameDateKey();
    const map={completed:'1',protected:'2',broken:'3',no_quests:'4'};
    return Array.from({length},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);const key=formatDateKey(d);if(key>actual)return '0';const e=gameState.history?.evaluations?.[key];if(e&&!e.estimated&&map[e.streakStatus])return map[e.streakStatus];if(key===actual&&key===active){const q=getPendingDailySummary();return !q.total?'4':q.done/q.total>=getStreakThresholdRatio()?'1':'0';}return '0';}).join('');
}

// R369: bounded, read-only cache for optional native statistics widgets.
function r369SyncWidgetStats(refresh=true){
    const bridge=window.AndroidBridge;
    if(typeof bridge?.updateGrowthWidgetStats!=='function'||typeof gameState==='undefined'||!gameState.player)return;
    try{
        const p=gameState.player, now=new Date(), date=formatDateKey(now), summary=getPendingDailySummary(), active=getCurrentGameDateKey()===date;
        const monday=new Date(now);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
        const week=Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(d.getDate()+i);const key=formatDateKey(d);if(key>date)return null;
          if(key===date&&active)return summary.total?{pct:Math.floor(summary.done/summary.total*100+1e-9),target:getStreakThresholdPct()}:null;
          const a=gameState.dailyScheduleSnapshots?.[key];if(!Array.isArray(a?.questIds)||!Array.isArray(a.completedIds))return null;
          const ids=new Set(a.questIds.map(String));if(!ids.size)return null;
          const done=new Set(a.completedIds.map(String).filter(x=>ids.has(x))),part=new Set((a.partialIds||[]).map(String).filter(x=>ids.has(x)&&!done.has(x)));
          return {pct:Math.floor((done.size+part.size*.4)/ids.size*100+1e-9),target:Number.isFinite(a.thresholdPct)?a.thresholdPct:null};
        });
        let mastery=null,reading=null,focus=null;
        try{mastery=window.RPGGrowth?.read()?.skills.length??null;}catch(_){}
        try{const lib=JSON.parse(localStorage.getItem('system_rpg_v6_library')||'{}');if(lib&&typeof lib==='object'&&!Array.isArray(lib))reading=Object.values(lib).filter(x=>x?.bookmark===true).length;}catch(_){}
        try{if(active)focus=(window.V84History?.records(gameState,'logs',date.slice(0,7))||[]).filter(l=>l.dateStr===date&&l.type==='Dungeon Clear'&&Number.isFinite(l.focusMinutes)&&l.focusMinutes>=0).reduce((n,l)=>n+l.focusMinutes,0);}catch(_){}
        const avatars=['kaze','ryujin','alden','shirayuki','ayame','mizuki'];
        const rank=['E-RANK','D-RANK','C-RANK','B-RANK','A-RANK','S-RANK','NATIONAL'].indexOf(getPlayerRank(p.level,p.stats).rankCode);
        const avatar=p.avatarType==='evolution'&&avatars.includes(p.avatarEvolutionId)?p.avatarEvolutionId+'-'+Math.max(0,rank):'';
        bridge.updateGrowthWidgetStats(JSON.stringify({date,avatar,rankCode:getPlayerRank(p.level,p.stats).rankCode,gold:p.gold,xp:p.xp,xpGoal:getRequiredXP(p.level),focus,mastery,reading,done:active?summary.fullDone:null,total:active?summary.total:null,weekStart:formatDateKey(monday),week}),!!refresh);
    }catch(e){console.warn('Optional stats widget cache:',e);}
}
function syncHomeScreenWidget() {
    try {
        if (!window.AndroidBridge || typeof gameState === 'undefined' || !gameState.player) return;
        const p = gameState.player;
        const rankObj = (typeof getPlayerRank === 'function') ? getPlayerRank(p.level) : { title: 'E-Rank' };
        const summary = (typeof getPendingDailySummary === 'function') ? getPendingDailySummary() : { done: 0, total: 0 };
        const dailyPct = summary.total > 0 ? Math.floor((summary.done / summary.total) * 100 + 1e-9) : 0;

       if (typeof window.AndroidBridge.setAppLanguage === 'function') {
            window.AndroidBridge.setAppLanguage(v6UiLang());
        }
        window.AndroidBridge.setWidgetTheme?.(gameState.uiTheme||'cyber',gameState.uiMode||'dark');
        r369SyncWidgetStats(false);
        if (typeof window.AndroidBridge.updateWidgetDataWithHistory === 'function') {
            const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);
            const rolling=new Date();rolling.setDate(rolling.getDate()-6);
            if(typeof window.AndroidBridge.updateWidgetDataRolling==='function')window.AndroidBridge.updateWidgetDataRolling(p.streak||0,rankObj.title||'E-Rank',p.level||1,p.hp??100,p.maxHp??100,dailyPct,v91StreakDays(d),v91StreakDays(rolling));
            else window.AndroidBridge.updateWidgetDataWithHistory(p.streak||0,rankObj.title||'E-Rank',p.level||1,p.hp??100,p.maxHp??100,dailyPct,v91StreakDays(d));
        } else if (typeof window.AndroidBridge.updateWidgetData === 'function') {
            window.AndroidBridge.updateWidgetData(
                p.streak || 0,
                rankObj.title || 'E-Rank',
                p.level || 1,
                p.hp ?? 100,
                p.maxHp ?? 100,
                dailyPct
            );
        }
    } catch (e) {}
}

function reminderSlotPrompt(slot) {const list=V82_REMINDER_PROMPTS[slot];if(!list)return '';const n=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000);return v6Text(...list[n%list.length]);}

function v84ClearReminder(slot){const bank=[['Nikmati istirahatmu.','Enjoy your rest.','ゆっくり休もう。'],['Hargai usaha hari ini.','Celebrate your effort today.','今日の努力を認めよう。'],['Misi hari ini berhasil dituntaskan.','Today’s missions are complete.','今日の任務は完了した。'],['Isi kembali energimu.','Recharge your energy.','エネルギーを回復しよう。'],['Perjalanan berlanjut esok hari.','The journey continues tomorrow.','旅は明日も続く。']];const n=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000);return v6Text(...bank[(n+Math.max(0,SYSTEM_REMINDER_SLOTS.indexOf(slot)))%bank.length]);}

function checkScheduledReminderTick() {
    const rem = ensureReminderState();
    if (!rem.enabled) return;
    // The Android AlarmManager owns background and foreground delivery inside the APK.
    if (window.AndroidBridge && typeof window.AndroidBridge.scheduleDailyRemindersFull === 'function') return;
    const d = getReminderDict();

    const now = new Date();
    const todayKey = formatDateKey(now);
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nowTime = `${hh}:${mm}`;

    if (!rem.lastFired) rem.lastFired = {};

    SYSTEM_REMINDER_SLOTS.forEach(slot => {
        const targetTime = rem.times[slot];
        const fireKey = `${todayKey}_${slot}`;
        if (targetTime && nowTime === targetTime && !rem.lastFired[fireKey]) {
            const summary = getPendingDailySummary();
            {
                rem.lastFired[fireKey] = true;
                saveState();
                const slotLbl = d.slots[slot] || slot;
                const slotPending = gameState.quests.filter(
                    q => q.category === 'Daily Quest' && !q.completed && isQuestActiveOnDate(q,getCurrentGameDateKey()) && inferQuestTimeSlot(q) === slot
                );
                const focusText = slotPending.length > 0
                    ? d.slotFocus(slotPending.length, slotLbl, slotPending.slice(0, 2).map(q => q.title).join(', '))
                    : d.dayFocus(summary.pendingCount);

                fireOsNotification(
                    d.schedTitle(slotLbl),
                    summary.total===0 ? v6Text('Tidak ada Daily Quest terjadwal hari ini.','No daily quests scheduled today.','本日はデイリークエストの予定がありません。') : summary.pendingCount ? `${reminderSlotPrompt(slot)} ${d.schedBody(gameState.player.name, focusText, gameState.player.streak)}` : `${d.testDone(gameState.player.name)} ${v84ClearReminder(slot)}`,
                    `system-rpg-${slot.toLowerCase()}`
                );
            }
        }
    });
}

function syncAndroidHomeWidget() {
    // All callers use the same six-argument native contract.
    syncHomeScreenWidget();
}
