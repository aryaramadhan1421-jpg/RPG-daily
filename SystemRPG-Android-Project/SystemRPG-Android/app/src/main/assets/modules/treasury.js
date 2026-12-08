/* Treasury state, transaction entry, and renderers. v87 and v86 supply calculator and transaction APIs. */

// ==========================================
// 11. TREASURY (KEUANGAN + KALKULATOR + ANALITIK)
// ==========================================
let calcExpr = '';
let treasuryPeriodMode = 'daily'; // 'daily' | 'monthly' | 'yearly'
let selectedTreasuryCategoryFilter = null;

const TREASURY_PIE_COLORS = [
    '#f43f5e', // Rose
    '#22d3ee', // Cyan
    '#fbbf24', // Amber
    '#a855f7', // Purple
    '#34d399', // Emerald
    '#fb923c', // Orange
    '#60a5fa', // Blue
    '#e879f9'  // Fuchsia
];

function toggleTreasuryCategoryFilter(cat) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    selectedTreasuryCategoryFilter = (selectedTreasuryCategoryFilter === cat) ? null : cat;
    renderTreasury();
}

function buildTreasuryPieChartSVG(entries, totalOut) {
    if (!entries.length || totalOut <= 0) return '';
    const size = 128;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 44;
    const strokeWidth = 18;
    const circumference = 2 * Math.PI * radius;

    let cumulativePct = 0;
    const segments = entries.map(([cat, amt], idx) => {
        const pct = amt / totalOut;
        const dashLength = pct * circumference;
        const dashOffset = -cumulativePct * circumference;
        cumulativePct += pct;
        const color = TREASURY_PIE_COLORS[idx % TREASURY_PIE_COLORS.length];
        const isSelected = selectedTreasuryCategoryFilter === cat;
        const isDimmed = selectedTreasuryCategoryFilter && !isSelected;
        const safeCat = cat.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

        return `<circle
            cx="${cx}" cy="${cy}" r="${radius}"
            fill="transparent"
            stroke="${color}"
            stroke-width="${isSelected ? strokeWidth + 4 : strokeWidth}"
            stroke-dasharray="${dashLength} ${circumference}"
            stroke-dashoffset="${dashOffset}"
            transform="rotate(-90 ${cx} ${cy})"
            style="cursor: pointer; transition: all 0.25s ease; opacity: ${isDimmed ? '0.32' : '1'};"
            onclick="toggleTreasuryCategoryFilter('${safeCat}')"
        />`;
    }).join('');

    const activeAmt = selectedTreasuryCategoryFilter
        ? (entries.find(([c]) => c === selectedTreasuryCategoryFilter)?.[1] || 0)
        : totalOut;
    const centerLabel = selectedTreasuryCategoryFilter ? 'TERPILIH' : 'TOTAL KELUAR';

    return `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; background: rgba(2,6,23,0.65); border: 1px solid #1e293b; border-radius: 0.75rem; padding: 0.65rem; margin-bottom: 0.6rem;">
            <div style="position: relative; width: ${size}px; height: ${size}px; flex-shrink: 0;">
                <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
                    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="transparent" stroke="#0f172a" stroke-width="${strokeWidth}" />
                    ${segments}
                </svg>
                <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; text-align: center; padding: 0 14px;">
                    <span class="font-display" style="font-size: 8px; font-weight: 700; color: #94a3b8; letter-spacing: 0.04em;">${centerLabel}</span>
                    <span class="font-display" style="font-size: 10px; font-weight: 800; color: #f8fafc; margin-top: 1px;">${formatRupiah(activeAmt)}</span>
                </div>
            </div>
            <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; max-height: 128px; overflow-y: auto;">
                ${entries.map(([cat, amt], idx) => {
                    const pct = Math.round((amt / totalOut) * 100);
                    const color = TREASURY_PIE_COLORS[idx % TREASURY_PIE_COLORS.length];
                    const isSelected = selectedTreasuryCategoryFilter === cat;
                    const safeCat = cat.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                    return `
                        <button type="button" onclick="toggleTreasuryCategoryFilter('${safeCat}')"
                            style="display: flex; align-items: center; justify-content: space-between; gap: 4px; text-align: left; padding: 3px 6px; border-radius: 0.4rem; background: ${isSelected ? 'rgba(34,211,238,0.16)' : 'transparent'}; border: 1px solid ${isSelected ? 'rgba(34,211,238,0.45)' : 'transparent'}; cursor: pointer;">
                            <span class="truncate" style="display: flex; align-items: center; gap: 5px; font-size: 10px; color: ${isSelected ? '#67e8f9' : '#cbd5e1'}; font-weight: ${isSelected ? '700' : '500'};">
                                <span style="width: 8px; height: 8px; border-radius: 9999px; background: ${color}; flex-shrink: 0;"></span>
                                <span class="truncate">${escapeHtml(tTreasury(cat))}</span>
                            </span>
                            <span class="font-display shrink-0" style="font-size: 10px; font-weight: 700; color: ${color};">${pct}%</span>
                        </button>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

const TREASURY_CATEGORIES = {
    expense: ['🍔 Makan & Jajan', '🚗 Transportasi', '🛒 Belanja & Kebutuhan', '📱 Tagihan & Kuota', '📚 Edukasi & Buku', '🎮 Hiburan', '💊 Kesehatan', '📦 Lainnya'],
    income: ['💼 Gaji / Honor', '🎁 Bonus / Hadiah', '📈 Usaha / Freelance', '💰 Pemasukan Lain']
};

function tTreasury(str) {
    if(window.V87Treasury){const custom=V87Treasury.categoryLabel(str);if(custom!==null)return custom;}
    if (typeof appLanguage === 'undefined' || appLanguage === 'id') return str;
    if (typeof DICTIONARY !== 'undefined' && DICTIONARY[appLanguage] && DICTIONARY[appLanguage][str]) {
        return DICTIONARY[appLanguage][str];
    }
    return str;
}

function ensureTreasuryState() {
    if (!gameState.treasury) {
        gameState.treasury = { transactions: [], dailyBonusCounts: {} };
    }
    if (!Array.isArray(gameState.treasury.transactions)) gameState.treasury.transactions = [];
    if (!gameState.treasury.dailyBonusCounts) gameState.treasury.dailyBonusCounts = {};
    if (!Array.isArray(gameState.treasury.deletedTransactions)) gameState.treasury.deletedTransactions = [];
    return gameState.treasury;
}

const TREASURY_CURRENCIES = ['IDR', 'USD', 'JPY', 'AUD', 'SGD'];
const TREASURY_CURRENCY_WHOLE = ['IDR', 'JPY'];

function treasuryUi(key) {
    const lang = (typeof gameState !== 'undefined' && gameState && gameState.language) ||
        window.__v6ActiveLanguage || 'id';
    const phrases = {
        amount: {id:'Nominal',en:'Amount',ja:'金額'},
        currency: {id:'Mata Uang',en:'Currency',ja:'通貨'},
        filter: {id:'Ringkasan untuk',en:'Showing transactions in',ja:'取引の表示通貨'},
        empty: {id:'Belum ada transaksi untuk mata uang ini.',en:'No transactions in this currency yet.',ja:'この通貨の取引はまだありません。'},
        invalid: {id:'⚠️ Nominal tidak valid. Gunakan titik untuk ribuan dan koma untuk desimal.',en:'⚠️ Invalid amount. Use dots for thousands and commas for decimals.',ja:'⚠️ 金額が正しくありません。桁区切りはピリオド、小数はカンマを使用してください。'},
        auto: {id:'📊 Ringkasan Keuangan Otomatis',en:'📊 Automatic Financial Summary',ja:'📊 自動財務サマリー'},
        autoHint: {id:'Dihitung dari transaksi, tanpa pengisian manual',en:'Calculated from transactions; no manual setup',ja:'取引から自動集計・手動設定不要'},
        thisMonth: {id:'Bulan ini',en:'This month',ja:'今月'},
        cashflow: {id:'Sisa Arus Kas Bulan Ini',en:'This Month’s Net Cash Flow',ja:'今月の収支差額'},
        baseline: {id:'Total Pengeluaran Bulan Lalu',en:'Last Month’s Total Expenses',ja:'先月の支出合計'},
        top: {id:'Kategori belanja terbesar',en:'Largest spending category',ja:'最大の支出カテゴリ'},
        noData: {id:'Belum cukup transaksi untuk membuat ringkasan otomatis.',en:'Not enough transaction data for an automatic summary.',ja:'自動集計に必要な取引データがまだありません。'},
        noCurrentMonth: {id:'Belum ada transaksi bulan ini',en:'No transactions this month',ja:'今月の取引はまだありません'},
        note: {id:'Ini bukan saldo rekening atau batas anggaran. Tidak ada konversi mata uang otomatis.',en:'Not an account balance or spending limit. No automatic currency conversion.',ja:'口座残高や予算上限ではありません。自動為替換算は行いません。'},
        noCategory: {id:'Belum ada',en:'Not available',ja:'データなし'}
    };
    return (phrases[key] && (phrases[key][lang] || phrases[key].id)) || key;
}

function getTreasuryCurrency() {
    const tr = ensureTreasuryState();
    if (!TREASURY_CURRENCIES.includes(tr.selectedCurrency)) tr.selectedCurrency = 'IDR';
    return tr.selectedCurrency;
}

function setTreasuryCurrency(next) {
    if (!TREASURY_CURRENCIES.includes(next)) return;
    const tr = ensureTreasuryState();
    if (tr.selectedCurrency === next) return;
    const previous=tr.selectedCurrency;tr.selectedCurrency=next;
    if(saveState()!==true){tr.selectedCurrency=previous;const picker=document.getElementById('tx-currency');if(picker)picker.value=previous;return;}
    // Never relabel a typed number when switching currency by accident.
    const entry = document.getElementById('tx-amount');
    if (entry) entry.value = '';
    selectedTreasuryCategoryFilter = null;
    renderTreasury();
}

function formatTreasuryAmountTyping(text, currency = getTreasuryCurrency()) {
    const raw=String(text??'').trim();if(!raw)return '';
    // One explicit input convention in all languages: dots group thousands, comma separates decimals.
    // Preserve invalid input rather than silently changing its monetary value.
    if(!/^\d[\d.]*(?:,\d*)?$/.test(raw)|| (raw.includes(',')&&(TREASURY_CURRENCY_WHOLE.includes(currency)||raw.split(',')[1].length>2)))return raw;
    const [whole,frac]=raw.split(',');
    if(whole.includes('.')&&!/^\d{1,3}(?:\.\d{3})*$/.test(whole))return raw;
    const digits=whole.replace(/\./g,'').replace(/^0+(?=\d)/,'');
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(frac!==undefined?','+frac:'');
}

function parseTreasuryAmountInput(text, currency = getTreasuryCurrency()) {
    const raw=String(text??'').trim();
    if(!TREASURY_CURRENCIES.includes(currency)||!/^\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?$/.test(raw)&&!/^\d+(?:,\d{1,2})?$/.test(raw))return NaN;
    if(TREASURY_CURRENCY_WHOLE.includes(currency)&&raw.includes(','))return NaN;
    const value=Number(raw.replace(/\./g,'').replace(',','.'));
    return Number.isFinite(value)&&value>0&&value<=999999999999?value:NaN;
}

function handleTreasuryAmountInput(input, event, currency = getTreasuryCurrency()) {
    if (!input || event?.isComposing) return;
    const raw=String(input.value || '');
    // A pasted malformed grouping stays invalid instead of silently changing its value.
    if(event?.inputType==='insertFromPaste' && raw.includes('.') && !/^\d{1,3}(?:\.\d{3})+(?:,\d*)?$/.test(raw))return;
    if(!/^[\d.]+(?:,\d*)?$/.test(raw)||!/^\d+(?:,\d*)?$/.test(raw.replace(/\./g,'')))return;
    const pos=input.selectionStart??raw.length, count=raw.slice(0,pos).replace(/\./g,'').length;
    const next=formatTreasuryAmountTyping(raw.replace(/\./g,''),currency);
    if(next===raw)return;
    input.value=next;
    let i=0,n=0;while(i<next.length&&n<count){if(next[i]!=='.')n++;i++;}
    try{input.setSelectionRange(i,i);}catch(_){}
}
function bindTreasurySeparatorKeys(input,currency){
    input.addEventListener('beforeinput',e=>{
        if(!['deleteContentBackward','deleteContentForward'].includes(e.inputType)||input.selectionStart!==input.selectionEnd)return;
        const pos=input.selectionStart,v=input.value,back=e.inputType==='deleteContentBackward';
        if((back?v[pos-1]:v[pos])!=='.')return;
        const digit=back?pos-2:pos+1;if(digit<0||digit>=v.length||!/[0-9]/.test(v[digit]))return;
        e.preventDefault();input.value=v.slice(0,digit)+v.slice(digit+1);const p=back?digit:pos;input.setSelectionRange(p,p);
        handleTreasuryAmountInput(input,null,currency());
    });
}

function formatRupiah(num, currency = getTreasuryCurrency()) {
    // Kept under original name so existing charts, calculator and History can use it.
    const lang = (typeof gameState !== 'undefined' && gameState && gameState.language) ||
        window.__v6ActiveLanguage || 'id';
    const locale = lang === 'ja' ? 'ja-JP' : lang === 'en' ? 'en-US' : 'id-ID';
    const decimals = TREASURY_CURRENCY_WHOLE.includes(currency) ? 0 : 2;
    return new Intl.NumberFormat(locale, {
        style:'currency', currency, minimumFractionDigits:0, maximumFractionDigits:decimals
    }).format(Number(num) || 0);
}

function updateTreasuryCategoryOptions() {
    const typeEl = document.getElementById('tx-type');
    const catEl = document.getElementById('tx-category');
    if (!typeEl || !catEl) return;
    const prevVal = catEl.value;
    const list = window.V87Treasury ? V87Treasury.categories(typeEl.value) : (TREASURY_CATEGORIES[typeEl.value] || TREASURY_CATEGORIES.expense);
    catEl.replaceChildren(...list.map(c=>{const o=document.createElement('option');o.value=c;o.textContent=tTreasury(c);return o;}));
    const preferred=window.V87Treasury?.lastCategory(typeEl.value);
    if(prevVal && list.includes(prevVal)) catEl.value=prevVal; else if(list.includes(preferred))catEl.value=preferred;
    catEl.dataset.v871Category=catEl.value;
    if(window.V87Treasury?.manageCategories){for(const [value,label] of [["__v871_add",v6Text("＋ Tambah kategori","＋ Add category","＋ カテゴリ追加")],["__v871_manage",v6Text("⚙ Kelola kategori","⚙ Manage categories","⚙ カテゴリ管理")]]){const o=document.createElement("option");o.value=value;o.textContent=label;catEl.append(o);}}
    window.V87Treasury?.suggest();
    window.R3Navigation?.syncTreasuryEditor();
}

function calcInput(val) { V87Treasury.calcInput(val); }
function calcBackspace() { V87Treasury.calcBackspace(); }
function calcClear() { V87Treasury.calcClear(); }
function evaluateCalcExpression(expr) { try{return Number(V87Treasury.evaluate(expr));}catch(_){return NaN;} }
function updateCalcDisplay() { window.V87Treasury?.calcRender(); }
function calcEquals() { V87Treasury.calcEquals(); }
function applyCalcToNominal() { V87Treasury.applyCalc(); }
function handleAddTreasuryTx(e) { e.preventDefault(); V87Treasury.submit(); }
function deleteTreasuryTx(id) { V86Treasury.openDetail(id); }

function setTreasuryPeriodMode(mode) {
    SoundFX.playClick();
    treasuryPeriodMode = mode;
    ['daily', 'monthly', 'yearly','range','all'].forEach(m => {
        const btn = document.getElementById(`tr-mode-${m}`);
        if (!btn) return;
        if (m === mode) {
            btn.style.cssText = 'padding: 6px; border-radius: 0.5rem; font-size: 11px; font-weight: 700; background: rgba(6,182,212,0.2); color: #67e8f9; border: 1px solid rgba(6,182,212,0.45);';
        } else {
            btn.style.cssText = 'padding: 6px; border-radius: 0.5rem; font-size: 11px; font-weight: 700; background: var(--bg-slate-900); color: var(--text-muted); border: 1px solid var(--bg-slate-800);';
        }
    });

    const lbl = document.getElementById('tr-filter-label');
    const fDate = document.getElementById('tr-filter-date');
    const fMonth = document.getElementById('tr-filter-month');
    const fYear = document.getElementById('tr-filter-year');

    fDate.classList.add('hidden');
    fMonth.classList.add('hidden');
    fYear.classList.add('hidden');

    if (mode === 'daily') {
        lbl.textContent = tTreasury('Filter Tanggal:');
        fDate.classList.remove('hidden');
    } else if (mode === 'monthly') {
        lbl.textContent = tTreasury('Filter Bulan:');
        fMonth.classList.remove('hidden');
    } else if(mode==='yearly') {
        lbl.textContent = tTreasury('Filter Tahun:');
        fYear.classList.remove('hidden');
    } else lbl.textContent=mode==='range'?v6Text('Rentang tanggal','Date range','日付範囲'):v6Text('Seluruh riwayat','All history','全履歴');
    document.getElementById('v87-range')?.classList.toggle('hidden',mode!=='range');
    renderTreasury();
}

function getOffsetGameDateKey(offsetDays = 0) {
    const baseKey = getCurrentGameDateKey();
    const [y, m, d] = baseKey.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, (d || 1) + offsetDays);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
}

