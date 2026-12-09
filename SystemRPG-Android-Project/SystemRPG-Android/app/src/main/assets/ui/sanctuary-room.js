/* Sanctuary V3 — approved scene layers; same canvas, fixed slots, no save mutations. */
(function(){'use strict';
const W=1672,H=941;
const slots=Object.freeze([["banner"],["clock"],["sword","boss_mural","stars"],["books","fire"],["desk"],["lamp","lantern"],["globe"],["throne"],["armor","statue"],["crystal","moonwell","chest","telescope","aquarium","relic_case"],["plant"],["rug"],["window"],["lanterns"]].map(g=>Object.freeze(g)));
const layout=Object.freeze({"banner":[16,6,127,390],"clock":[159,67,128,210],"sword":[1167,38,172,306],"boss_mural":[1426,0,244,271],"stars":[1174,165,161,149],"books":[296,55,301,504],"fire":[298,303,294,280],"throne":[734,296,211,313],"armor":[950,307,191,305],"statue":[975,388,165,226],"desk":[1122,431,373,246],"lamp":[1242,342,105,141],"globe":[1374,351,104,139],"lantern":[1258,405,48,77],"rug":[298,642,1137,259],"relic_case":[1481,376,189,298],"chest":[1416,578,253,220],"moonwell":[1422,624,225,194],"telescope":[1453,503,181,261],"aquarium":[1425,595,235,172],"crystal":[1430,586,235,214],"plant":[7,667,219,274],"window":[735,83,308,278],"lanterns":[719,0,286,150],"_foreground_bed":[0,291,643,483]});
const order=Object.freeze({"banner":10,"clock":10,"sword":10,"boss_mural":10,"stars":10,"books":25,"fire":25,"throne":40,"armor":42,"statue":42,"desk":35,"lamp":37,"globe":37,"lantern":37,"rug":20,"relic_case":28,"chest":50,"moonwell":50,"telescope":50,"aquarium":50,"crystal":50,"plant":55,"window":5,"lanterns":12,"_foreground_bed":32});
const all=new Set(slots.flat());
const colors={night:['#67baff','#162f74',0],dawn:['#ffc196','#bd6944',.19],forest:['#86efac','#1c7655',.17],eclipse:['#c4b5fd','#5938aa',.20],royal:['#fbbf24','#985711',.16],sakura:['#f9a8d4','#bf397c',.16],winter:['#bae6fd','#38699d',.16],void:['#a78bfa','#342172',.24]};
function visibleEquipped(s){
 const active=[...new Set(Array.isArray(s?.equipped)?s.equipped:[])];
 const selected=new Set(active);
 for(const group of slots){const same=active.filter(k=>group.includes(k));same.slice(0,-1).forEach(k=>selected.delete(k));}
 return active.filter(k=>selected.has(k));
}
function conflicts(id){return slots.find(g=>g.includes(id))||[];}
function render(s,weapon,bossId){
 s=s||{};const on=new Set(visibleEquipped(s).filter(k=>all.has(k)));
 const [light,tint,opacity]=colors[s.theme]||colors.night;
 const sprite=k=>{const [x,y,w,h]=layout[k];return `<image ${k==='_foreground_bed'?'aria-hidden="true"':`data-room-item="${k}"`} href="images/sanctuary/v3/${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;};
 const layers=Object.keys(order).sort((a,b)=>order[a]-order[b]).filter(k=>k==='_foreground_bed'||on.has(k)).map(sprite).join('');
 const sparks=s.effects===false?'':`<g aria-hidden="true" pointer-events="none">${Array.from({length:12},(_,i)=>`<circle cx="${650+(i*191)%930}" cy="${100+(i*137)%690}" r="${i%4===0?2.3:1.2}" fill="${light}" opacity=".25" class="v874-room-spark" style="--spark-delay:${-(i%9)*.7}s"/>`).join('')}</g>`;
 return `<svg class="v8-room v874-cinematic-room sanctuary-rebuild-room sanctuary-v3-room" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" style="aspect-ratio:${W}/${H};height:auto;width:100%;max-height:none" role="img" aria-label="Hunter Sanctuary"><image href="images/sanctuary/v3/chamber.webp" width="${W}" height="${H}"/>${layers}${opacity?`<rect width="${W}" height="${H}" fill="${tint}" opacity="${opacity}" pointer-events="none"/>`:''}${sparks}</svg>`;
}
window.V8Room={render,visibleEquipped,conflicts,slots,layout};
})();
