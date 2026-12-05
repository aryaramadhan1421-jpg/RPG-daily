/* SYSTEM RPG — additive, local-only onboarding and optional weekly guidance. */
(()=>{
'use strict';
const T=(...a)=>v6Text(...a), E=id=>document.getElementById(id), clone=x=>JSON.parse(JSON.stringify(x));
const rows=[
 ['water','Minum air','Drink Water','水を飲む','Pagi','STR',20,15],
 ['read','Baca buku','Read a Book','読書','Pagi','INT',25,20],
 ['skill','Belajar keterampilan','Study a Skill','スキル学習','Siang','INT',25,20],
 ['connect','Berkomunikasi dengan seseorang','Connect with Someone','人と交流する','Fleksibel','CHR',20,15],
 ['exercise','Olahraga','Exercise','運動','Sore','STR',30,25],
 ['tidy','Rapikan ruang','Tidy Your Space','身の回りを整える','Fleksibel','WIS',15,15],
 ['journal','Jurnal malam','Evening Journaling','夜の日記','Malam','WIS',20,15]
];
function presetRow(r){return {id:'starter_'+r[0],title:T(r[1],r[2],r[3]),starterKey:r[0],category:'Daily Quest',timeSlot:r[4],stat:r[5],xp:r[6],gold:r[7],trackingType:'check',activeDays:[0,1,2,3,4,5,6],completed:false};}
function questTitle(q){const r=rows.find(r=>r[0]===q.starterKey);return r&&r.slice(1,4).includes(q.title)?T(...r.slice(1,4)):q.title;}
function quests(mode){if(mode==='custom')return [];if(mode==='simple')return rows.map(presetRow);if(mode==='standard')return [...clone(DEFAULT_STATE.quests).map(q=>q.category==='Main Quest'?{...q,repeatType:'once',deadline:null}:q),presetRow(rows[6])];throw Error('Invalid starter');}
function button(text,fn){const b=document.createElement('button');b.type='button';b.className='v96-btn';b.textContent=text;b.onclick=()=>{SoundFX.playClick();fn();};return b;}
function makeDialog(id,title){const d=document.createElement('dialog');d.id=id;d.className='v96-dialog';d.setAttribute('aria-label',title);d.style.cssText='width:min(92vw,480px);max-height:85dvh;overflow:auto;color:var(--text-primary);background:var(--bg-main,#0f172a);border:1px solid var(--cyan-400,#38bdf8);border-radius:12px;padding:16px';const h=document.createElement('h3');h.textContent=title;d.append(h);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});return d;}
function p(d,text){const n=document.createElement('p');n.textContent=text;n.style.margin='8px 0';d.append(n);return n;}
function start(){if(!gameState.starterPending||V84History.isBlocked()||E('rpg-stability-start'))return;const splash=E('system-splash-screen');if(splash&&splash.style.display!=='none'&&!splash.classList.contains('hidden'))return;if(gameState.pendingDailyReport)return;
 const d=makeDialog('rpg-stability-start',T('Mulai perjalanan Hunter','Begin your Hunter journey','ハンターの旅を始める'));p(d,T('Pilih rutinitas yang sesuai. Semua quest dapat diubah.','Choose a routine that fits. Every quest can be edited.','自分に合う日課を選びましょう。すべてのクエストは編集できます。'));
 const name=document.createElement('input');name.className='input-cyber';name.placeholder=T('Nama Hunter (opsional)','Hunter name (optional)','ハンター名（任意）');name.maxLength=80;d.append(name);
 const avatarLabel=document.createElement('label');
 avatarLabel.textContent=T('Avatar Hunter','Hunter avatar','ハンターのアバター');
 const avatar=document.createElement('select');
 avatar.className='input-cyber';
 const preview=document.createElement('div');
 preview.style.cssText='width:64px;height:64px;margin:8px 0';
 for(const option of CYBER_AVATARS_CATALOG) avatar.add(new Option(option.name,option.id));
 avatar.value=gameState.player.avatarId;
 const drawAvatar=()=>{preview.innerHTML=CYBER_AVATARS_CATALOG.find(a=>a.id===avatar.value)?.svg||'';};
 avatar.onchange=drawAvatar;
 drawAvatar();
 avatarLabel.append(avatar);
 d.append(avatarLabel,preview);
 const choices=[['standard',T('Standard Starter · 37 quest','Standard Starter · 37 quests','標準スターター・37クエスト'),T('Rutinitas lengkap + jurnal malam','Full original routine + evening journaling','従来の日課＋夜の日記')],['simple',T('Simple Starter · 7 quest','Simple Starter · 7 quests','シンプル・7クエスト'),T('Mulai kecil dan konsisten','Start small and stay consistent','小さく始め、継続する')],['custom',T('Custom Start · kosong','Custom Start · empty','カスタム・空'),T('Buat rutinitas sendiri','Build your own routine','自分の日課を作る')]];
 let committing=false;function commit(mode){if(committing||!gameState.starterPending)return;committing=true;const before=clone(gameState);gameState.quests=[...gameState.quests,...quests(mode).filter(q=>!gameState.quests.some(old=>old.id===q.id))];gameState.player.name=name.value.trim()||gameState.player.name||'Hunter';const selected=CYBER_AVATARS_CATALOG.find(a=>a.id===avatar.value);if(selected){gameState.player.avatarId=selected.id;gameState.player.avatarType='svg';gameState.player.job=selected.name;}gameState.starterPreset=mode;delete gameState.starterPending;gameState.contextGuides={};if(saveState()!==true){gameState=before;committing=false;p(d,T('Gagal menyimpan. Coba lagi.','Save failed. Try again.','保存できません。再試行してください。'));return;}d.close();renderAll();syncSystemReminders();switchTab('quests',true);requestAnimationFrame(()=>context('quests'));}
 for(const [mode,label,desc] of choices){const b=button(label,()=>commit(mode));b.style.cssText='display:block;width:100%;text-align:left;margin-top:10px;min-height:44px';d.append(b);p(d,desc);}
 d.addEventListener('cancel',e=>{e.preventDefault();});d.append(button(T('Lewati · mulai kosong','Skip · start empty','スキップ・空から開始'),()=>commit('custom')));d.showModal();}
