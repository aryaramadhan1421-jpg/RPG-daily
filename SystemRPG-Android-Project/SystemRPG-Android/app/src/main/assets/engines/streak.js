/* Streak thresholds and Freeze accounting. UI countdown remains in Shop. */

function getStreakMultiplier() {
    const bonus = Math.min(gameState.player.streak * 0.05, 0.5);
    return +(1 + bonus).toFixed(2);
}

function getStreakThresholdPct() {
    const val = Number(typeof gameState !== 'undefined' && gameState ? gameState.streakThresholdPct : 80);
    if (!Number.isFinite(val) || val < 10 || val > 100) return 80;
    return Math.round(val);
}

function getStreakThresholdRatio() {
    return (Number(gameState.activeDayThresholdPct) || getStreakThresholdPct()) / 100;
}

function v97ShiftDate(key,n){const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return formatDateKey(d);}
function v97FreezeWeek(key = formatDateKey(new Date())){return v97ShiftDate(key,-((new Date(key+'T12:00:00').getDay()+6)%7));}
const V97_FREEZE_WEEKLY_LIMIT=2;
function v97FreezePurchaseCount(key=formatDateKey(new Date())){
    const raw=gameState.v97Freeze?.purchases?.[v97FreezeWeek(key)];
    return raw===true?1:Math.min(V97_FREEZE_WEEKLY_LIMIT,Math.max(0,Math.floor(Number(raw)||0)));
}
function v97FreezeBought(key=formatDateKey(new Date())){return v97FreezePurchaseCount(key)>=V97_FREEZE_WEEKLY_LIMIT;}
function v97FreezeRestock(now=new Date()){
    const next=new Date(now);next.setDate(next.getDate()+((8-next.getDay())%7||7));next.setHours(0,0,0,0);
    const mins=Math.max(1,Math.ceil((next-now)/60000)),d=Math.floor(mins/1440),h=Math.floor(mins%1440/60),m=mins%60;
    return v6Text(`Reset dalam ${d} hari ${h} jam ${m} menit`,`Restock in ${d}d ${h}h ${m}m`,`購入枠更新まで ${d}日 ${h}時間 ${m}分`);
}

function v97FreezeUses(key=formatDateKey(new Date())){const start=v97ShiftDate(key,-6), dates=new Set(Object.keys(gameState.v97Freeze?.uses||{}));for(const [d,e] of Object.entries(gameState.history?.evaluations||{}))if(e?.streakStatus==='protected')dates.add(d);return [...dates].filter(d=>d>=start&&d<=key).length;}
function v97FreezeLog(kind,key){const q=gameState.v97Freeze||(gameState.v97Freeze={});const list=q[kind]||(q[kind]={});if(kind==='purchases'){const old=list[key];list[key]=Math.min(V97_FREEZE_WEEKLY_LIMIT,(old===true?1:Math.max(0,Math.floor(Number(old)||0)))+1);}else list[key]=true;}
function v97CanUseFreeze(key){return (gameState.player.shields||0)>0&&gameState.player.streak>0&&!gameState.v97Freeze?.uses?.[key]&&gameState.history?.evaluations?.[key]?.streakStatus!=='protected';}
