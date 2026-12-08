/* Web reminders, Android alarm synchronization, and widget bridge payloads. */

// 10. MOBILE PUSH NOTIFICATION REMINDERS
// ==========================================
// Five independent local-time reminder slots. Earlier three-slot settings are migrated once.
const SYSTEM_REMINDER_DEFAULT_TIMES = Object.freeze({
    Pagi: '04:00', Siang: '12:00', Sore: '15:30', Petang: '18:00', Malam: '20:00'
});
const SYSTEM_REMINDER_SLOTS = Object.keys(SYSTEM_REMINDER_DEFAULT_TIMES);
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
            testTitle: '⚔️ SYSTEM // Pengingat Daily Quest',
            testSent: '📲 Notifikasi Terkirim ke Layar Atas HP!',
            previewTitle: 'PREVIEW NOTIFIKASI',
            previewBody: (body) => `Izin notifikasi OS belum diizinkan di browser ini, namun isi pesan pengingatmu adalah:\n\n"${body}"`,
            slotFocus: (cnt, slotLbl, list) => `${cnt} misi ${slotLbl} menunggumu (${list})`,
            dayFocus: (cnt) => `${cnt} Daily Quest hari ini masih menunggu diselesaikan`,
            schedTitle: (slotLbl) => `⚔️ SYSTEM // Pengingat ${slotLbl}`,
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
            testTitle: '⚔️ SYSTEM // Daily Quest Alert',
            testSent: '📲 Notification Sent to Phone Status Bar!',
            previewTitle: 'NOTIFICATION PREVIEW',
            previewBody: (body) => `OS notification permission is not granted in this browser, but your reminder message is:\n\n"${body}"`,
            slotFocus: (cnt, slotLbl, list) => `${cnt} ${slotLbl} quests await you (${list})`,
            dayFocus: (cnt) => `${cnt} Daily Quests today are still waiting to be completed`,
            schedTitle: (slotLbl) => `⚔️ SYSTEM // ${slotLbl} Reminder`,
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
            testTitle: '⚔️ SYSTEM // デイリークエスト通知',
            testSent: '📲 ステータスバーに通知を送信しました！',
            previewTitle: '通知プレビュー',
            previewBody: (body) => `このブラウザではOS通知が許可されていません。送信されるメッセージ内容：\n\n「${body}」`,
            slotFocus: (cnt, slotLbl, list) => `${slotLbl}のクエスト ${cnt} 件が待機中です（${list}）`,
            dayFocus: (cnt) => `本日のデイリークエスト ${cnt} 件がまだ未完了です`,
            schedTitle: (slotLbl) => `⚔️ SYSTEM // ${slotLbl}のリマインダー`,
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
        if (rem.enabled) {
            badge.textContent = d.active;
            badge.style.cssText = 'font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 9999px; background: rgba(16,185,129,0.2); color: #34d399; border: 1px solid rgba(16,185,129,0.45);';
            btn.textContent = d.turnOff;
            btn.style.cssText = 'flex: 1; font-weight: 700; font-size: 0.75rem; padding: 0.55rem 0.65rem; border-radius: 0.75rem; background: rgba(244,63,94,0.16); color: #fda4af; border: 1px solid rgba(244,63,94,0.45);';
        } else {
            badge.textContent = d.inactive;
            badge.style.cssText = 'font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 9999px; background: rgba(100,116,139,0.2); color: #94a3b8; border: 1px solid #475569;';
            btn.textContent = d.turnOn;
            btn.style.cssText = 'flex: 1; font-weight: 700; font-size: 0.75rem; padding: 0.55rem 0.65rem; border-radius: 0.75rem; background: rgba(6,182,212,0.18); color: #67e8f9; border: 1px solid rgba(6,182,212,0.45);';
        }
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
    try {
        if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, {
                    body,
                    tag,
                    renotify: true,
                    vibrate: [200, 100, 200]
                });
                return true;
            }
        }
    } catch (e) {}

    try {
        new Notification(title, { body, tag });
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

const V82_REMINDER_PROMPTS={"Pagi": [["Mulai hari dengan satu quest ringan.", "Start with one easy quest.", "簡単なクエストから始めよう。"], ["Hari baru, kesempatan baru.", "A new day, a new opportunity.", "新しい一日、新しい機会。"], ["Bangun ritme sebelum mengejar target.", "Build your rhythm before chasing targets.", "目標の前にリズムを整えよう。"], ["Satu langkah kecil membuka perjalanan hari ini.", "One small step opens today’s journey.", "小さな一歩から今日の旅が始まる。"], ["Pilih misi pertama yang paling mudah dimulai.", "Choose the mission that is easiest to start.", "最も始めやすい任務を選ぼう。"], ["Awali pagi dengan fokus dan tenang.", "Begin the morning calmly and focused.", "落ち着いて集中し朝を始めよう。"], ["Periksa jadwal sebelum memulai aktivitas.", "Check your schedule before getting started.", "始める前に予定を確認しよう。"], ["Momentum tumbuh dari langkah pertama.", "Momentum grows from the first step.", "勢いは最初の一歩から生まれる。"], ["Hunter, siapkan perlengkapan dan prioritasmu.", "Hunter, prepare your gear and priorities.", "ハンター、準備と優先順位を整えよう。"], ["Tidak perlu sempurna untuk mulai.", "You need not be perfect to begin.", "完璧でなくても始められる。"]], "Siang": [["Cek progres dan ambil jeda sejenak.", "Check progress and take a short break.", "進捗を確認し少し休憩しよう。"], ["Setengah hari telah berlalu; pilih prioritas berikutnya.", "Half the day has passed; choose your next priority.", "一日の半分が過ぎた。次の優先課題を選ぼう。"], ["Isi energi sebelum melanjutkan misi.", "Refuel before continuing your missions.", "任務の続きの前にエネルギーを補給しよう。"], ["Pencapaian kecil tetap berarti.", "Small achievements still count.", "小さな達成にも意味がある。"], ["Periksa quest yang paling memungkinkan dikerjakan.", "Look for the quest you can realistically tackle.", "今取り組めるクエストを探そう。"], ["Atur ulang fokus untuk sisa hari.", "Reset your focus for the rest of the day.", "残りの一日に向け集中を整えよう。"], ["Jangan lupa makan dan beristirahat.", "Remember to eat and rest.", "食事と休憩を忘れずに。"], ["Checkpoint siang: tinjau daftar misi.", "Midday checkpoint: review your missions.", "昼の確認：任務一覧を見直そう。"], ["Selesaikan satu tugas pada satu waktu.", "Finish one task at a time.", "一つずつ取り組もう。"], ["Kemajuan bukan perlombaan.", "Progress is not a race.", "成長は競争ではない。"]], "Sore": [["Masih ada waktu untuk mengubah hasil hari ini.", "There is still time to shape today’s outcome.", "今日の結果を変える時間はまだある。"], ["Pilih satu quest yang tertunda.", "Choose one pending quest.", "残っているクエストを一つ選ぼう。"], ["Lanjutkan ritme yang sudah dibangun.", "Continue the rhythm you have built.", "積み上げたリズムを続けよう。"], ["Coba selesaikan tugas ringan terlebih dahulu.", "Try finishing a lighter task first.", "まず軽い課題から終えよう。"], ["Sore adalah kesempatan untuk kembali fokus.", "The afternoon is a chance to refocus.", "午後は集中を取り戻す機会。"], ["Tinjau rencana dan sesuaikan dengan tenaga.", "Review your plan and match it to your energy.", "計画を見直し体力に合わせよう。"], ["Satu misi selesai lebih baik daripada menunda semuanya.", "One mission finished beats postponing them all.", "一つの達成は全ての先延ばしより良い。"], ["Bergerak sedikit sebelum kembali belajar.", "Move a little before returning to study.", "学習に戻る前に少し体を動かそう。"], ["Checkpoint sore: lanjutkan yang memungkinkan.", "Afternoon checkpoint: continue what is manageable.", "午後の確認：無理なくできることを続けよう。"], ["Tetap tenang dan kerjakan prioritasmu.", "Stay calm and work on your priorities.", "落ち着いて優先課題に取り組もう。"]], "Petang": [["Review perjalanan hari ini.", "Review today’s journey.", "今日の歩みを振り返ろう。"], ["Cahaya memudar; periksa misi yang tersisa.", "The light fades; check remaining missions.", "日が暮れる。残る任務を確認しよう。"], ["Siapkan langkah terakhir yang realistis.", "Prepare a realistic final step.", "無理のない最後の一歩を準備しよう。"], ["Hargai usaha yang sudah kamu lakukan.", "Acknowledge the effort you have made.", "ここまでの努力を認めよう。"], ["Tinjau prioritas sebelum memasuki malam.", "Review priorities before nightfall.", "夜の前に優先順位を見直そう。"], ["Rapikan rencana dan ruang istirahatmu.", "Organize your plan and resting space.", "計画と休む場所を整えよう。"], ["Selesaikan yang penting, bukan semua sekaligus.", "Focus on what matters, not everything at once.", "一度に全部ではなく大切なことを。"], ["Perhatikan energi yang tersisa.", "Notice how much energy you have left.", "残りの体力に気を配ろう。"], ["Checkpoint petang: lihat perkembangan Hunter.", "Evening checkpoint: review Hunter progress.", "夕暮れの確認：ハンターの進捗を見よう。"], ["Catat satu hal baik dari hari ini.", "Note one good thing from today.", "今日の良かったことを一つ記そう。"]], "Malam": [["Pemeriksaan terakhir sebelum tengah malam.", "Final check before midnight.", "深夜前の最終確認。"], ["Hari hampir berakhir; tinjau misi hari ini.", "The day is nearly over; review today’s missions.", "一日が終わる前に今日の任務を確認しよう。"], ["Selesaikan yang memungkinkan lalu beristirahat.", "Finish what is manageable, then rest.", "無理なくできることを終え、休もう。"], ["Siapkan diri untuk hari esok.", "Prepare for tomorrow.", "明日に備えよう。"], ["Jangan korbankan waktu tidur untuk mengejar angka.", "Do not sacrifice sleep to chase numbers.", "数字のために睡眠を犠牲にしないで。"], ["Tutup perjalanan hari ini dengan tenang.", "Close today’s journey calmly.", "今日の旅を穏やかに締めくくろう。"], ["Periksa daftar misi untuk terakhir kali.", "Check the mission list one last time.", "任務一覧を最後に確認しよう。"], ["Refleksikan satu pelajaran dari hari ini.", "Reflect on one lesson from today.", "今日の学びを一つ振り返ろう。"], ["Persiapkan misi pertama besok.", "Prepare tomorrow’s first mission.", "明日の最初の任務を準備しよう。"], ["Istirahat adalah bagian dari perjalanan Hunter.", "Rest is part of a Hunter’s journey.", "休息もハンターの旅の一部。"]]};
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


// ==========================================
// 15. ANDROID HOME SCREEN WIDGET SYNC BRIDGE
// ==========================================
function syncAndroidHomeWidget() {
    // All callers use the same six-argument native contract.
    syncHomeScreenWidget();
}