const guides={quests:[['Buat quest dengan tombol tambah. Pilih Daily untuk kebiasaan atau Main untuk satu kali.','Use Add Quest. Choose Daily for habits or Main for one-time tasks.','追加から日課または一回限りのメインクエストを作成します。'],['Centang setelah benar-benar selesai. Undo membalik reward pada hari yang sama.','Check off only completed tasks. Undo reverses the reward on the same day.','実際に完了したらチェックします。当日の取り消しは報酬も戻します。']],status:[['Pantau level, atribut, HP dan streak di sini.','Track level, attributes, HP and streak here.','レベル、能力、HP、連続記録を確認します。']],dungeon:[['Pilih durasi fokus dan mulai Dungeon.','Choose a focus duration and start Dungeon.','集中時間を選びダンジョンを開始します。'],['Selesaikan sesi sebelum keluar untuk mendapatkan reward.','Finish the session before leaving to earn rewards.','退出前にセッションを完了して報酬を獲得します。']],treasury:[['Catat transaksi nyata secara terpisah dari Gold RPG.','Record real transactions separately from RPG Gold.','実際の取引はRPGゴールドと別に記録します。']],shop:[['Gold dapat dibelanjakan untuk reward dan kosmetik.','Spend Gold on rewards and cosmetics.','ゴールドで報酬や外観を購入できます。']],sanctuary:[['Pilih dekorasi atau klaim hadiah pencapaian.','Choose decorations or claim achievement rewards.','装飾を選ぶか実績報酬を受け取ります。']],academy:[['Belajar dengan latihan bahasa dan review kesalahan.','Practice languages and review mistakes.','語学練習と間違いの復習ができます。']]};
function context(key,force=false){if(!guides[key]||(!force&&(!gameState.starterPreset||gameState.contextGuides?.[key]))||gameState.starterPending||gameState.pendingDailyReport||document.querySelector('dialog[open],#sysrpg-force-tutorial,.modal-backdrop:not(.hidden)')||document.querySelector('#v7-motivation-overlay:not(.hidden)'))return;return spotlight(key);}
function weekly(el,pct,days,previous){const section=document.createElement('details');const summary=document.createElement('summary');summary.textContent=T('Goldilocks · Saran opsional','Goldilocks · Optional guidance','ゴルディロックス・任意の助言');section.append(summary);const hint=p(section,'');const select=document.createElement('select');select.className='input-cyber';for(const [v,l] of [['normal',T('Sesuai kemampuan','Manageable','適切')],['easy',T('Terlalu mudah / bosan','Too easy / bored','簡単すぎる・退屈')],['hard',T('Terlalu berat','Too difficult','難しすぎる')]]){const o=document.createElement('option');o.value=v;o.textContent=l;select.append(o);}section.append(select);const out=p(section,'');function draw(){hint.textContent=days<3?T('Belum cukup hari terverifikasi untuk rekomendasi kuat.','Not enough verified days for a strong recommendation.','確認済みの日数が不足しています。'):T(`Pencapaian minggu ini: ${pct??'—'}%.`,`This week's completion: ${pct??'—'}%.`,`今週の達成率：${pct??'—'}%。`);out.textContent=select.value==='hard'||(days>=3&&pct!==null&&pct<60)?T('Kurangi hambatan atau kecilkan satu target. Utamakan pemulihan.','Reduce friction or simplify one target. Prioritize recovery.','一つの目標を小さくし、回復を優先しましょう。'):days>=3&&pct>=90&&select.value==='easy'?T('Coba variasi atau naikkan satu target 5–10% jika diinginkan.','Try variety or increase one target by 5–10% if desired.','希望すれば一つの目標を5〜10%だけ増やすか変化を加えましょう。'):T('Pertahankan rutinitas yang bisa dijalani. Hargai kemajuan kecil.','Keep a sustainable routine. Value small improvements.','無理なく続け、小さな進歩を大切にしましょう。');}select.onchange=()=>{SoundFX.playClick();draw();};draw();el.append(section);}
function templateMissing(mode, existing) {
    function keys(q) {
        const translations = rows.find(row => 'starter_'+row[0] === q.id)?.slice(1,4) || [];
        return [q.id, q.starterKey && 'starter_'+q.starterKey,
            ...[q.title,...translations].filter(Boolean).map(title=>q.category+':'+title.normalize('NFKC').trim().toLowerCase())
        ].filter(Boolean);
    }
    const equivalents={starter_read:'dh_baca_buku',starter_water:'dh_minum_air',starter_tidy:'dh_rapih',starter_exercise:'dh_olahraga_kardio'};
    const known = new Set(existing.flatMap(keys));
    for(const [simple,standard] of Object.entries(equivalents)){
        const standardQuest=DEFAULT_STATE.quests.find(q=>q.id===standard);
        const simpleQuest=rows.find(r=>'starter_'+r[0]===simple);
        if(!standardQuest||!simpleQuest)continue;
        const pair=[...keys(standardQuest),...keys(presetRow(simpleQuest))];
        if(pair.some(key=>known.has(key)))pair.forEach(key=>known.add(key));
    }
    return quests(mode).filter(q => {
        const candidates = keys(q);
        if(candidates.some(key=>known.has(key))) return false;
        candidates.forEach(key=>known.add(key));
        return true;
    });
}

