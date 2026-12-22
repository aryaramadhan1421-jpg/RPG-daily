function renderArmory() {
    const slotsEl = document.getElementById('armory-active-slots');
    const listEl = document.getElementById('armory-relic-list');
    const ownedEl = document.getElementById('armory-owned-list');
    const countEl = document.getElementById('armory-equipped-count');
    const summaryEl = document.getElementById('armory-passive-summary');
    if (!slotsEl || !listEl || !ownedEl) return;
    syncArmoryExpirations();
    const { owned, equipped, expiresAt } = gameState.armory;
    const slots = ['Tome/Tool', 'Accessory', 'Relic'];
    const T = v6Text;
    const life = item => item.permanent ? T('Permanen','Permanent','永久')
        : T('Sisa ','Left ','残り ') + formatRemainingRelicTime(expiresAt[item.id]);
    const current = slot => ARMORY_RELICS_CATALOG.find(item => item.id === equipped[slot] && owned.includes(item.id));
    countEl.textContent = slots.filter(current).length + ' / 3';
    slotsEl.innerHTML = slots.map((slot, index) => {
        const item = current(slot);
        return `<div class="ma-store-row"><svg class="icon" width="20" height="20" aria-hidden="true"><use href="#r3-icon-${['book','shield','star'][index]}"/></svg>
            <div><strong>${escapeHtml(equipmentSlot(slot))}</strong><p>${item ? escapeHtml(item.name) : T('Kosong','Empty','空き')}</p></div>
            ${item ? `<button type="button" class="r3-button" onclick="toggleEquipRelic('${item.id}')">${T('Lepas','Unequip','外す')}</button>` : `<small>${T('Slot','Slot','枠')} ${index+1}</small>`}
        </div>`;
    }).join('');
    const buffs = getRelicPassiveBonuses();
    const parts = [];
    if (buffs.xpBonus) parts.push(`+${Math.round(buffs.xpBonus*100)}% EXP`);
    if (buffs.goldBonus) parts.push(`+${Math.round(buffs.goldBonus*100)}% Gold`);
    if (buffs.bonusMaxHp) parts.push(`+${buffs.bonusMaxHp} Max HP`);
    if (buffs.damageReduction) parts.push(T('Penalti HP','HP penalty','HPペナルティ')+` −${Math.round(buffs.damageReduction*100)} pp`);
    if (buffs.shopDiscount) parts.push(T('Diskon','Discount','割引')+` +${Math.round(buffs.shopDiscount*100)} pp`);
    for (const [stat, value] of Object.entries(buffs.statMult)) if (value) parts.push(`+${Math.round(value*100)}% ${stat} XP`);
    summaryEl.textContent = parts.length ? parts.join(' · ') : T('Belum ada equipment aktif','No active equipment','装備なし');
    const row = (item, action) => equipmentRow(item, life(item), action);
    renderEquipmentShop();
    ownedEl.innerHTML = ARMORY_RELICS_CATALOG.filter(item => owned.includes(item.id)).map(item => {
        const active = equipped[item.slot] === item.id;
        return row(item, `<button type="button" class="r3-button" onclick="toggleEquipRelic('${item.id}')">
            ${active ? T('Lepas','Unequip','外す') : T('Pasang','Equip','装備')}</button>`);
    }).join('') || `<p class="ma-empty">${T('Belum ada equipment','No owned equipment','装備を持っていません')}</p>`;
}

function equipmentCommit(mutator){
    const before=JSON.stringify(gameState),hp=gameState.player.hp;
    try{mutator();syncPlayerMaxHp();gameState.player.hp=Math.min(hp,gameState.player.maxHp);if(saveState()!==true)throw Error('Equipment save failed');}
    catch(e){gameState=JSON.parse(before);console.warn(e);spawnFloatingReward(v6Text('Gagal menyimpan equipment','Equipment save failed','装備の保存に失敗'));return false;}
    renderAll();return true;
}

function buyArmoryRelic(relicId) {
    syncArmoryExpirations();const r=ARMORY_RELICS_CATALOG.find(x=>x.id===relicId&&x.permanent);
    if(!r||gameState.armory.owned.includes(r.id))return false;
    const cost=getDiscountedShopCost(r.cost);if(!window.RPGStability.requireBalance(gameState.player.gold,cost))return false;
    if(!equipmentCommit(()=>{gameState.player.gold-=cost;gameState.armory.owned.push(r.id);if(!gameState.armory.equipped[r.slot])gameState.armory.equipped[r.slot]=r.id;recordRedeemHistory(r.name,cost,'equipment',equipmentText(r));}))return false;
    SoundFX.playClick();spawnFloatingReward(v6Text('Dimiliki permanen: ','Permanently owned: ','永久所持：')+r.name);return true;
}

