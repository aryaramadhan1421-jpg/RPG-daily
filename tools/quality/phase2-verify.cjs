/* Opt-in extraction contract check; baseline must be Phase 1. No runtime dependency. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const acorn=require(process.env.ACORN_MODULE||'acorn');
const A='SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets';
const [before,after]=process.argv.slice(2);if(!before||!after)throw Error('Usage: phase2-verify.cjs PHASE1_REPO CANDIDATE_REPO');
const read=(root,f)=>fs.readFileSync(path.join(root,A,f),'utf8');
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}).body;
const groups={ 'modules/oracle-actions.js':['getAllQuotesPool','pickContextualOracleIndex','renderOracle','nextOracleQuote','claimDailyOracle','openAddQuoteModal','handleAddCustomQuote'], 'engines/relic-passives.js':['syncArmoryExpirations','formatRemainingRelicTime','getEquippedRelics','getRelicPassiveBonuses','getDiscountedShopCost'], 'locales/status.js':['statusLocale','statusText','updateStatusLocaleNodes'], 'modules/hunter-identity-actions.js':['openTitlesModal','selectActiveTitle','cycleActiveTitle','openEditNameModal','savePlayerName']};
const original=read(before,'app.js'), tree=parse(original), moved=[];
for(const [file,names] of Object.entries(groups)){
 const code=read(after,file), declarations=parse(code);
 assert.deepEqual(declarations.map(n=>n.type==='FunctionDeclaration'&&n.id.name),names,file+' declarations only');
 for(const n of declarations){const matches=tree.filter(x=>x.type==='FunctionDeclaration'&&x.id.name===n.id.name);assert.equal(matches.length,1);const old=matches[0];assert.equal(code.slice(n.start,n.end),original.slice(old.start,old.end),n.id.name);moved.push(old);}
 console.log('PASS exact functions',file,names.length);
}
let remainder=original;for(const n of moved.sort((a,b)=>b.start-a.start))remainder=remainder.slice(0,n.start)+remainder.slice(n.end);
assert.equal(read(after,'app.js'),remainder,'no other source changes');
const tag='<script src="app.js?v=r344"></script>';const html=read(before,'index.html');assert.equal(html.split(tag).length,2);
assert.equal(read(after,'index.html'),html.replace(tag,Object.keys(groups).map(f=>`<script src="${f}?v=phase2"></script>`).join('\n')+'\n'+tag),'only new script tags');
console.log('PASS remaining app.js byte-exact; HTML only inserts four ordered tags; total '+moved.length+' functions');