function openTemplates() {
    const d=makeDialog('rpg-stability-templates',T('Templat Quest','Quest Templates','クエストテンプレート'));
    p(d,T('Tambahkan quest yang belum ada. Progres tetap tersimpan.','Add missing quests and keep your progress.','未追加のクエストを追加し、進行状況を保持します。'));
    const status=p(d,'');
    status.setAttribute('role','status');
    for(const [mode,label] of [['standard',T('Standar','Standard','標準')],['simple',T('Sederhana','Simple','シンプル')]]) {
        d.append(button(label,()=>{
            const previous=gameState.quests;
            const added=templateMissing(mode,previous);
            if(!added.length){status.textContent=T('Semua quest sudah ada.','All template quests are already present.','すべて追加済みです。');return;}
            gameState.quests=[...previous,...added];
            if(saveState()!==true){gameState.quests=previous;status.textContent=T('Gagal menyimpan.','Save failed.','保存に失敗しました。');return;}
            d.close();
            renderAll();
            syncSystemReminders();
            spawnFloatingReward(T(added.length+' quest ditambahkan.',added.length+' quests added.',added.length+'件追加しました。'));
        }));
    }
    d.append(button(T('Tutup','Close','閉じる'),()=>d.close()));
    d.showModal();
}

function setupQuestActions(){
    const list=E('quest-list');
    if(!list)return;
    const actions=document.createElement('div');
    actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
    const templates=button('',openTemplates);
    const archive=button('',()=>setQuestStatusFilter('ARCHIVE'));
    archive.id='status-filter-ARCHIVE';
    archive.classList.add('status-filter-btn');
    const localize=()=>{
        templates.textContent=T('Templat Quest','Quest Templates','クエストテンプレート');
        archive.textContent=T('Arsip Main Quest','Main Quest Archive','メインクエストの記録');
    };
    localize();
    window.addEventListener('system-language-changed',localize);
    actions.append(templates,archive);
    list.before(actions);
}