function toggleEquipRelic(relicId){
    syncArmoryExpirations();const r=ARMORY_RELICS_CATALOG.find(x=>x.id===relicId);
    if(!r||!gameState.armory.owned.includes(r.id))return false;
    const removing=gameState.armory.equipped[r.slot]===r.id;
    if(!equipmentCommit(()=>{gameState.armory.equipped[r.slot]=removing?null:r.id;}))return false;
    SoundFX.playClick();spawnFloatingReward((removing?v6Text('Dilepas: ','Unequipped: ','外した装備：'):v6Text('Dipasang: ','Equipped: ','装備：'))+r.name);return true;
}

function toggleShopForm() {
    SoundFX.playClick();
    const form = document.getElementById('shop-form');
    if (form) {
        form.classList.toggle('hidden');
        if (!form.classList.contains('hidden')) {
            const titleInput = document.getElementById('s-title');
            if (titleInput) titleInput.focus();
        }
    }
}

function handleShopSearch(val) {
    shopSearchQuery = shopSearchText(val);
    const clearBtn = document.getElementById('btn-clear-shop-search');
    if (clearBtn) {
        if (shopSearchQuery) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }
    renderShop();
    renderEquipmentShop();
}

function clearShopSearch(restoreFocus = false) {
    const input = document.getElementById('shop-search-input');
    if (input) {
        input.value = '';
        if (restoreFocus) input.focus();
    }
    handleShopSearch('');
}

function v97Duration(n){n=Math.max(0,Math.round(Number(n)||0));const h=Math.floor(n/60),m=n%60;return (h?`${h}${v6Text('j','h','時間')}`:'')+(h&&m&&v6UiLang()!=='ja'?' ':'')+(m||!h?`${m}${v6Text('m','m','分')}`:'');}

function v97RefreshFreezeClock(){
    if(document.hidden)return;
    const shop=document.getElementById('tab-shop');if(!shop||shop.classList.contains('hidden'))return;
    const el=shop.querySelector('[data-freeze-week]');if(!el)return;
    if(el.dataset.freezeWeek!==v97FreezeWeek(formatDateKey(new Date()))){renderShop();return;}
    const text=v97FreezeRestock();if(el.textContent!==text)el.textContent=text;
}

function isFixedSurvivalItem(id){return Object.prototype.hasOwnProperty.call(V7_FIXED_SURVIVAL_ITEMS,id);}

function enforceFixedSurvivalItems(){
    if(!gameState||!Array.isArray(gameState.shop))return false;
    let changed=false;
    for(const [id,def] of Object.entries(V7_FIXED_SURVIVAL_ITEMS)){
        let item=gameState.shop.find(s=>s&&s.id===id);
        if(!item){gameState.shop.unshift({id,...def});changed=true;continue;}
        for(const [k,v] of Object.entries(def))if(item[k]!==v){item[k]=v;changed=true;}
    }
    return changed;
}

function openEditShopModal(id) {
    const item = gameState.shop.find(s => s.id === id);
    if (!item || isFixedSurvivalItem(id)) return; // Locked: no editing core consumables.
    SoundFX.playClick();
    document.getElementById('edit-s-id').value = item.id;
    document.getElementById('edit-s-title').value = item.title;
    document.getElementById('edit-s-cost').value = item.cost;
    document.getElementById('edit-s-type').value = item.type;
    document.getElementById('edit-s-desc').value = item.desc || '';
    openModal('modal-edit-shop');
}

function saveEditedShopItem(e) {
    e.preventDefault();
    const id = document.getElementById('edit-s-id').value;
    const item = gameState.shop.find(s => s.id === id);
    if (!item || isFixedSurvivalItem(id)) return; // Block even direct form submission.

    item.title = document.getElementById('edit-s-title').value.trim() || item.title;
    item.cost = Math.max(10, parseInt(document.getElementById('edit-s-cost').value, 10) || item.cost);
    item.type = document.getElementById('edit-s-type').value;
    item.desc = document.getElementById('edit-s-desc').value.trim();

    SoundFX.playQuestComplete();
    closeModal('modal-edit-shop');
    saveState();
    renderAll();
    spawnFloatingReward('✏️ Item Shop Diperbarui!');
}

function v6ShopDescription(item){
 const l=v6UiLang(),t=V6_SHOP_TRANSLATIONS[item.id];
 if(!t||l==='id')return item.desc||v6Text('Hadiah kustom','Custom reward','カスタム報酬');
 // Only translate original default items, not user-edited descriptions.
 const defaults={s_v871_greater:'Memulihkan 50% Max HP secara instan.',s_v871_superior:'Memulihkan 75% Max HP secara instan.',s1:'Memulihkan 25% Max HP secara instan.',s_elixir:'Memulihkan HP hingga penuh (100% Max HP) dalam kondisi darurat.',s3:'Otomatis menahan Streak saat terlewat (Maksimal stok 2 di inventori).',s_snack:'Reward ringan untuk mengapresiasi konsistensi harian.',s2:'Reward dunia nyata untuk menyegarkan pikiran.',s4:'Reward untuk menikmati waktu bermain game tanpa rasa bersalah.'};
 if(item.desc!==defaults[item.id])return item.desc||'';
 return t[l]||item.desc;
}

