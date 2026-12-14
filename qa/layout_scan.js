() => {
  // Keep evidence for every finding; a classification is not a waiver of a defect.
  const findings = [], W = innerWidth, H = innerHeight;
  const modal = 'dialog:modal,[aria-modal="true"],#hunter-registration';
  const identify = e => ({tag:e.tagName,id:e.id||'',text:(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,90)});
  const active = e => {
    if (!e.getClientRects().length || e.closest('[inert],[hidden]')) return false;
    for (let n=e;n;n=n.parentElement) {
      const s=getComputedStyle(n);
      if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0) return false;
    }
    return true;
  };
  const hit = (e,x,y) => {const t=document.elementFromPoint(x,y);return {top:t,ok:!!t&&(t===e||e.contains(t))};};
  for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')) {
    if(e.disabled||!active(e))continue;
    const r=e.getBoundingClientRect(),s=getComputedStyle(e);
    if(s.pointerEvents==='none'||r.width<2||r.height<2||r.right<=0||r.bottom<=0||r.left>=W||r.top>=H)continue;
    if(r.left>=0&&r.right<=W&&r.top>=0&&r.bottom<=H){
      const center=hit(e,r.left+r.width/2,r.top+r.height/2);
      if(center.top&&!center.ok){
        const covering=center.top.closest(modal);
        const background=covering&&active(covering)&&!covering.contains(e)&&!e.contains(covering);
        const reachable=[.2,.5,.8].some(fy=>[.2,.5,.8].some(fx=>hit(e,r.left+r.width*fx,r.top+r.height*fy).ok));
        // No blanket exclusion: controls inside the covering dialog remain candidates.
        findings.push({type:'center-occluded',element:identify(e),cover:identify(center.top),classification:background&&!reachable?'expected-background-candidate':'review',reachable,overlay:background?identify(covering):null});
      }
    }
    if(e.tagName==='BUTTON'&&e.clientWidth>0&&e.scrollWidth-e.clientWidth>4){
      const pixels=e.scrollWidth-e.clientWidth;
      const frame=e.matches('#player-portrait-btn.v973-has-frame')?e.querySelector(':scope > .v973-layer-frame'):null;
      const frameStyle=frame?getComputedStyle(frame):null;
      const frameRect=frame?.getBoundingClientRect();
      const expectedFrame=!!(frame&&frameStyle.pointerEvents==='none'&&frameStyle.position==='absolute'&&s.overflowX==='visible'&&pixels<=10&&frameRect.right-r.right<=10&&r.left-frameRect.left<=10);
      // Never ignore a button based on its ID alone. Keep candidate evidence and check text/other direct children.
      const textFits=[...e.childNodes].filter(n=>n!==frame).every(n=>{
        if(n.nodeType===Node.TEXT_NODE&&!n.textContent.trim())return true;
        if(n.nodeType===Node.ELEMENT_NODE&&n.matches('.v973-layer')&&getComputedStyle(n).pointerEvents==='none')return true;
        if(n.nodeType===Node.ELEMENT_NODE&&(!active(n)))return true;
        const range=document.createRange();range.selectNode(n);return [...range.getClientRects()].every(q=>q.left>=r.left-1&&q.right<=r.right+1);
      });
      findings.push({type:'button-horizontal-overflow',element:identify(e),pixels,classification:expectedFrame&&textFits?'expected-decoration-candidate':'review'});
    }
  }
  return findings;
}