const fields=new Map();

function setupSchedule(prefix,cat,days,label,date,caption){
    const scheduleLabel=document.createElement('label');
    const modeCaption=document.createElement('span');
    const mode=document.createElement('select');
    mode.className='input-cyber';
    scheduleLabel.append(modeCaption,mode);
    days.before(scheduleLabel);
    days.after(label);
    function refresh(){
        const main=cat.value==='Main Quest',once=main&&mode.value==='once';
        scheduleLabel.style.display=main?'block':'none';
        label.style.display=once?'block':'none';
        days.style.display=once?'none':'';
    }
    function localize(){
        const previous=mode.value||'once';
        modeCaption.textContent=T('Jadwal Main Quest','Main Quest schedule','メインクエストの予定');
        caption.textContent=T('Tenggat opsional','Optional deadline','任意の期限');
        mode.replaceChildren(new Option(T('Sekali','One-time','一回限り'),'once'),new Option(T('Berulang','Recurring','繰り返し'),'recurring'));
        if(prefix==='edit-q')mode.add(new Option(T('Jadwal lama','Existing schedule','従来の予定'),'legacy'));
        mode.value=previous;
        refresh();
    }
    mode.onchange=refresh;
    cat.addEventListener('change',()=>{
        if(cat.value==='Main Quest'&&mode.value==='legacy')mode.value='once';
        refresh();
    });
    fields.set(prefix,{mode,date,refresh});
    localize();
    window.addEventListener('system-language-changed',localize);
}

function schedule(prefix,category){
    if(category!=='Main Quest')return {};
    const field=fields.get(prefix);
    const repeatType=field?.mode.value||'once';
    if(repeatType==='legacy')return {};
    return {repeatType,deadline:repeatType==='once'?(field?.date.value||null):null};
}

function editSchedule(q){
    const field=fields.get('edit-q');
    if(!field)return;
    field.mode.value=q.repeatType||(q.category==='Main Quest'?'legacy':'once');
    field.mode.disabled=!!q.completed||!!q.v96Plan;
    field.date.value=q.deadline||'';
    field.date.disabled=!!q.completed;
    field.refresh();
}

function resetSchedule(){
    const field=fields.get('q');
    if(field){field.mode.value='once';field.date.value='';field.refresh();}
}