function r345CurrencyIcon(type) {
    if (type === 'crystal') {
        return '<svg aria-hidden="true" class="icon r345-currency-icon" viewBox="0 0 32 32"><path d="M16 2 27 11 23 25 16 30 9 25 5 11Z" fill="#bfaeff" stroke="#6e50c7"></path><path d="m16 2-4 11 4 17 5-17z" fill="#6e50c7"></path><path d="m5 11 7 2h9l6-2" fill="none" stroke="#f2eaff"></path></svg>';
    }
    return '<svg aria-hidden="true" class="icon r345-currency-icon" viewBox="0 0 32 32"><circle cx="16" cy="16" fill="#f6d57d" r="12" stroke="#a96c24" stroke-width="2"></circle><circle cx="16" cy="16" fill="none" r="8.5" stroke="#a96c24"></circle><path d="M18.5 11h-4a2.6 2.6 0 0 0 0 5.2h3a2.6 2.6 0 0 1 0 5.2h-4M16 9v14" fill="none" stroke="#a96c24" stroke-width="1.8"></path></svg>';
}

function renderShop() {
    if (enforceFixedSurvivalItems()) saveState();
    const searching = !!shopSearchQuery;
    const allSurvival = document.getElementById('ma-survival-items');
    const personal = document.getElementById('ma-personal-items');
    const potions = document.getElementById('ma-shop-potions');
    const folds = { survival: allSurvival.closest('details'), personal: personal.closest('details'), equipment: document.getElementById('ma-equipment-catalog') };
    for (const [category, fold] of Object.entries(folds)) {
        if (!shopBaseWasSearching) shopBaseFoldState[category] = fold.open;
        fold.open = searching || shopBaseFoldState[category];
    }
    const survivalLists = {
        shield: document.getElementById('ma-survival-shields'),
        potion: document.getElementById('ma-survival-potions'),
        elixir: document.getElementById('ma-survival-elixirs')
    };
    for (const list of [...Object.values(survivalLists), personal]) {
        list.replaceChildren();
    }
    shopBaseWasSearching = searching;

    // Update status & label harga tombol Gacha (150 Gold)
    const gachaBtn = document.getElementById('btn-open-gacha');
    if (gachaBtn) {
        const canGacha = window.RPGStability.affordable(gameState.player.gold,150);
        gachaBtn.toggleAttribute('data-shop-insufficient',!canGacha);
        if(canGacha)gachaBtn.removeAttribute('aria-disabled');
        else gachaBtn.setAttribute('aria-disabled','true');
        if (gachaBtn.innerHTML.includes('100')) {
            gachaBtn.innerHTML = gachaBtn.innerHTML.replace(/100/g, '150');
        }
    }
    const filteredShop = gameState.shop.filter(item => {
        const category = isFixedSurvivalItem(item.id)
            ? v6Text('perbekalan survival','survival supplies','サバイバル用品')
            : v6Text('hadiah pribadi','personal reward','個人報酬');
        const keywords = ['potion','elixir'].includes(item.type)
            ? v6Text('ramuan pemulihan HP','HP recovery potion','HP回復ポーション') : '';
        return shopSearchMatches(item.title,item.desc,v6ShopDescription(item),category,keywords);
    });

    const MAX_STREAK_SHIELDS = 2;
    filteredShop.forEach(item => {
        const survival = Object.prototype.hasOwnProperty.call(survivalLists, item.type);
        const categoryList = survival ? survivalLists[item.type] : personal;
        const finalCost = getDiscountedShopCost(item.cost);
        const hasDiscount = finalCost < item.cost;
        const isShield = item.type === 'shield';
        const currentShields = gameState.player.shields || 0;
        const isShieldMaxed = isShield && currentShields >= MAX_STREAK_SHIELDS;
        const isShieldWeekly = isShield && v97FreezeBought();
        const canAfford = !isShieldMaxed && !isShieldWeekly && (window.RPGStability.affordable(gameState.player.gold,finalCost));

        const blocked = isShieldWeekly || isShieldMaxed;
        const title = isShield ? 'Streak Freeze' : item.title.replace(/\s*\(\+\d+% Max HP\)$/, '');
        const desc = isShield
            ? v6Text(`Stok ${currentShields}/${MAX_STREAK_SHIELDS} · 2/minggu`, `Stock ${currentShields}/${MAX_STREAK_SHIELDS} · 2 per week`, `所持 ${currentShields}/${MAX_STREAK_SHIELDS} · 週2個`)
            : v6ShopDescription(item);
        const goldIcon = r345CurrencyIcon('gold');
        const price = isShieldWeekly ? v6Text('Kuota habis','Quota reached','上限')
            : isShieldMaxed ? v6Text('Stok penuh','Stock full','所持上限')
            : `${finalCost.toLocaleString(statusLocale())} G`;
        const detail = hasDiscount && !blocked ? ` <s>${item.cost} G</s>` : '';
        const badge = survival ? 'shield' : 'star';
        const editable = !isFixedSurvivalItem(item.id);
        const actions = editable ? `<details class="ma-store-actions">
            <summary aria-label="${v6Text('Aksi item','Item actions','アイテム操作')}">⋯</summary>
            <div class="r345-reward-menu"><button type="button" onclick="openEditShopModal('${item.id}')">${v6Text('Edit item','Edit item','編集')}</button>
            ${['s2','s4'].includes(item.id) ? '' : `<button type="button" onclick="deleteShopItem('${item.id}')">${v6Text('Hapus item','Delete item','削除')}</button>`}</div>
        </details>` : '';
        const card = document.createElement('article');
        card.className = `ma-store-row${isShield ? ' ec-freeze-card' : ''}`;
        card.dataset.r334Item = item.id;
        if (survival) card.classList.add('r334-supply');
        if(editable && !survival) card.classList.add('r345-personal-reward');
        card.innerHTML = `
            ${item.type==='potion'||item.type==='elixir' ? `<img class="r334-potion-art" alt="" src="images/shop/potion-${item.id==='s1'?'25':item.id==='s_v871_greater'?'50':item.id==='s_v871_superior'?'75':'100'}.svg">` : isShield ? `<img class="r334-potion-art r336-freeze-art" alt="" src="images/shop/streak-freeze.svg">` : `<svg class="icon" width="20" height="20" aria-hidden="true"><use href="#r3-icon-${badge}"/></svg>`}
            <div><h4>${escapeHtml(title)}</h4><p>${escapeHtml(desc)}</p>
            ${isShield ? `<p data-freeze-week="${v97FreezeWeek()}">${v97FreezeRestock()}</p>` : ''}</div>
            <button type="button" class="r3-button ec-buy-original" ${blocked ? 'disabled' : ''}
                ${window.RPGStability.purchaseAttrs(gameState.player.gold,finalCost)}
                onclick="buyShopItem('${item.id}')">${price}${detail}</button>
            ${actions}
        `;
        categoryList.appendChild(card);
    });
    potions.hidden = !survivalLists.potion.childElementCount;
    const emptyMessage = searching
        ? v6Text('Item tidak ditemukan','No matching items','一致するアイテムがありません')
        : v6Text('Belum ada item','No items yet','アイテムはまだありません');
    const survivalEmpty = document.getElementById('ma-survival-empty');
    survivalEmpty.hidden = Object.values(survivalLists).some(list => list.childElementCount);
    survivalEmpty.textContent = emptyMessage;
    if (!personal.childElementCount) {
        const empty = document.createElement('p');
        empty.className = 'ma-empty';
        empty.textContent = emptyMessage;
        personal.appendChild(empty);
    }
    v97RefreshFreezeClock();
    renderRedeemHistory();
    if(window.V7Raid?.renderShopExchange)window.V7Raid.renderShopExchange();
}

