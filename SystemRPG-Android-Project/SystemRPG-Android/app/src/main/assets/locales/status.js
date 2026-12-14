/* Phase 2: extracted legacy global handlers; loaded before app.js. No top-level initialization. */
function statusLocale() {
    const lang = v6UiLang();
    return ['id', 'en', 'ja'].includes(lang) ? lang : 'id';
}

function statusText(id, params = {}) {
    const dict = {
        rankNext: {
      id: 'Menuju {rank}: butuh Lv.{level} & Avg Stat {stat}',
      en: 'To {rank}: requires Lv.{level} & Avg Stat {stat}',
      ja: '{rank}まで：Lv.{level}・平均ステータス {stat} が必要'
    },
        rankMax: {
      id: '👑 PUNCAK TERTINGGI TERCAPAI (SHADOW MONARCH)',
      en: '👑 HIGHEST RANK REACHED (SHADOW MONARCH)',
      ja: '👑 最高ランク到達（シャドウモナーク）'
    },
        prime: {id: 'PRIMA (+10%)', en: 'PRIME (+10%)', ja: '絶好調 (+10%)'},
        critical: {id: 'SEKARAT (-25% EXP)', en: 'CRITICAL (-25% EXP)', ja: '瀕死 (-25% EXP)'},
        tired: {id: 'LELAH (-10% EXP)', en: 'TIRED (-10% EXP)', ja: '疲労 (-10% EXP)'},
        stable: {id: 'STABIL (1.0x)', en: 'STABLE (1.0x)', ja: '安定 (1.0x)'},
        today: {id: 'Hari Ini', en: 'Today', ja: '今日'},
        completed: {id: '{count} Selesai', en: '{count} Completed', ja: '{count}件完了'},
        allHistory: {id: 'Semua Riwayat ({count})', en: 'All History ({count})', ja: 'すべての履歴 ({count})'},
        dateHistory: {id: 'Riwayat {date} ({count})', en: 'History {date} ({count})', ja: '{date} の履歴 ({count})'},
        filterDate: {id: 'Filter Tanggal Ini', en: 'Filter This Date', ja: 'この日付で絞り込む'},
        viewAll: {id: 'Lihat Semua', en: 'View All', ja: 'すべて表示'},
        noQuests: {
      id: 'Tidak ada misi selesai pada tanggal {date}.',
      en: 'No quests completed on {date}.',
      ja: '{date} に完了したクエストはありません。'
    },
        passiveStr: {
      id: 'Pasif: +{value} Max HP (Fisik & Vitality)',
      en: 'Passive: +{value} Max HP (Physical & Vitality)',
      ja: 'パッシブ：最大HP +{value}（体力・生命力）'
    },
        passiveInt: {
      id: 'Pasif: +{value}% XP (Belajar & Fokus)',
      en: 'Passive: +{value}% XP (Learning & Focus)',
      ja: 'パッシブ：経験値 +{value}%（学習・集中力）'
    },
        passiveWis: {
      id: 'Pasif: -{value}% Damage Penalti (Mindfulness)',
      en: 'Passive: -{value}% Penalty Damage (Mindfulness)',
      ja: 'パッシブ：ペナルティダメージ -{value}%（マインドフルネス）'
    },
        passiveChr: {
      id: 'Pasif: Diskon Shop {value}% (Relasi & Sosial)',
      en: 'Passive: Shop Discount {value}% (Relationships & Social)',
      ja: 'パッシブ：ショップ割引 {value}%（人間関係・交流）'
    },
        radarAll: {
      id: 'Distribusi Level Atribut (All-Time)',
      en: 'Attribute Level Distribution (All-Time)',
      ja: '能力値レベル分布（全期間）'
    },
        radar7d: {
      id: 'Aktivitas 7 Hari (STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr})',
      en: '7-Day Activity (STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr})',
      ja: '直近7日間の活動（STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr}）'
    },
        autoDescription: {
            id: 'Evaluasi harian berjalan otomatis sesuai tanggal. HP berkurang jika Habits selesai kurang dari 100% (penalti progresif). Streak tetap bertahan jika minimal {pct}% Daily Quest selesai; Shield hanya melindungi Streak.',
            en: 'Daily evaluations run automatically by date. HP decreases if under 100% of Habits are completed (progressive penalty). Your Streak survives at ≥{pct}% Daily Quest completion; Shields only protect Streak.',
            ja: '日次評価は日付に沿って自動実行されます。習慣達成率が100%未満ならHPが減少します（段階的ペナルティ）。デイリークエストを{pct}%以上達成するとストリークを維持できます。シールドはストリークのみを保護します。'
        },
        autoSub: {
      id: '日付',
      en: 'Quests reset automatically when the date changes. Daily reports are saved in History; journaling is optional.',
      ja: '日付が変わるとクエストは自動的にリセットされます。日次レポートは履歴に保存され、日記の記入は任意です。'
    },
        autoTitle: {id: 'AUTO DAY ACTIVE', en: 'AUTO DAY ACTIVE', ja: '自動日付更新：有効'}
    };
    const lang = statusLocale();
    return (dict[id]?.[lang] || dict[id]?.id || id).replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
}

function updateStatusLocaleNodes() {
    const description = document.getElementById('v6-auto-day-description');
    const pct = typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80;
    if (description) description.textContent = statusText('autoDescription', {pct});
    const sub = document.getElementById('v6-auto-day-subtext');
    if (sub) sub.textContent = statusLocale() === 'id' ? 'Quest direset otomatis saat tanggal berubah. Laporan harian tersimpan di History; jurnal tetap opsional.' : statusText('autoSub');
    const title = document.getElementById('v6-auto-day-title');
    if (title) title.textContent = statusText('autoTitle');
}
