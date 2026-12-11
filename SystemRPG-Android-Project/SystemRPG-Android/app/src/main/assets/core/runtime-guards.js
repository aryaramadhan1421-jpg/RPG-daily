/* SYSTEM RPG — additive, local-only onboarding and optional weekly guidance. */
(()=>{
'use strict';
const T=(...a)=>v6Text(...a), E=id=>document.getElementById(id);
const rows=[
 ['water','Minum air','Drink Water','水を飲む','Pagi','STR',20,15],
 ['read','Baca buku','Read a Book','読書','Pagi','INT',25,20],
 ['skill','Belajar keterampilan','Study a Skill','スキル学習','Siang','INT',25,20],
 ['connect','Berkomunikasi dengan seseorang','Connect with Someone','人と交流する','Fleksibel','CHR',20,15],
 ['exercise','Olahraga','Exercise','運動','Sore','STR',30,25],
 ['tidy','Rapikan ruang','Tidy Your Space','身の回りを整える','Fleksibel','WIS',15,15],
 ['journal','Jurnal malam','Evening Journaling','夜の日記','Malam','WIS',20,15]
];
function questTitle(q){if(q.starterKey==='journal'&&q.title==='Tulis refleksi Hunter Journal 5 menit')return T('Tulis refleksi Hunter Journal 5 menit','Write in Hunter Journal for 5 minutes','Hunter Journalで5分振り返る');const r=rows.find(r=>r[0]===q.starterKey);return r&&r.slice(1,4).includes(q.title)?T(...r.slice(1,4)):q.title;}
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
    field.mode.disabled=!!q.completed;
    field.date.value=q.deadline||'';
    field.date.disabled=!!q.completed;
    field.refresh();
    fillPlan('edit-q',q);
}

function resetSchedule(){
    const field=fields.get('q');
    if(field){field.mode.value='once';field.date.value='';field.refresh();fillPlan('q');clearJournalSource();}
}

const recentShopTaps=new Map();
function affordable(balance,cost){return Number.isFinite(balance)&&Number.isFinite(cost)&&cost>=0&&balance>=cost;}
function balanceLabel(currency){
    return currency==='crystals'
        ? T('Raid Crystals tidak mencukupi','Not enough Raid Crystals','レイドクリスタルが不足しています')
        : T('Gold tidak mencukupi','Not enough Gold','ゴールドが不足しています');
}
function purchaseAttrs(balance,cost,currency='gold'){
    return affordable(balance,cost)?'':'data-shop-insufficient aria-disabled="true" aria-description="'+balanceLabel(currency)+'"';
}
function requireBalance(balance,cost,currency='gold'){
    if(affordable(balance,cost))return true;
    if(shopTap('insufficient-balance')){
        SoundFX.playDamage(true);
        spawnFloatingReward(balanceLabel(currency));
    }
    return false;
}
function shopTap(id){
    const now=performance.now();
    for(const [key,time] of recentShopTaps)if(now-time>=650)recentShopTaps.delete(key);
    if(recentShopTaps.has(id))return false;
    recentShopTaps.set(id,now);
    return true;
}
function purchaseFailed(){spawnFloatingReward(T('Gagal menyimpan pembelian.','Purchase save failed.','購入を保存できませんでした。'));}

let lastDungeonSound;
function playDungeonCompletion(id,outcome='web'){
    if(lastDungeonSound===id)return false;
    lastDungeonSound=id;
    const localTimer=['web','missing','unavailable','foreground','native'].includes(outcome);
    if(localTimer||outcome==='silent')SoundFX.triggerHaptic('complete');
    if(SoundFX.muted)return false;
    // Notification audio and reward fanfare are separate; allow a fresh native beep to finish.
    const nativeRecent=['posted','recent_notification'].includes(outcome);
    const play=()=>{
        if(lastDungeonSound!==id||SoundFX.muted||document.hidden)return;
        try{
            SoundFX.init();const ctx=SoundFX.ctx;
            const sound=()=>{
                if(lastDungeonSound!==id||SoundFX.muted||document.hidden||ctx.state!=='running')return;
                if(localTimer){
                    for(let i=0;i<3;i++){
                        const t=ctx.currentTime+i*.28,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=1046.5;
                        g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.18,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+.15);
                        o.connect(g);g.connect(SoundFX.sfxOutput);o.start(t);o.stop(t+.16);
                    }
                    setTimeout(()=>{if(lastDungeonSound===id&&!SoundFX.muted&&!document.hidden)SoundFX.playLevelUp(false);},840);
                }else SoundFX.playLevelUp(false);
            };
            if(ctx.state==='running')sound();else ctx.resume().then(sound).catch(e=>console.warn('Dungeon audio resume:',e));
        }catch(e){console.warn('Dungeon audio:',e);}
    };
    if(nativeRecent)setTimeout(play,900);else play();
    return true;
}

const plannerFields=new Map();
let journalSourceDate;

function clearJournalSource(){journalSourceDate=undefined;}

function fromJournal(date,text){
    const form=E('quest-form'),title=E('q-title'),category=E('q-category');
    if(!form||!title||!category)return;
    if(typeof V6!=='undefined' && V6.close?.()===false)return;
    switchTab('quests',true);
    setQuestFilter('Main Quest');
    form.classList.remove('hidden');
    category.value='Main Quest';
    category.dispatchEvent(new Event('change'));
    title.value=String(text).trim().replace(/\s+/g,' ').slice(0,180);
    resetSchedule();
    journalSourceDate=date;
    const planned=parseDateKey(date);
    planned.setDate(planned.getDate()+1);
    const fields=plannerFields.get('q');
    if(fields)fields.scheduled.value=formatDateKey(planned);
    title.focus();
}