const recentShopTaps=new Map();
function shopTap(id){
    const now=performance.now();
    for(const [key,time] of recentShopTaps)if(now-time>=650)recentShopTaps.delete(key);
    if(recentShopTaps.has(id))return false;
    recentShopTaps.set(id,now);
    return true;
}
function purchaseFailed(){spawnFloatingReward(T('Gagal menyimpan pembelian.','Purchase save failed.','購入を保存できませんでした。'));}

let lastDungeonSound;
function playDungeonCompletion(id){
    if(window.AndroidBackground||gameState.dungeonSilent||SoundFX.muted||lastDungeonSound===id)return false;
    lastDungeonSound=id;
    SoundFX.playLevelUp();
    return true;
}

const guideTargets={
    quests:['button[onclick="toggleQuestForm()"]','#quest-list button[onclick*="toggleQuest"], #quest-list'],
    status:['#player-portrait-render'],
    dungeon:['#btn-start-dungeon','#dungeon-timer-text'],
    treasury:['#tab-treasury button'],
    shop:['#shop-list button, #v7-shop-exchange button'],
    sanctuary:['.ref-sanctuary .ref-decor-categories, [data-v8-sanctuary]'],
    academy:['#v89-academy-nav button']
};
let activeGuide;
function dismissGuide(){activeGuide?.close();}
function replayGuide(key){
    if(key==='sanctuary')window.V8?.openSanctuary();
    else if(key==='academy'){switchTab('dungeon',true);switchDungeonSubMode('flashcard',true);}
    else switchTab(key,true);
    requestAnimationFrame(()=>context(key,true));
}
function spotlight(key){
    dismissGuide();
    let index=0,target,returnFocus=document.activeElement;
    const panel=document.createElement('section');
    panel.id='rpg-stability-guide';
    panel.setAttribute('role','region');
    panel.setAttribute('aria-label',T('Panduan Hunter','Hunter guide','ハンターガイド'));
    const copy=p(panel,'');
    copy.setAttribute('aria-live','polite');
    const back=button(T('Kembali','Back','戻る'),()=>{index--;draw();});
    const next=button('',()=>{if(index+1<guides[key].length){index++;draw();}else end('completed');});
    const skip=button(T('Lewati','Skip','スキップ'),()=>end('skipped'));
    panel.append(back,next,skip);
    document.body.append(panel);
    function clearTarget(){target?.classList.remove('rpg-guide-target');target=null;}
    function close(){
        clearTarget();
        const focusWasInside=panel.contains(document.activeElement);
        panel.remove();
        document.removeEventListener('keydown',escape);
        document.removeEventListener('click',watchTarget,true);
        activeGuide=null;
        if(focusWasInside)returnFocus?.focus({preventScroll:true});
    }
    function end(status){
        const previous=gameState.contextGuides;
        gameState.contextGuides={...previous,[key]:status};
        if(saveState()!==true)gameState.contextGuides=previous;
        close();
    }
    function escape(e){if(e.key==='Escape'){e.preventDefault();end('skipped');}}
    function watchTarget(e){
        if(!target?.matches('button')||!target.contains(e.target))return;
        if(index+1===guides[key].length)end('completed');
        else{index++;requestAnimationFrame(()=>{if(activeGuide?.close===close)draw();});}
    }
    function draw(){
        clearTarget();
        target=[...document.querySelectorAll(guideTargets[key][index])].find(node=>node.getClientRects().length);
        target?.classList.add('rpg-guide-target');
        target?.scrollIntoView({block:'center',behavior:'instant'});
        copy.textContent=T(...guides[key][index]);
        back.disabled=index===0;
        next.textContent=index+1===guides[key].length?T('Selesai','Finish','完了'):T('Lanjut','Next','次へ');
    }
    activeGuide={close,skip:()=>end('skipped')};
    document.addEventListener('keydown',escape);
    document.addEventListener('click',watchTarget,true);
    draw();
}