function setQuickTxDate(offsetDays) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const txDate = document.getElementById('tx-date');
    if (!txDate) return;
    txDate.value = getOffsetGameDateKey(offsetDays);
    updateQuickTxDateButtons();
}

function updateQuickTxDateButtons() {
    const txDate = document.getElementById('tx-date');
    const wrap = document.getElementById('tx-quick-date-pills');
    if (!txDate || !wrap) return;
    const val = txDate.value;
    const map = {
        '-1': getOffsetGameDateKey(-1),
        '0': getOffsetGameDateKey(0),
        '1': getOffsetGameDateKey(1)
    };
    wrap.querySelectorAll('button[data-offset]').forEach(btn => {
        const off = btn.getAttribute('data-offset');
        const active = val === map[off];
        btn.style.background = active ? 'rgba(6,182,212,0.22)' : 'rgba(15,23,42,0.85)';
        btn.style.color = active ? '#67e8f9' : '#94a3b8';
        btn.style.borderColor = active ? 'rgba(34,211,238,0.55)' : '#1e293b';
    });
}

function initTreasuryDefaults() {
    const todayKey = getCurrentGameDateKey();
    const txDate = document.getElementById('tx-date');
    const fDate = document.getElementById('tr-filter-date');
    const fMonth = document.getElementById('tr-filter-month');
    const fYear = document.getElementById('tr-filter-year');

    if (txDate) {
        if (!txDate.value) txDate.value = todayKey;
        txDate.removeAttribute('min');
        txDate.removeAttribute('max');

        if (!document.getElementById('tx-quick-date-pills') && txDate.parentElement) {
            const pills = document.createElement('div');
            pills.id = 'tx-quick-date-pills';
            pills.style.cssText = 'display: flex; gap: 4px; margin-top: 5px;';
            pills.innerHTML = `
                <button type="button" data-offset="-1" onclick="setQuickTxDate(-1)" style="flex:1; padding: 3px 6px; border-radius: 0.4rem; font-size: 10px; font-weight: 700; border: 1px solid #1e293b; cursor: pointer;">Kemarin</button>
                <button type="button" data-offset="0" onclick="setQuickTxDate(0)" style="flex:1; padding: 3px 6px; border-radius: 0.4rem; font-size: 10px; font-weight: 700; border: 1px solid #1e293b; cursor: pointer;">Hari Ini</button>
                <button type="button" data-offset="1" onclick="setQuickTxDate(1)" style="flex:1; padding: 3px 6px; border-radius: 0.4rem; font-size: 10px; font-weight: 700; border: 1px solid #1e293b; cursor: pointer;">Besok</button>
            `;
            txDate.parentElement.appendChild(pills);
            txDate.addEventListener('change', updateQuickTxDateButtons);
        }
        updateQuickTxDateButtons();
    }

    if (fDate && !fDate.value) fDate.value = todayKey;
    if (fMonth && !fMonth.value) fMonth.value = todayKey.slice(0, 7);
    if (fYear && window.V86Treasury) V86Treasury.years();
    updateTreasuryCategoryOptions();
    const cEl = document.getElementById('tx-currency');
    if (cEl) cEl.value = getTreasuryCurrency();
}