function handleAddShopItem(e) {
    e.preventDefault();
    const title = document.getElementById('s-title').value.trim();
    const cost = parseInt(document.getElementById('s-cost').value, 10);
    const type = 'reward'; // Custom items cannot create cheap copies of fixed consumables.

    if (!title || isNaN(cost) || cost <= 0) return;

    const descMap = {
        reward: 'Reward Dunia Nyata Kustom',
        potion: 'Memulihkan 25% Max HP secara instan.',
        elixir: 'Memulihkan HP hingga penuh (100% Max HP) secara instan.',
        shield: 'Pelindung Streak otomatis saat terlewat.'
    };

    gameState.shop.push({
        id: 's_' + Date.now(),
        title,
        cost,
        type,
        healPct: type === 'elixir' ? 1.0 : (type === 'potion' ? 0.25 : 0),
        desc: descMap[type] || 'Reward Kustom'
    });

    SoundFX.playCoin();
    document.getElementById('shop-form').reset();
    document.getElementById('shop-form').classList.add('hidden');
    saveState();
    renderShop();
    spawnFloatingReward('🛍️ Item Ditambahkan ke Shop!');
}

function recordRedeemHistory(title, cost, type, effectNote) {
    if (!Array.isArray(gameState.redeemHistory)) {
        gameState.redeemHistory = [];
    }
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    gameState.redeemHistory.unshift({
        id: 'rdm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        title,
        cost,
        type,
        effectNote,
        dateStr: getCurrentGameDateKey(),
        timeStr
    });
    if (gameState.redeemHistory.length > 80) {
        gameState.redeemHistory = gameState.redeemHistory.slice(0, 80);
    }
}

