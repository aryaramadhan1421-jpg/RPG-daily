/* Standalone, opt-in source quality audit. No app/runtime or CI dependency. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const acorn = require(process.env.ACORN_MODULE || 'acorn');
const assetPath = 'SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets';
const pilot = ['app.js', 'modules/productivity.js', 'modules/hunter-discipline.js', 'modules/academy-library.js'];
const parseOptions = {ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true};
function parse(source) {
  const tokens = [], comments = [];
  const ast = acorn.parse(source, {...parseOptions, onToken: tokens, onComment: comments});
  const raw = [...tokens.filter(t => t.type.label !== 'eof'), ...comments]
    .sort((a,b)=>a.start-b.start).map(t=>[typeof t.type === 'string' ? t.type : t.type.label, source.slice(t.start,t.end)]);
  const canonical = JSON.stringify(ast,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v);
  return {ast,tokens,raw,canonical};
}
function children(node) {
  return Object.values(node).flatMap(v=>Array.isArray(v)?v:[v]).filter(v=>v && typeof v.type==='string');
}
function verify(before, after) {
  const a=parse(before), b=parse(after);
  if(a.canonical!==b.canonical || JSON.stringify(a.raw)!==JSON.stringify(b.raw)) throw Error('AST or original token/comment text changed');
}
// Only split same-line whitespace gaps at parser-identified structural boundaries.
// Do not regenerate JS, strings, template raw segments, comments, operators or semicolons.
function format(source) {
  const {ast,tokens}=parse(source), edits=new Map();
  const byStart=new Map(tokens.map((t,i)=>[t.start,i]));
  function boundary(pos, depth) {
    const i=byStart.get(pos); if(i===undefined || i===0)return;
    const prev=tokens[i-1]; const gap=source.slice(prev.end,pos);
    if(!/^[ \t]*$/.test(gap))return;
    const existing=edits.get(pos);
    if(!existing || depth>existing.depth)edits.set(pos,{start:prev.end,end:pos,depth});
  }
  function visit(n,depth) {
    if(n.type==='Program') {for(const s of n.body){boundary(s.start,depth);visit(s,depth);}return;}
    if(n.type==='BlockStatement'||n.type==='StaticBlock') {
      if(n.body.length){for(const s of n.body){boundary(s.start,depth+1);visit(s,depth+1);}boundary(n.end-1,depth);}return;
    }
    if(n.type==='ObjectExpression'||n.type==='ObjectPattern') {
      if(n.properties.length>=2 && n.end-n.start>110){for(const p of n.properties){boundary(p.start,depth+1);visit(p,depth+1);}boundary(n.end-1,depth);return;}
    }
    if(n.type==='VariableDeclaration' && n.declarations.length>=2 && n.end-n.start>120){for(const [i,d] of n.declarations.entries()){if(i)boundary(d.start,depth+1);visit(d,depth);}return;}
    if(n.type==='SwitchStatement') {visit(n.discriminant,depth);for(const c of n.cases){boundary(c.start,depth+1);visit(c,depth+1);}if(n.cases.length)boundary(n.end-1,depth);return;}
    if(n.type==='SwitchCase'){if(n.test)visit(n.test,depth);for(const s of n.consequent){boundary(s.start,depth+1);visit(s,depth+1);}return;}
    for(const c of children(n))visit(c,depth);
  }
  visit(ast,0);
  let out=source;
  for(const e of [...edits.values()].sort((a,b)=>b.start-a.start))out=out.slice(0,e.start)+'\n'+'  '.repeat(e.depth)+out.slice(e.end);
  verify(source,out);
  return out;
}
function walkFiles(dir) {return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walkFiles(path.join(dir,d.name)):[path.join(dir,d.name)]);}
function metrics(s){const lines=s.split(/\r?\n/);if(lines.at(-1)==='')lines.pop();return {bytes:Buffer.byteLength(s),lines:lines.length,maxLine:Math.max(...lines.map(l=>l.length)),longLines:lines.filter(l=>l.length>240).length};}
function sha(s){return crypto.createHash('sha256').update(s).digest('hex');}
function inventory(root) {
  const assets=path.join(root,assetPath), html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
  const files=walkFiles(assets).filter(f=>f.endsWith('.js')&&!/(^|[/\\])vendor([/\\]|$)/.test(f)).sort();
  const order=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map(m=>m[1]);
  const rows=files.map(f=>{const text=fs.readFileSync(f,'utf8'), {ast,tokens}=parse(text);const ids=new Set(tokens.filter(t=>t.type.label==='name').map(t=>t.value));return {file:path.relative(assets,f).replaceAll('\\','/'),...metrics(text),state:ids.has('gameState'),save:ids.has('saveState'),native:['AndroidBridge','DisciplineNative'].filter(id=>ids.has(id)),topFunctions:ast.body.filter(n=>n.type==='FunctionDeclaration').map(n=>n.id.name)};});
  return {acorn:acorn.version,scriptOrder:order,rows};
}
const [mode,root,other]=process.argv.slice(2);
if(!root)throw Error('Usage: phase1-audit.cjs format|verify|inventory REPO [BEFORE_REPO]');
if(mode==='inventory')console.log(JSON.stringify(inventory(root),null,2));
else if(mode==='format'||mode==='verify'){
  if(mode==='verify'&&!other)throw Error('BEFORE_REPO is required');
  const results=[];
  for(const file of pilot){const f=path.join(root,assetPath,file);const before=fs.readFileSync(mode==='verify'?path.join(other,assetPath,file):f,'utf8');const after=mode==='format'?format(before):fs.readFileSync(f,'utf8');verify(before,after);if(mode==='format')fs.writeFileSync(f,after);results.push({file,before:metrics(before),after:metrics(after),beforeSha256:sha(before),afterSha256:sha(after),astAndRawTokens:'PASS'});}
  console.log(JSON.stringify(results,null,2));
}else throw Error('Unknown mode '+mode);
