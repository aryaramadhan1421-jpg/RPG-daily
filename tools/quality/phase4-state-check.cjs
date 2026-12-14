/* Compare actual persistence + history source in isolated VM contexts.
 * Synthetic globals, storage, date and bridge. NOT full-app or native QA.
 * node tools/quality/phase4-state-check.cjs BASELINE_REPO CANDIDATE_REPO
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets='SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets';
const key='system_rpg_productivity_offline_v2';
const fixture={player:{level:8,name:'Synthetic Hunter',gold:12345,streak:5,stats:{STR:10,INT:11,WIS:12,CHR:13},shields:2},quests:[{id:'a',title:'Daily',category:'Daily Quest',credit:1},{id:'b',title:'Partial',category:'Daily Quest',credit:.4},{id:'old',category:'Recovery Quest'}],history:{logs:[{id:'old',dateStr:'2026-10-01'},{id:'today',dateStr:'2026-12-14'}],growthEvents:[{date:'2026-10-01'}],journals:[{text:'journal'}]},streakThresholdPct:70,shop:[{id:'s3',cost:1500}],shopRebalancedV2:true,customQuotes:['keep'],treasury:{transactions:[{amount:987654}]},grimoireBookmarks:{book:5},r352Kana:{record:{correct:12}},future:{preserve:true},lastRealDate:'2026-12-14'};
const raw=JSON.stringify(fixture),marker='{"systemRpgNativeState":1}';
const low={...fixture,player:{...fixture.player,level:1},history:{logs:[]}};
const cases=[
 ['fresh','load',{}],['legacy migration','load',{stored:raw}],['legacy shop + invalid threshold','load',{stored:JSON.stringify({...fixture,shopRebalancedV2:false,streakThresholdPct:2})}],['missing history','load',{stored:JSON.stringify({...fixture,history:null})}],['tutorial flag','load',{stored:JSON.stringify({...fixture,firstTutorialPendingRC3:true})}],['invalid JSON','load',{stored:'{'}],['invalid player','load',{stored:'{"quests":[]}'}],['backup recovery','load',{backup:raw}],['invalid backup','load',{backup:'{}'}],['native marker valid','load',{stored:marker,native:raw}],['native marker missing','load',{stored:marker}],['unsupported archive','load',{stored:JSON.stringify({...fixture,history:{permanentArchive:{version:2}}})}],
 ['normal save','save',{stored:raw}],['batched save','save',{stored:raw,batch:true}],['invalid quest','save',{stored:raw,badQuest:true}],['storage failure','save',{stored:raw,failLocal:true}],['local quota native fallback','save',{stored:raw,failRaw:true,nativeWrite:true}],['native write failure','save',{stored:marker,native:raw,nativeWrite:false}],['native write success','save',{stored:marker,native:raw,nativeWrite:true}],['pointer failure','save',{stored:raw,failLocal:true,nativeWrite:true}],['bridge exceptions after commit','save',{stored:raw,bridgeThrows:true}],['quest commit queue','save',{stored:raw,questCommit:true}],['pending widget timer','save',{stored:raw,pending:true}],['previous day snapshot','save',{stored:raw,previousDay:true}],['raid preparation failure','save',{stored:raw,raidThrows:true}],
 ['restore empty','restore',{backup:raw}],['restore valid progress untouched','restore',{stored:raw,backup:JSON.stringify({...fixture,player:{...fixture.player,level:99}})}],['restore empty profile','restore',{stored:JSON.stringify(low),backup:raw}],['restore invalid','restore',{stored:raw,backup:'{"player":{},"quests":[{}]}'}],['restore write failure','restore',{backup:raw,failLocal:true}],['restore no bridge','restore',{stored:raw}],
];
function run(root,label,op,o){
 const trace=[],data=new Map(); if(o.stored!==undefined)data.set(key,o.stored); let native=o.native??null;
 const ctx={console:{error:(...a)=>trace.push(['error',String(a[0])]),warn:(...a)=>trace.push(['warn',String(a[0])])},setTimeout:()=>0,localStorage:{getItem:k=>data.get(k)??null,setItem(k,v){trace.push(['write',k,v]);if(o.failLocal||(o.failRaw&&v!==marker))throw Error('quota');data.set(k,v)}},location:{reload:()=>trace.push(['reload'])},SystemDialog:{notice(){}},STORAGE_KEY:key,DEFAULT_STATE:{player:{level:1},quests:[]},SoundFX:{muted:false,ambientMode:'none'},freshProfileTutorial:false,gameState:JSON.parse(raw),formatDateKey:()=> '2026-12-14',initDemoHistory:s=>{s.history??={logs:[]};return s},CYBER_AVATARS_CATALOG:[],inferQuestTimeSlot:()=> 'Pagi',isQuestActiveOnDate:()=>true,getStreakThresholdPct:()=>70,V8Core:{batch:!!o.batch,retireFlexible:()=>trace.push(['retire']),captureDay:()=>trace.push(['capture']),credit:q=>q.credit},questCommitInProgress:!!o.questCommit,questWidgetTimer:o.pending?1:null,queueCommittedQuestWidgets:()=>trace.push(['queue']),syncCommittedQuestWidgets:()=>{trace.push(['widgets']);if(o.bridgeThrows)throw Error('widget failure')},syncSystemReminders:()=>trace.push(['reminders']),syncHomeScreenWidget:()=>trace.push(['home widget']),v91AutoBackup:()=>{trace.push(['external backup']);if(o.bridgeThrows)throw Error('external failure')},V7Raid:{prepareSave(){trace.push(['raid']);if(o.raidThrows)throw Error('raid failure')}}};
 ctx.window=ctx; if(o.backup!==undefined||o.native!==undefined||o.nativeWrite!==undefined||o.bridgeThrows){ctx.AndroidBridge={loadAutoBackup:()=>o.backup??null,loadLargeState:()=>native,saveAutoBackup:()=>{trace.push(['auto backup']);if(o.bridgeThrows)throw Error('backup failure')}};if(o.nativeWrite!==undefined)ctx.AndroidBridge.saveLargeState=v=>{trace.push(['native write',v]);if(o.nativeWrite)native=v;return o.nativeWrite};}
 if(o.badQuest)ctx.gameState.quests=[{}]; if(o.previousDay){ctx.gameState.lastRealDate='2026-12-13';ctx.gameState.dailyScheduleSnapshots={'2026-12-13':{keep:true}};}
 vm.createContext(ctx);const files=['storage/history.js','storage/state-migrations.js','storage/post-commit.js','storage/persistence.js'];for(const file of files){const f=path.join(root,assets,file);if(fs.existsSync(f))vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:file});}
 const result=vm.runInContext({load:'loadState()',save:'saveState()',restore:'runSilentAutoRestore()'}[op],ctx);const stored=data.get(key)??null;
 const out=JSON.parse(JSON.stringify({result:result??null,stored,native,blocked:ctx.V84History.isBlocked(),tutorial:ctx.freshProfileTutorial,state:ctx.gameState,trace}));
 // Independent expectations in addition to baseline equivalence.
 const has=n=>trace.some(t=>t[0]===n);
 if(label==='normal save'){assert.equal(result,true);const s=JSON.parse(stored);assert.equal(s.future.preserve,true);assert.equal(s.treasury.transactions[0].amount,987654);assert.deepEqual(s.dailyScheduleSnapshots['2026-12-14'].completedIds,['a']);assert.ok(has('external backup'));}
 if(label==='legacy migration'){assert.equal(result.streakThresholdPct,70);assert.equal(result.future.preserve,true);assert.equal(result.quests.length,2);assert.equal(result.history.permanentArchive.months['2026-10'].logs.length,1);}
 if(label==='legacy shop + invalid threshold')assert.equal(result.streakThresholdPct,80);
 if(['invalid JSON','invalid player','native marker missing','unsupported archive'].includes(label))assert.equal(out.blocked,true);
 if(['storage failure','invalid quest','raid preparation failure','pointer failure','native write failure'].includes(label)){assert.equal(result,false);assert.equal(stored,o.stored);assert.ok(!has('external backup'));}
 if(label==='bridge exceptions after commit'){assert.equal(result,true);assert.ok(has('auto backup')&&has('external backup')&&has('widgets'));}
 if(label==='batched save'){assert.equal(result,true);assert.deepEqual(trace,[]);}
 if(label==='local quota native fallback'||label==='native write success'){assert.equal(result,true);assert.equal(stored,marker);assert.ok(native);assert.ok(!has('auto backup'));}
 if(label==='quest commit queue')assert.ok(has('queue')&&!has('widgets'));
 if(label==='pending widget timer')assert.ok(has('widgets')&&has('reminders'));
 if(label==='previous day snapshot')assert.deepEqual(JSON.parse(stored).dailyScheduleSnapshots,{'2026-12-13':{keep:true}});
 if(label==='restore empty'||label==='restore empty profile'){assert.equal(stored,raw);assert.ok(has('reload'));}
 if(label==='restore valid progress untouched'||label==='restore invalid'){assert.equal(stored,raw);assert.ok(!has('reload'));}
 if(label==='restore write failure')assert.ok(!has('reload')&&stored===null);
 return out;
}
const [base,candidate]=process.argv.slice(2);assert.ok(base&&candidate,'Need baseline and candidate repo');
for(const [label,op,o] of cases){assert.deepEqual(run(candidate,label,op,o),run(base,label,op,o),label);console.log('PASS',label)}
console.log(`${cases.length}/${cases.length} comparison scenarios PASS`);