function renderRedeemHistory() {
    const listEl = document.getElementById('redeem-history-list');
    const badgeEl = document.getElementById('redeem-count-badge');
    const headerCountEl = document.getElementById('header-redeem-count');
    const clearBtn = document.getElementById('btn-clear-redeem');
    if (!listEl) return;

    const records = Array.isArray(gameState.redeemHistory) ? gameState.redeemHistory : [];
    if (badgeEl) badgeEl.textContent = `${records.length}x Klaim`;
    if (headerCountEl) headerCountEl.textContent = records.length;
    if (clearBtn) {
        if (records.length > 0) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }

    if (records.length === 0) {
        listEl.innerHTML = `<p style="font-size: 0.75rem; color: #64748b; text-align: center; padding: 0.75rem 0;">Belum ada reward yang di-redeem.</p>`;
        return;
    }

    const typeIcons = {
        potion: '<img class="r370-history-icon" alt="" src="images/shop/potion-25.svg">',
        elixir: '<img class="r370-history-icon" alt="" src="images/shop/potion-100.svg">',
        shield: '<img class="r370-history-icon" alt="" src="images/shop/streak-freeze.svg">',
        reward: '<img class="r370-history-icon" alt="" src="images/shop/mystery-chest.svg">',
        gacha: '<img class="r370-history-icon" alt="" src="images/shop/mystery-chest.svg">',
        relic: '<svg class="icon r370-history-icon" width="16" height="16" aria-hidden="true"><use href="#r3-icon-sword"/></svg>',
        equipment: '<svg class="icon r370-history-icon" width="16" height="16" aria-hidden="true"><use href="#r3-icon-sword"/></svg>',
        cosmetic: '<svg class="icon r370-history-icon" width="16" height="16" aria-hidden="true"><use href="#r3-icon-sparkles"/></svg>'
    };

    listEl.innerHTML = records.map(r => `
        <div style="background: rgba(15,23,42,0.75); border: 1px solid rgba(30,41,59,0.9); border-radius: 0.75rem; padding: 0.5rem 0.75rem;" class="flex items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
                <p class="truncate r370-history-title" style="font-size: 0.75rem; font-weight: 600; color: #f1f5f9;">
                    ${typeIcons[r.type] || typeIcons.reward} ${escapeHtml(r.title)}
                </p>
                <div class="flex items-center gap-2" style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">
                    <span style="color: #67e8f9; font-weight: 600;">${escapeHtml(r.effectNote || 'Terklaim')}</span>
                    <span>•</span>
                    <span>${r.dateStr}${r.timeStr ? ' ' + r.timeStr : ''}</span>
                </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <span class="font-display" style="font-size: 11px; font-weight: 700; color: var(--amber-400);">-${r345CurrencyIcon('gold')} ${r.cost}</span>
                <button onclick="deleteRedeemRecord('${r.id}')" style="color: #64748b; padding: 3px;" title="Hapus Catatan Ini">
                    <svg class="icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            </div>
        </div>
    `).join('');
}

function deleteRedeemRecord(id) {
    if (!Array.isArray(gameState.redeemHistory)) return;
    SoundFX.playClick();
    gameState.redeemHistory = gameState.redeemHistory.filter(r => r.id !== id);
    saveState();
    renderRedeemHistory();
    spawnFloatingReward('Catatan redeem dihapus');
}

function clearRedeemHistory() {
    SoundFX.playClick();
    gameState.redeemHistory = [];
    saveState();
    renderRedeemHistory();
    spawnFloatingReward('Riwayat redeem dibersihkan');
}