function setupPlannerFields(prefix,category,anchor){
    const host=document.createElement('div');
    host.className='space-y-2';
    const priority=document.createElement('select');
    const scheduled=document.createElement('input');
    const steps=document.createElement('textarea');
    scheduled.type='date';
    steps.rows=3;
    const stepChecks=document.createElement('div');
    const add=(control,text)=>{
        const label=document.createElement('label');
        label.className='block';
        control.className='input-cyber';
        label.append(text,control);
        host.append(label);
        return label;
    };
    const priorityLabel=add(priority,'');
    const dateLabel=add(scheduled,'');
    const stepsLabel=add(steps,'');
    host.append(stepChecks);
    anchor.after(host);
    const update=()=>{host.hidden=category.value!=='Main Quest';};
    const localize=()=>{
        const value=priority.value;
        priority.replaceChildren(new Option(T('Belum ditetapkan','Unassigned','未設定'),''));
        for(const [key,,desc] of window.V96?.priorityOptions()||[])priority.add(new Option(desc,key));
        priority.value=value;
        priorityLabel.firstChild.textContent=T('Prioritas','Priority','優先度');
        dateLabel.firstChild.textContent=T('Tanggal pengerjaan (opsional)','Planned date (optional)','実施予定日（任意）');
        stepsLabel.firstChild.textContent=T('Langkah (satu per baris)','Steps (one per line)','手順（1行につき1件）');
    };
    plannerFields.set(prefix,{priority,scheduled,steps,stepChecks,update});
    category.addEventListener('change',update);
    steps.addEventListener('input',()=>drawPlanSteps(plannerFields.get(prefix)));
    window.addEventListener('system-language-changed',localize);
    localize();
    update();
}

function drawPlanSteps(field){
    const previous=field.items||[];
    const available=previous.slice();
    field.items=field.steps.value.split('\n').map(line=>line.trim().slice(0,120)).filter(Boolean).slice(0,50).map(title=>{
        const index=available.findIndex(step=>step.title===title);
        return index<0?{title,done:false}:available.splice(index,1)[0];
    });
    field.stepChecks.replaceChildren();
    for(const step of field.items){
        const label=document.createElement('label');
        label.className='flex gap-2';
        const check=document.createElement('input');
        check.type='checkbox';check.checked=!!step.done;
        check.onchange=()=>{step.done=check.checked;};
        label.append(check,step.title);
        field.stepChecks.append(label);
    }
}
function fillPlan(prefix,q){
    const field=plannerFields.get(prefix);
    if(!field)return;
    field.update();
    const plan=q?.v96Plan;
    field.priority.value=plan?.priority||'';
    field.scheduled.value=plan?.scheduled||'';
    field.items=Array.isArray(plan?.steps)?plan.steps.map(step=>({...step})):[];
    field.steps.value=field.items.map(step=>step.title).join('\n');
    drawPlanSteps(field);
}
function writePlan(prefix,q){
    const field=plannerFields.get(prefix);
    if(!field||q.category!=='Main Quest')return;
    const source=prefix==='q'?journalSourceDate:undefined;
    if(source&&gameState.quests.some(existing=>existing.category===q.category&&existing.title===q.title&&existing.v96Plan?.journalDate===source)){
        spawnFloatingReward(T('Quest dari jurnal ini sudah ada.','This quest from the journal already exists.','同じ日記からのクエストが既にあります。'));
        return false;
    }
    if(!source&&!q.v96Plan&&!field.priority.value&&!field.scheduled.value&&!field.items?.length)return;
    if(q.repeatType==='once'&&q.deadline&&field.scheduled.value>q.deadline){
        spawnFloatingReward(T('Tanggal pengerjaan melewati tenggat.','Planned date is after the deadline.','実施予定日が期限を過ぎています。'));
        return false;
    }
    q.v96Plan={...q.v96Plan,priority:field.priority.value,scheduled:field.scheduled.value,
        deadline:q.repeatType==='once'?q.deadline||'':q.repeatType==='recurring'?'':q.v96Plan?.deadline||'',steps:field.items||[],
        ...(source?{journalDate:source}:{})};
}

function setupFields(){for(const [prefix,catId,daysId] of [['q','q-category','add-q-days'],['edit-q','edit-q-category','edit-q-days']]){const cat=E(catId);if(!cat)continue;const label=document.createElement('label');label.style.cssText='display:block;margin:8px 0';const caption=document.createElement('span');caption.textContent=T('Tenggat opsional (sekali)','Optional deadline (one-time)','任意の期限（一回限り）');label.append(caption);const input=document.createElement('input');input.id=prefix+'-deadline';input.type='date';input.className='input-cyber';label.append(input);const days=E(daysId)?.parentElement;if(days){setupSchedule(prefix,cat,days,label,input,caption);setupPlannerFields(prefix,cat,label);}}
}
window.RPGStability={questTitle,schedule,editSchedule,resetSchedule,writePlan,fromJournal,clearJournalSource,shopTap,affordable,purchaseAttrs,requireBalance,purchaseFailed,playDungeonCompletion};
document.addEventListener('DOMContentLoaded',setupFields);
})();