function renderTreasury() {
    const tr = ensureTreasuryState();
    if(window.V86Treasury) V86Treasury.years();
    const currency = getTreasuryCurrency();
    const currencyEl = document.getElementById('tx-currency');
    if (currencyEl && currencyEl.value !== currency) currencyEl.value = currency;
    const currencyLabel = document.getElementById('tx-currency-label');
    const amountLabel = document.getElementById('tx-amount-label');
    if (currencyLabel) currencyLabel.textContent = treasuryUi('currency');
    if (amountLabel) amountLabel.textContent = treasuryUi('amount');
    document.getElementById('ma-treasury-currency').textContent = currency;
    const currencyNote = document.getElementById('tr-currency-note');
    if (currencyNote) currencyNote.textContent = `${treasuryUi('filter')} ${currency} · ${treasuryUi('note')}`;
    const autoTitle = document.getElementById('tr-auto-insights-title');
    const autoHint = document.getElementById('tr-auto-insights-hint');
    if (autoTitle) autoTitle.textContent = treasuryUi('auto');
    if (autoHint) autoHint.textContent = treasuryUi('autoHint');
    const amountInput = document.getElementById('tx-amount');
    if (amountInput) amountInput.placeholder = currency === 'IDR' || currency === 'JPY' ? '1.250.000' : '1.250,50';
    const todayKey = getCurrentGameDateKey();
    const quotaUsed = tr.dailyBonusCounts[todayKey] || 0;
    window.V87Treasury?.refresh();
    const quotaBadge = document.getElementById('treasury-rpg-quota-badge');
    if (quotaBadge) {
        if (typeof appLanguage !== 'undefined' && appLanguage === 'en') {
            quotaBadge.textContent = `RPG Bonus: ${quotaUsed}/3 Today`;
        } else if (typeof appLanguage !== 'undefined' && appLanguage === 'ja') {
            quotaBadge.textContent = `RPGボーナス: 本日 ${quotaUsed}/3`;
        } else {
            quotaBadge.textContent = `Bonus RPG: ${quotaUsed}/3 Hari Ini`;
        }
    }

    const fDate = document.getElementById('tr-filter-date')?.value || todayKey;
    const fMonth = document.getElementById('tr-filter-month')?.value || todayKey.slice(0, 7);
    const fYear = document.getElementById('tr-filter-year')?.value || todayKey.slice(0, 4);

    const filtered = tr.transactions.filter(tx => {
        // Old transactions have no currency: they are IDR, never converted.
        if ((tx.currency || 'IDR') !== currency) return false;
        if (treasuryPeriodMode === 'daily') return tx.dateStr === fDate;
        if (treasuryPeriodMode === 'monthly') return (tx.dateStr || '').startsWith(fMonth);
        if(treasuryPeriodMode==='all')return true;
        if(treasuryPeriodMode==='range')return V87Treasury.inRange(tx.dateStr);
        return (tx.dateStr || '').startsWith(fYear);
    });

    let inMinor=0n,outMinor=0n;
    const catMinor=Object.create(null),catTotals=Object.create(null);

    filtered.forEach(tx => {
        if (tx.type === 'income') {
            inMinor += V87Treasury.minor(tx.amount,currency);
        } else {
            const n=V87Treasury.minor(tx.amount,currency);outMinor+=n;
            catMinor[tx.category]=(catMinor[tx.category]||0n)+n;
        }
    });

    const totalIn=V87Treasury.major(inMinor,currency),totalOut=V87Treasury.major(outMinor,currency);
    for(const [c,n] of Object.entries(catMinor))catTotals[c]=V87Treasury.major(n,currency);
    const net=V87Treasury.major(inMinor-outMinor,currency);
    const elIn = document.getElementById('tr-total-income');
    const elOut = document.getElementById('tr-total-expense');
    const elNet = document.getElementById('tr-net-balance');
    if (elIn) elIn.textContent = V87Treasury.money(inMinor,currency);
    if (elOut) elOut.textContent = V87Treasury.money(outMinor,currency);
    if (elNet) {
        elNet.textContent = V87Treasury.money(inMinor-outMinor,currency);
        elNet.classList.toggle('is-negative', net < 0);
    }

    const sumFlow = totalIn + totalOut;
    const inPct = sumFlow > 0 ? Math.round((totalIn / sumFlow) * 100) : 0;
    const outPct = sumFlow > 0 ? (100 - inPct) : 0;
    const elInPct = document.getElementById('tr-ratio-in-pct');
    const elOutPct = document.getElementById('tr-ratio-out-pct');
    const elInBar = document.getElementById('tr-ratio-in-bar');
    const elOutBar = document.getElementById('tr-ratio-out-bar');
    if (elInPct) elInPct.textContent = `${inPct}%`;
    if (elOutPct) elOutPct.textContent = `${outPct}%`;
    if (elInBar) elInBar.style.width = `${inPct}%`;
    if (elOutBar) elOutBar.style.width = `${outPct}%`;

    if(window.RPGUnified) window.RPGUnified.finance(filtered,currency);
    else if(window.V86Treasury) V86Treasury.renderList(document.getElementById('tr-transaction-list'),filtered,'');
    renderTreasuryAutoInsights(tr.transactions, currency);
}