function scrollToRedeemHistory() {
    SoundFX.playClick();
    const card = document.getElementById('redeem-history-card');
    if (card) {
        window.R3Navigation?.openShopPage('purchase');
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function buyShopItem(id) {
    enforceFixedSurvivalItems();
    const item = gameState.shop.find(s => s.id === id);
    if (!item || !window.RPGStability.shopTap(id)) return;

    const MAX_STREAK_SHIELDS = 2;
    if(item.type==='shield'&&v97FreezeBought()){SoundFX.playDamage();spawnFloatingReward(v6Text('Kuota Freeze minggu ini habis.','Weekly Freeze quota reached.','今週の購入上限です。'));return;}
    const finalCost = getDiscountedShopCost(item.cost);
    if (!window.RPGStability.requireBalance(gameState.player.gold,finalCost)) return;

    if (item.type === 'shield' && (gameState.player.shields || 0) >= MAX_STREAK_SHIELDS) {
        SoundFX.playDamage();
        spawnFloatingReward(v6Text('Stok Streak Shield penuh.', 'Streak Shield stock is full.', '連続記録シールドが上限です。'));
        return;
    }

    syncPlayerMaxHp();
    if ((item.type === 'potion' || item.type === 'elixir') && gameState.player.hp >= gameState.player.maxHp) {
        SoundFX.playDamage();
        spawnFloatingReward(v6Text('HP sudah penuh.', 'HP is already full.', 'HPは満タンです。'));
        return;
    }

    const snapshot=JSON.stringify(gameState);
    gameState.player.gold -= finalCost;
    let feedback;

    let effectNote = 'Reward Dunia Nyata';
    if (item.type === 'potion' || item.type === 'elixir') {
        const pct = item.healPct || (item.type === 'elixir' ? 1.0 : 0.25);
        const rawHeal = Math.max(1, Math.round(gameState.player.maxHp * pct));
        const oldHp = gameState.player.hp;
        gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + rawHeal);
        const actualHealed = gameState.player.hp - oldHp;
        effectNote = `Pulih +${actualHealed} HP (${Math.round(pct * 100)}% Max HP)`;
        feedback=v6Text(`🧪 +${actualHealed} HP Dipulihkan!`,`🧪 +${actualHealed} HP restored!`,`🧪 HP +${actualHealed} 回復！`)+` (${gameState.player.hp}/${gameState.player.maxHp})`;
    } else if (item.type === 'shield') {
        gameState.player.shields = Math.min(MAX_STREAK_SHIELDS, (gameState.player.shields || 0) + 1);
        v97FreezeLog('purchases',v97FreezeWeek(formatDateKey(new Date())));
        effectNote = `Streak Shield (${gameState.player.shields}/${MAX_STREAK_SHIELDS})`;
        feedback=`🛡️ +1 Streak Freeze! (${gameState.player.shields}/${MAX_STREAK_SHIELDS})`;
    } else {
        effectNote = 'Reward Dunia Nyata';
        feedback=v6Text('🎁 Reward Diklaim: ','🎁 Reward claimed: ','🎁 報酬獲得：')+item.title;
    }

    recordRedeemHistory(item.title, finalCost, item.type, effectNote);

    if(saveState()!==true){gameState=JSON.parse(snapshot);spawnFloatingReward(v6Text('Gagal menyimpan pembelian.','Purchase save failed.','購入を保存できませんでした。'));return;}
    SoundFX.playCoin();spawnFloatingReward(feedback);renderAll();
}

function deleteShopItem(id) {
    if(isFixedSurvivalItem(id))return;
    SoundFX.playClick();
    gameState.shop = gameState.shop.filter(s => s.id !== id);
    saveState();
    renderShop();
}

function openMysteryGacha() {
    const GACHA_COST=150;
    if(mysteryChestBusy||V8Core.batch)return false;
    if(!window.RPGStability.requireBalance(gameState.player.gold,GACHA_COST))return false;
    const card=document.getElementById('gacha-modal-card'),badge=document.getElementById('gacha-rarity-badge'),icon=document.getElementById('gacha-chest-icon'),titleEl=document.getElementById('gacha-reward-title'),descEl=document.getElementById('gacha-reward-desc'),closeBtn=document.getElementById('btn-close-gacha'),modal=document.getElementById('modal-gacha');
    if(![card,badge,icon,titleEl,descEl,closeBtn,modal].every(Boolean))return false;
    if(!modal.classList.contains('hidden'))return false;
    mysteryChestBusy=true;
    const before=JSON.stringify(gameState);let committed=false,result,rewardSound;
    V8Core.batch=true;
    try{
        gameState.player.gold-=GACHA_COST;
        const roll = Math.random() * 100;
        syncPlayerMaxHp();
        const statsPool = ['STR', 'INT', 'WIS', 'CHR'];
        const randStat = statsPool[Math.floor(Math.random() * statsPool.length)];
        const subRoll = Math.random();

        let rarity = 'COMMON';
        let rarityStyle = 'background: rgba(100,116,139,0.25); color: #cbd5e1; border: 1px solid #64748b;';
        let borderCol = '#94a3b8';
        let glowShadow = '0 0 18px rgba(148,163,184,0.28)';
        let emoji = '📦';
        let rewardTitle = '';
        let rewardDesc = '';
        let logEffect = '';

        if (roll < 5) {
            // 5% LEGENDARY JACKPOT (2 Variasi Drop)
            rarity = '★ LEGENDARY JACKPOT (5%) ★';
            rarityStyle = 'background: rgba(245,158,11,0.25); color: #fcd34d; border: 1px solid #fbbf24;';
            borderCol = '#fbbf24';
            glowShadow = '0 0 28px rgba(251,191,36,0.55)';
            if (subRoll < 0.5) {
                emoji = '👑';
                gameState.player.gold += 500; V8Core.recordGold(gameState,500);
                gameState.player.hp = gameState.player.maxHp;
                addRewards(250, 0, randStat, 60, true);
                rewardTitle = '+500 GOLD + FULL HP + 250 XP!';
                rewardDesc = `Jackpot Tertinggi! HP pulih penuh (${gameState.player.maxHp}/${gameState.player.maxHp}) & +60 ${randStat} XP.`;
                logEffect = `Legendary: +500G, Full HP, +250XP, +60 ${randStat}`;
            } else {
                emoji = '🐉';
                const gotShield = (gameState.player.shields || 0) < 2;
                if (gotShield) gameState.player.shields = (gameState.player.shields || 0) + 1;
                else {gameState.player.gold += 350; V8Core.recordGold(gameState,350);}
                addRewards(300, 0, randStat, 80, true);
                rewardTitle = gotShield ? '+1 SHIELD + 300 XP + 80 STAT XP!' : '+350 GOLD + 300 XP + 80 STAT XP!';
                rewardDesc = gotShield
                    ? `Berkah Monarch! +1 Streak Shield (${gameState.player.shields}/2), +300 XP & +80 ${randStat} XP.`
                    : `Berkah Monarch! Stok Shield penuh, dikonversi jadi +350 Gold, +300 XP & +80 ${randStat} XP.`;
                logEffect = `Legendary: ${gotShield ? '+1 Shield' : '+350G'}, +300XP, +80 ${randStat}`;
            }
            rewardSound=()=>SoundFX.playLevelUp();
        } else if (roll < 20) {
            // 15% EPIC (3 Variasi Drop)
            rarity = '✦ EPIC REWARD (15%) ✦';
            rarityStyle = 'background: rgba(168,85,247,0.25); color: #e9d5ff; border: 1px solid #c084fc;';
            borderCol = '#c084fc';
            glowShadow = '0 0 24px rgba(192,132,252,0.45)';
            if (subRoll < 0.34) {
                emoji = '🛡️';
                if ((gameState.player.shields || 0) < 2) {
                    gameState.player.shields = (gameState.player.shields || 0) + 1;
                    addRewards(120, 0, 'WIS', 40, true);
                    rewardTitle = '+1 STREAK SHIELD & +120 XP!';
                    rewardDesc = `Pelindung Streak ditambahkan (Stok: ${gameState.player.shields}/2) +40 WIS XP.`;
                    logEffect = 'Epic: +1 Streak Shield, +120 XP, +40 WIS';
                } else {
                    gameState.player.gold += 280; V8Core.recordGold(gameState,280);
                    addRewards(120, 0, 'WIS', 40, true);
                    rewardTitle = '+280 GOLD & +120 XP!';
                    rewardDesc = 'Stok Shield penuh (2/2), dikonversi menjadi +280 Gold & +120 XP!';
                    logEffect = 'Epic: +280 Gold & +120 XP';
                }
            } else if (subRoll < 0.67) {
                emoji = '🔮';
                ['STR', 'INT', 'WIS', 'CHR'].forEach(st => addRewards(0, 0, st, 35, true));
                addRewards(150, 0, null, 0, true);
                rewardTitle = 'ALL STATS BLESSING (+35 XP SEMUA)!';
                rewardDesc = 'Keempat atribut (STR, INT, WIS, CHR) masing-masing mendapat +35 Stat XP & +150 Hunter XP!';
                logEffect = 'Epic: +35 All Stats XP & +150 XP';
            } else {
                emoji = '💰';
                gameState.player.gold += 300; V8Core.recordGold(gameState,300);
                addRewards(90, 0, 'CHR', 35, true);
                rewardTitle = '+300 GOLD & +90 XP!';
                rewardDesc = 'Harta karun tersembunyi! Profit bersih +150 Gold & +35 CHR XP.';
                logEffect = 'Epic: +300 Gold, +90 XP, +35 CHR';
            }
            rewardSound=()=>SoundFX.playCritical();
        } else if (roll < 50) {
            // 30% RARE (3 Variasi Drop)
            rarity = '◆ RARE REWARD (30%) ◆';
            rarityStyle = 'background: rgba(6,182,212,0.22); color: #67e8f9; border: 1px solid #22d3ee;';
            borderCol = '#22d3ee';
            glowShadow = '0 0 20px rgba(34,211,238,0.4)';
            if (subRoll < 0.34) {
                emoji = '📘';
                addRewards(180, 0, randStat, 50, true);
                rewardTitle = `+180 XP & +50 ${randStat} XP!`;
                rewardDesc = `Grimoire Langka! Lonjakan pengalaman besar untuk Level Hunter dan atribut ${randStat}.`;
                logEffect = `Rare: +180 XP & +50 ${randStat} XP`;
            } else if (subRoll < 0.67) {
                emoji = '💎';
                gameState.player.gold += 210; V8Core.recordGold(gameState,210);
                addRewards(60, 0, randStat, 30, true);
                rewardTitle = '+210 GOLD & +60 XP!';
                rewardDesc = `Profit bersih +60 Gold beserta tambahan +30 ${randStat} XP!`;
                logEffect = `Rare: +210 Gold & +60 XP`;
            } else {
                emoji = '💖';
                const healAmt = Math.max(15, Math.round(gameState.player.maxHp * 0.50));
                const oldHp = gameState.player.hp;
                gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmt);
                const healed = gameState.player.hp - oldHp;
                addRewards(120, 0, 'STR', 35, true);
                rewardTitle = `+${healed > 0 ? healed : healAmt} HP & +120 XP!`;
                rewardDesc = `Vitality Surge (+50% Max HP) ke ${gameState.player.hp}/${gameState.player.maxHp} HP +35 STR XP.`;
                logEffect = `Rare: +${healed} HP, +120 XP, +35 STR`;
            }
            rewardSound=()=>SoundFX.playQuestComplete();
        } else {
            // 50% COMMON (3 Variasi Drop)
            rarity = '• COMMON SUPPLY (50%) •';
            if (subRoll < 0.35) {
                emoji = '⚡';
                addRewards(95, 0, randStat, 30, true);
                rewardTitle = `+95 XP & +30 ${randStat} XP!`;
                rewardDesc = `Suplai energi harian untuk mempercepat progres level & atribut ${randStat}.`;
                logEffect = `Common: +95 XP & +30 ${randStat} XP`;
            } else if (subRoll < 0.70) {
                emoji = '🪙';
                gameState.player.gold += 120; V8Core.recordGold(gameState,120);
                addRewards(50, 0, 'CHR', 20, true);
                rewardTitle = '+120 GOLD & +50 XP!';
                rewardDesc = 'Cashback 120 Gold + bonus +50 XP & +20 CHR XP.';
                logEffect = 'Common: +120 Gold & +50 XP';
            } else {
                emoji = '🧪';
                const healAmt = Math.max(10, Math.round(gameState.player.maxHp * 0.25));
                const oldHp = gameState.player.hp;
                gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmt);
                const healed = gameState.player.hp - oldHp;
                addRewards(80, 0, 'STR', 25, true);
                rewardTitle = `+${healed > 0 ? healed : healAmt} HP & +80 XP!`;
                rewardDesc = `Vitality dipulihkan ke ${gameState.player.hp}/${gameState.player.maxHp} HP +80 XP & +25 STR XP.`;
                logEffect = `Common: +${healed} HP & +80 XP`;
            }
            rewardSound=()=>SoundFX.playCoin();
        }


        recordRedeemHistory('Mystery System Chest',GACHA_COST,'gacha',logEffect);
        result={rarity,rarityStyle,borderCol,glowShadow,emoji,rewardTitle,rewardDesc};
        V8Core.batch=false;
        committed=saveState()===true;
    }catch(e){console.warn('Chest transaction:',e);}
    finally{V8Core.batch=false;}
    if(!committed){gameState=JSON.parse(before);mysteryChestBusy=false;spawnFloatingReward(v6Text('Peti gagal disimpan. Gold tidak dipotong.','Chest save failed. No Gold was charged.','宝箱の保存に失敗しました。ゴールドは消費されません。'));return false;}
    // The reward is already committed; animation can safely be interrupted by closing the app.
    try{SoundFX.playClick();card.style.borderColor='#c084fc';card.style.boxShadow='0 0 20px rgba(168,85,247,0.35)';badge.textContent='SYSTEM GACHA • 150G';badge.style.cssText='font-size:10px;font-weight:800;color:#d8b4fe';icon.innerHTML='<img class="r333-chest-art animate-chest-shake" src="images/shop/mystery-chest.svg" width="160" height="120" alt="">';titleEl.textContent=v6Text('Membuka Peti Misteri...','Opening Mystery Chest...','宝箱を開封中…');titleEl.style.color='#fff';descEl.textContent=v6Text('Hadiah telah tersimpan.','Reward saved.','報酬は保存済みです。');closeBtn.classList.add('hidden');openModal('modal-gacha');renderAll();}catch(e){console.warn('Chest presentation:',e);}
    let revealed=false; const revealChest=()=>{
        if(revealed)return;revealed=true;document.getElementById('r331-skip-chest')?.remove();
        try{const {rarity,rarityStyle,borderCol,glowShadow,emoji,rewardTitle,rewardDesc}=result;const artMap={'🛡️':'<img class="r370-gacha-icon" src="images/shop/streak-freeze.svg" alt="">','🧪':'<img class="r370-gacha-icon" src="images/shop/potion-25.svg" alt="">','💖':'<img class="r370-gacha-icon" src="images/shop/potion-100.svg" alt="">','🪙':typeof r345CurrencyIcon==='function'?`<span class="r370-gacha-icon" style="display:grid;place-items:center">${r345CurrencyIcon('gold')}</span>`:emoji,'💰':typeof r345CurrencyIcon==='function'?`<span class="r370-gacha-icon" style="display:grid;place-items:center">${r345CurrencyIcon('gold')}</span>`:emoji,'💎':typeof r345CurrencyIcon==='function'?`<span class="r370-gacha-icon" style="display:grid;place-items:center">${r345CurrencyIcon('crystal')}</span>`:emoji,'👑':'<img class="r370-gacha-icon" src="images/shop/mystery-chest.svg" alt="">','🐉':'<svg class="icon r370-gacha-icon" width="48" height="48" aria-hidden="true"><use href="#r3-icon-sword"/></svg>','🔮':'<svg class="icon r370-gacha-icon" width="48" height="48" aria-hidden="true"><use href="#r3-icon-sparkles"/></svg>','⚡':'<svg class="icon r370-gacha-icon" width="48" height="48" aria-hidden="true"><use href="#r3-icon-star"/></svg>'};card.style.borderColor=borderCol;card.style.boxShadow=glowShadow;badge.textContent=rarity;badge.style.cssText=`display:inline-block;font-size:10px;font-weight:800;letter-spacing:.1em;padding:3px 10px;border-radius:9999px;${rarityStyle}`;if(artMap[emoji])icon.innerHTML=artMap[emoji];else icon.textContent=emoji;titleEl.textContent=rewardTitle;titleEl.style.color=borderCol;descEl.textContent=rewardDesc;rewardSound?.();}finally{closeBtn.classList.remove('hidden');mysteryChestBusy=false;}
    };
    const skip=document.createElement('button');skip.type='button';skip.id='r331-skip-chest';skip.className='r3-button';skip.textContent=v6Text('Lewati animasi','Skip animation','演出をスキップ');skip.onclick=revealChest;closeBtn.before(skip);setTimeout(revealChest,750);
    return true;
}