function setupFields(){setupQuestActions();const list=E('quest-list');if(list&&!E('v94-quest-sort')){const sort=document.createElement('select');sort.id='v94-quest-sort';sort.className='input-cyber';sort.setAttribute('aria-label',T('Urutan quest','Quest order','クエストの並び順'));function localize(){sort.replaceChildren();for(const [v,l] of [['time',T('Urutkan berdasarkan waktu','Sort by time','時間順')],['manual',T('Urutan manual','Manual order','手動順')]]){const o=document.createElement('option');o.value=v;o.textContent=l;sort.append(o);}sort.value=gameState.questOrderMode==='manual'?'manual':'time';}localize();sort.onchange=()=>v94QuestOrder(sort.value);list.before(sort);window.addEventListener('system-language-changed',localize);}for(const [prefix,catId,daysId] of [['q','q-category','add-q-days'],['edit-q','edit-q-category','edit-q-days']]){const cat=E(catId);if(!cat)continue;const label=document.createElement('label');label.style.cssText='display:block;margin:8px 0';const caption=document.createElement('span');caption.textContent=T('Tenggat opsional (sekali)','Optional deadline (one-time)','任意の期限（一回限り）');label.append(caption);const input=document.createElement('input');input.id=prefix+'-deadline';input.type='date';input.className='input-cyber';label.append(input);const days=E(daysId)?.parentElement;if(days)setupSchedule(prefix,cat,days,label,input,caption);}
 const settings=E('font-settings-modal');const parent=settings?.querySelector('button[onclick*="openTutorialModal"]')?.parentElement;if(parent){const b=button(T('Suara selesai Dungeon','Dungeon completion sound','ダンジョン完了音'),()=>{const old=gameState.dungeonSilent;gameState.dungeonSilent=!old;if(saveState()!==true)gameState.dungeonSilent=old;else if(gameState.v88Dungeon)window.AndroidBackground?.setDungeonSilent?.(gameState.v88Dungeon.id,!!gameState.dungeonSilent||!!SoundFX.muted);refresh();});const refresh=()=>{b.textContent=T('Suara Dungeon: ','Dungeon sound: ','完了音：')+(gameState.dungeonSilent?T('Mati','Off','オフ'):T('Aktif','On','オン'));};refresh();parent.append(b);const replay=document.createElement('select');replay.className='input-cyber';const prompt=document.createElement('option');prompt.value='';prompt.textContent=T('Ulangi panduan fitur','Replay feature guide','機能ガイドを再表示');replay.append(prompt);for(const [key,label] of Object.entries({quests:'Quest',status:'Status',dungeon:'Dungeon',treasury:'Treasury',shop:'Shop',sanctuary:'Sanctuary',academy:'Academy'})){const o=document.createElement('option');o.value=key;o.textContent=label;replay.append(o);}replay.onchange=()=>{const key=replay.value;replay.value='';if(key){SoundFX.playClick();closeFontSettingsModal();replayGuide(key);}};parent.append(replay);parent.append(button(T('Izinkan notifikasi','Allow notifications','通知を許可'),()=>{if(window.AndroidBridge?.requestNotificationPermission)window.AndroidBridge.requestNotificationPermission();else if(window.Notification?.permission==='default')Notification.requestPermission();}));}}
window.RPGStability={start,context,dismissGuide,weekly,questTitle,quests,templateMissing,schedule,editSchedule,resetSchedule,shopTap,purchaseFailed,playDungeonCompletion,back:()=>{if(activeGuide){activeGuide.skip();return true;}const d=E('rpg-stability-templates')||E('rpg-stability-start');if(!d?.open)return false;if(d.id==='rpg-stability-templates')d.close();else d.dispatchEvent(new Event('cancel',{cancelable:true}));return true;}};document.addEventListener('DOMContentLoaded',()=>{setupFields();const splash=E('system-splash-screen');if(splash)new MutationObserver(start).observe(splash,{attributes:true,attributeFilter:['style','class']});start();});
})();