function renderTreasuryAutoInsights(allTransactions, currency) {
    const el = document.getElementById('tr-auto-insights-body');
    if (!el) return;
    const thisMonth = getCurrentGameDateKey().slice(0, 7);
    const [year, month] = thisMonth.split('-').map(Number);
    const previousMonthDate = new Date(year, month - 2, 1);
    const lastMonth = `${previousMonthDate.getFullYear()}-${String(previousMonthDate.getMonth()+1).padStart(2,'0')}`;
    const txs = allTransactions.filter(tx => (tx.currency || 'IDR') === currency);
    const within = (mo) => txs.filter(tx => String(tx.dateStr || '').startsWith(mo));
    const cur = within(thisMonth), prev = within(lastMonth);
    const sum = (a,type)=>a.filter(t=>t.type===type).reduce((total,t)=>total+V87Treasury.minor(t.amount,currency),0n);
    const income = sum(cur,'income'), spending = sum(cur,'expense');
    const pastSpending = sum(prev,'expense');
    const day=Number(getCurrentGameDateKey().slice(8,10));
    const comparable=sum(prev.filter(x=>Number(String(x.dateStr).slice(8,10))<=day),'expense');
    const currentToDate=sum(cur.filter(x=>Number(String(x.dateStr).slice(8,10))<=day),'expense');
    const cats=Object.create(null);
    for(const tx of cur.filter(t=>t.type==='expense'))cats[tx.category]=(cats[tx.category]||0n)+V87Treasury.minor(tx.amount,currency);
    const winner=Object.entries(cats).sort((a,b)=>a[1]===b[1]?0:a[1]>b[1]?-1:1)[0];
    if (!cur.length && !prev.length) {
        el.textContent = treasuryUi('noData');
        return;
    }
    const row = (label,value) => `<div class="treasury-auto-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
    const sameMonth=treasuryPeriodMode==='monthly'&&(document.getElementById('tr-filter-month')?.value||thisMonth)===thisMonth;
    el.innerHTML = `<div class="treasury-auto-rows">` +
        row(treasuryUi('thisMonth'),thisMonth) +
        (sameMonth?'':row(treasuryUi('cashflow'),cur.length ? V87Treasury.money(income-spending,currency) : treasuryUi('noCurrentMonth'))) +
        row(treasuryUi('baseline'),prev.length ? V87Treasury.money(pastSpending,currency) : treasuryUi('noCategory')) +
        row(v6Text('Jumlah transaksi bulan ini','Transactions this month','今月の取引件数'),String(cur.length)) +
        (cur.length&&comparable>0n?row(v6Text('Pengeluaran vs periode sama bulan lalu','Expenses vs same period last month','先月同期間との支出比較'),`${Number((currentToDate-comparable)*1000n/comparable)/10}%`):'') +
        (sameMonth?'':row(treasuryUi('top'),winner ? `${tTreasury(winner[0])} (${V87Treasury.money(winner[1],currency)})` : treasuryUi('noCategory'))) +
        `</div><p class="treasury-auto-note">${escapeHtml(treasuryUi('note'))}</p>`;
}
