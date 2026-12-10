// R350.2: one adjacent rendered page; never persist raster images or exceed the reader pixel budget.
let grimoireOpeningStatus=false, grimoireSlideCleanup=null, grimoireLastScale=1,grimoireHasPage=false;
function grimoireDropCanvas(canvas){if(canvas){canvas.width=1;canvas.height=1;}}
function grimoireClearWarm(){
    if(grimoireWarmTimer!==null)clearTimeout(grimoireWarmTimer);grimoireWarmTimer=null;
    const warm=grimoireWarmPage;grimoireWarmPage=null;
    if(warm){warm.cancelled=true;try{warm.task?.cancel();}catch(_){}if(warm.promise)void warm.promise.finally(()=>grimoireDropCanvas(warm.canvas));else grimoireDropCanvas(warm.canvas);}
}
function grimoirePixelBudget(){return navigator.deviceMemory&&navigator.deviceMemory<=2?4000000: navigator.deviceMemory&&navigator.deviceMemory>=6?8000000:6500000;}
function grimoireCanvasPlan(viewport){
    const dpr=grimoireCanvasScale(viewport.width,viewport.height,Math.max(2.5,(window.devicePixelRatio||1)*1.12));
    return [Math.max(1,Math.floor(viewport.width*dpr)),Math.max(1,Math.floor(viewport.height*dpr))];
}
function grimoireStartRaster(page,viewport){
    const canvas=document.createElement('canvas');[canvas.width,canvas.height]=grimoireCanvasPlan(viewport);
    const task=page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport,transform:[canvas.width/viewport.width,0,0,canvas.height/viewport.height,0,0]});
    return {canvas,task};
}
function grimoireWarmNext(doc,target,version,direction=1){
    grimoireClearWarm();if(document.hidden)return;
    const next=target+direction;if(next<1||next>doc.numPages)return;
    grimoireWarmTimer=setTimeout(()=>{
        grimoireWarmTimer=null;
        if(doc!==grimoirePdfDoc||version!==grimoireRenderVersion||!grimoireReady||document.hidden)return;
        const warm={doc,target:next,scale:grimoireScale,canvas:null,task:null,cancelled:false};grimoireWarmPage=warm;
        warm.promise=(async()=>{try{
            const page=await doc.getPage(next);if(warm.cancelled)return null;
            const box=document.getElementById('grimoire-viewport');
            if(Math.abs(grimoireScale-grimoireFitScale)<.015)warm.scale=grimoireFitFor(box,page.getViewport({scale:1}));
            const viewport=page.getViewport({scale:warm.scale}),[w,h]=grimoireCanvasPlan(viewport),current=document.getElementById('grimoire-pdf-canvas');
            if(w*h>4000000||w*h+current.width*current.height>Math.min(11000000,grimoirePixelBudget()*1.5))return null;
            Object.assign(warm,grimoireStartRaster(page,viewport));await warm.task.promise;
            return warm.cancelled?null:{page,viewport,canvas:warm.canvas};
        }catch(e){grimoireDropCanvas(warm.canvas);return null;}})();
    },240);
}
async function grimoireTakeWarm(doc,target){
    const warm=grimoireWarmPage;
    if(!warm||warm.doc!==doc||warm.target!==target){grimoireClearWarm();return null;}
    // Detach cache before awaiting; the active render owns this canvas now.
    grimoireWarmPage=null;const result=await warm.promise;
    if(!result)grimoireDropCanvas(warm.canvas);return result;
}
function grimoireStopSlide(){if(grimoireSlideCleanup)grimoireSlideCleanup();}
function grimoireMotionAllowed(){return document.documentElement.dataset.r331Motion!=='off'&&document.documentElement.dataset.r344Effects!=='minimal'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
function grimoireSwapCanvas(canvas,viewport,slide){
    grimoireStopSlide();const old=document.getElementById('grimoire-pdf-canvas'),box=document.getElementById('grimoire-viewport'),surface=document.getElementById('grimoire-page-surface');
    const r=old.getBoundingClientRect(),b=box.getBoundingClientRect();
    canvas.id=old.id;canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';old.replaceWith(canvas);old.removeAttribute('id');
    grimoirePageGeometry(viewport.width,viewport.height);
    if(!slide||!grimoireMotionAllowed()||!old.width||old.width===1){grimoireDropCanvas(old);return;}
    const overlay=document.createElement('div');overlay.className='grimoire-slide-old';Object.assign(overlay.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
    Object.assign(old.style,{position:'absolute',left:r.left-b.left+'px',top:r.top-b.top+'px',width:r.width+'px',height:r.height+'px'});overlay.append(old);document.getElementById('grimoire-reader-workspace').append(overlay);
    const distance=b.width*slide, timing={duration:200,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'};
    const outgoing=overlay.animate([{transform:'translateX(0)'},{transform:`translateX(${-distance}px)`}],timing);
    const incoming=surface.animate([{transform:`translateX(${distance}px)`},{transform:'translateX(0)'}],timing);
    const cleanup=()=>{if(grimoireSlideCleanup===cleanup)grimoireSlideCleanup=null;outgoing.cancel();incoming.cancel();overlay.remove();grimoireDropCanvas(old);};
    grimoireSlideCleanup=cleanup;void Promise.allSettled([outgoing.finished,incoming.finished]).then(cleanup);
}

function grimoireTextHint(state=grimoireTextState){
    grimoireTextState=state;
    const hint=document.getElementById('grimoire-text-hint'),gesture=document.getElementById('grimoire-gesture-hint');
    if(gesture)gesture.textContent=grimoireT('Geser kiri/kanan untuk ganti halaman. Saat zoom, teruskan geser melewati tepi. Cubit untuk zoom.','Swipe to turn pages. When zoomed, continue swiping past the edge. Pinch to zoom.','左右にスワイプでページ移動。拡大中は端を越えてスワイプ。ピンチで拡大・縮小。');
    const close=document.getElementById('grimoire-close-reader');if(close){close.textContent='×';close.setAttribute('aria-label',grimoireT('Tutup menu','Close menu','メニューを閉じる'));}const exit=document.getElementById('grimoire-exit-reader');if(exit)exit.textContent=grimoireT('Keluar dari PDF Reader','Exit PDF Reader','PDFリーダーを終了');
    const more=document.getElementById('grimoire-more-pdfs');if(more)more.textContent=grimoireT('Pilih PDF','Choose PDFs','PDFを選択');
    const select=document.getElementById('grimoire-reader-books');if(select?.options[0])select.options[0].textContent=grimoireT('Riwayat PDF','PDF history','PDF履歴');
    const jump=document.getElementById('grimoire-jump-label');if(jump)jump.textContent=grimoireT('Hal','Page','ページ');
    const input=document.getElementById('grimoire-page-number');if(input){input.setAttribute('aria-label',grimoireT('Nomor halaman PDF','PDF page number','PDFページ番号'));input.title=grimoireT('Ketik nomor halaman','Enter page number','ページ番号を入力');}
    const mark=document.getElementById('grimoire-quick-mark');if(mark)mark.setAttribute('aria-label',grimoireT('Tandai halaman','Bookmark page','ページにしおり'));for(const [id,labels] of [['grimoire-fit-page',['Satu halaman','Fit Page','ページ全体']],['grimoire-fit-width',['Sesuai lebar','Fit Width','幅に合わせる']]]){const el=document.getElementById(id);if(el)el.textContent=grimoireT(...labels);}
    const go=document.getElementById('grimoire-page-go');if(go)go.textContent=grimoireT('Ke','Go','移動');
    if(!hint)return;
    const labels={loading:grimoireT('Memuat teks…','Loading text…','テキストを読み込み中…'),ready:grimoireT('Tekan lama kata untuk memilih dan menyalin. Di desktop, seret teks lalu Ctrl+C.','Long-press a word to select and copy. On desktop, drag to select and press Ctrl+C.','単語を長押しして選択・コピー。PCではドラッグしてCtrl+C。'),empty:grimoireT('Tidak ada teks yang dapat dipilih di halaman ini (misalnya hasil scan).','No selectable text on this page (for example, a scan).','このページに選択可能なテキストがありません（スキャンなど）。'),restricted:grimoireT('Dokumen ini membatasi penyalinan teks.','This document restricts text copying.','この文書はテキストのコピーを制限しています。'),error:grimoireT('Teks tidak dapat dipilih pada halaman ini. PDF tetap dapat dibaca.','Text selection is unavailable on this page. You can still read the PDF.','このページではテキストを選択できませんが、閲覧は可能です。')};
    hint.textContent=labels[state]||labels.loading;
}

function grimoireCancelText(){
    if(grimoireTextTask){try{grimoireTextTask.cancel();}catch(_){}grimoireTextTask=null;}
    const layer=document.getElementById('grimoire-text-layer');if(layer){layer.replaceChildren();layer.classList.remove('has-pdf-text');layer.removeAttribute('data-main-rotation');layer.style.removeProperty('width');layer.style.removeProperty('height');}
}

function grimoireClearSelection(){
    const layer=document.getElementById('grimoire-text-layer'),selection=window.getSelection?.();
    if(layer&&selection&&(layer.contains(selection.anchorNode)||layer.contains(selection.focusNode)))selection.removeAllRanges();
    const actions=document.getElementById('grimoire-selection-actions');if(actions)actions.hidden=true;
}

function grimoireSelectedText(){
    const sel=window.getSelection?.(),layer=document.getElementById('grimoire-text-layer');
    if(!grimoireCopyAllowed||!grimoireReady||!sel||sel.isCollapsed||!layer?.contains(sel.anchorNode)||!layer.contains(sel.focusNode))return '';
    return sel.toString().replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ').trim();
}
function grimoireSyncSelection(){
    const actions=document.getElementById('grimoire-selection-actions');if(!actions)return;
    const value=grimoireSelectedText();actions.hidden=!value;
    if(value){actions.querySelector('[data-copy]').textContent=grimoireT('Salin','Copy','コピー');actions.querySelector('[data-quote]').textContent=grimoireT('Simpan Kutipan','Save Quote','引用を保存');}
}
async function grimoireCopySelection(){
    const value=grimoireSelectedText();if(!value)return;
    try{if(!navigator.clipboard?.writeText)throw Error('Clipboard API unavailable');await navigator.clipboard.writeText(value);}
    catch(_){try{if(!document.execCommand('copy'))throw Error('Copy failed');}catch(e){grimoireStatus(grimoireT('Gagal menyalin. Gunakan menu seleksi perangkat.','Copy failed. Use the device selection menu.','コピーできません。端末の選択メニューを使用してください。'));return;}}
    grimoireClearSelection();
}
function grimoireSaveQuote(){
    const text=grimoireSelectedText();if(!text)return;
    if(window.RPGUnified?.saveReaderQuote?.({text,title:grimoireCurrentFileName,page:grimoireLastRenderedPage})){
        grimoireClearSelection();grimoireStatus(grimoireT('Kutipan disimpan ke Hunter Notes.','Quote saved to Hunter Notes.','Hunter Notesに引用を保存しました。'));
        const message=document.getElementById('grimoire-reader-status').textContent;
        setTimeout(()=>{if(document.getElementById('grimoire-reader-status')?.textContent===message)grimoireStatus('');},2200);
    }else grimoireStatus(grimoireT('Kutipan gagal disimpan. Pilih teks lebih pendek atau periksa penyimpanan.','Quote could not be saved. Select less text or check storage.','引用を保存できません。選択範囲や空き容量を確認してください。'));
}
function grimoireBoundScale(scale){
    const min=Math.min(.5,grimoireFitScale),max=Math.max(3,grimoireFitScale);
    return Math.max(min,Math.min(max,scale));
}

function grimoirePageGeometry(width,height,ratio=1){
    const stage=document.getElementById('grimoire-page-stage'),surface=document.getElementById('grimoire-page-surface');
    stage.style.width=width*ratio+'px';stage.style.height=height*ratio+'px';
    surface.style.width=width+'px';surface.style.height=height+'px';
    surface.style.transform=ratio===1?'':`scale(${ratio})`;
}

function grimoireAnchor(x,y){
    const rect=document.getElementById('grimoire-page-stage').getBoundingClientRect();
    return {x,y,u:Math.max(0,Math.min(1,(x-rect.left)/Math.max(1,rect.width))),v:Math.max(0,Math.min(1,(y-rect.top)/Math.max(1,rect.height)))};
}

function grimoireRestoreAnchor(anchor){
    if(!anchor)return;
    const box=document.getElementById('grimoire-viewport'),rect=document.getElementById('grimoire-page-stage').getBoundingClientRect();
    box.scrollLeft+=rect.left+rect.width*anchor.u-anchor.x;
    box.scrollTop+=rect.top+rect.height*anchor.v-anchor.y;
}

function grimoireEndPreview(){
    const pinch=grimoirePinch;grimoirePinch=null;
    document.getElementById('grimoire-page-stage')?.classList.remove('grimoire-pinching');
    if(pinch)grimoirePageGeometry(pinch.width,pinch.height);
    return pinch;
}

async function grimoireRenderText(page,viewport,version){
    if(!grimoireCopyAllowed){grimoireTextHint('restricted');return;}
    const layer=document.getElementById('grimoire-text-layer');
    try{
        const content=await page.getTextContent();if(version!==grimoireRenderVersion)return;
        if(!content.items.some(item=>typeof item.str==='string'&&item.str.trim())){grimoireTextHint('empty');return;}
        layer.style.setProperty('--scale-factor',String(viewport.scale));
        layer.style.setProperty('text-size-adjust','none');layer.style.setProperty('-webkit-text-size-adjust','none');
        const task=window.pdfjsLib.renderTextLayer({textContentSource:content,container:layer,viewport});grimoireTextTask=task;
        await task.promise;
        if(version===grimoireRenderVersion){grimoireTextTask=null;layer.classList.add('has-pdf-text');grimoireTextHint('ready');}
    }catch(err){if(version!==grimoireRenderVersion)return;layer.replaceChildren();layer.classList.remove('has-pdf-text');grimoireTextTask=null;grimoireTextHint('error');console.warn('PDF text:',err);}
}

function initGrimoireGestures(){
    const box=document.getElementById('grimoire-viewport'),stage=document.getElementById('grimoire-page-stage');if(!box||!stage)return;
    const points=touches=>{const a=touches[0],b=touches[1];return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};};
    const pair=(touches,p)=>p.ids.map(id=>Array.from(touches).find(t=>t.identifier===id));
    const prevent=e=>{if(e.cancelable)e.preventDefault();};
    box.addEventListener('touchstart',e=>{
        if(grimoirePinch){prevent(e);return;}
        if(e.touches.length!==2||!grimoireReady||grimoireOpenBusy)return;
        const pt=points(e.touches);if(pt.d<5)return;
        prevent(e);grimoireClearSelection();const rect=stage.getBoundingClientRect();
        grimoirePinch={ids:Array.from(e.touches,t=>t.identifier),distance:pt.d,scale:grimoireScale,target:grimoireScale,width:rect.width,height:rect.height,anchor:grimoireAnchor(pt.x,pt.y)};
        stage.classList.add('grimoire-pinching');
    },{passive:false});
    box.addEventListener('touchmove',e=>{
        const p=grimoirePinch;if(!p)return;prevent(e);
        const fingers=pair(e.touches,p);if(fingers.some(t=>!t))return;
        const pt=points(fingers);p.target=grimoireBoundScale(p.scale*pt.d/p.distance);p.anchor.x=pt.x;p.anchor.y=pt.y;
        grimoirePageGeometry(p.width,p.height,p.target/p.scale);grimoireRestoreAnchor(p.anchor);
        document.getElementById('grimoire-zoom-label').textContent=Math.round(p.target*100)+'%';
    },{passive:false});
    const finish=e=>{
        if(!grimoirePinch||(e.type!=='touchcancel'&&pair(e.touches,grimoirePinch).every(Boolean)))return;prevent(e);
        const p=grimoireEndPreview();grimoireScale=p.target;
        if(Math.abs(p.target-p.scale)<.001){grimoireRestoreAnchor(p.anchor);return;}
        void renderGrimoirePage(grimoireCurrentPage,p.anchor);
    };
    box.addEventListener('touchend',finish,{passive:false});box.addEventListener('touchcancel',finish,{passive:false});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&grimoirePinch){const p=grimoireEndPreview();grimoireScale=p.scale;document.getElementById('grimoire-zoom-label').textContent=Math.round(p.scale*100)+'%';}});
    // Horizontal motion owns the gesture only after axis lock; long-press and pinch remain native.
    let swipe=null;
    const surface=document.getElementById('grimoire-page-surface');
    const resetDrag=()=>{if(surface&&!grimoirePinch)surface.style.transform='';};
    const selectionActive=()=>{const sel=window.getSelection?.();return !!(sel&&!sel.isCollapsed&&document.getElementById('grimoire-text-layer')?.contains(sel.anchorNode));};
    box.addEventListener('touchstart',e=>{resetDrag();swipe=null;if(e.touches.length!==1||grimoirePinch||!grimoireReady||grimoireOpenBusy||selectionActive())return;const p=e.touches[0];swipe={id:p.identifier,x:p.clientX,y:p.clientY,time:performance.now(),scroll:box.scrollLeft,axis:null,over:0};},{passive:true});
    box.addEventListener('touchmove',e=>{
        const q=swipe;if(!q)return;if(e.touches.length!==1||grimoirePinch||selectionActive()){swipe=null;resetDrag();return;}
        const p=e.touches[0],dx=p.clientX-q.x,dy=p.clientY-q.y;
        if(q.axis===null){if(Math.hypot(dx,dy)<9)return;if(Math.abs(dx)<Math.abs(dy)*1.35||performance.now()-q.time>380){swipe=null;return;}q.axis='x';}
        if(e.cancelable)e.preventDefault();else{swipe=null;resetDrag();return;}
        const max=Math.max(0,box.scrollWidth-box.clientWidth),wanted=q.scroll-dx,clamped=Math.max(0,Math.min(max,wanted));box.scrollLeft=clamped;
        q.over=clamped-wanted;
        if((q.over<0&&grimoireCurrentPage>=grimoireTotalPages)||(q.over>0&&grimoireCurrentPage<=1))q.over=0;
        if(grimoireMotionAllowed())surface.style.transform=`translateX(${Math.max(-box.clientWidth*.48,Math.min(box.clientWidth*.48,q.over))}px)`;
    },{passive:false});
    box.addEventListener('touchcancel',()=>{swipe=null;resetDrag();},{passive:true});
    box.addEventListener('touchend',e=>{
        const q=swipe;swipe=null;resetDrag();if(!q||q.axis!=='x'||e.touches.length||selectionActive()||grimoirePinch||!grimoireReady||grimoireOpenBusy)return;
        const threshold=Math.min(55,Math.max(24,box.clientWidth*.12));
        if(Math.abs(q.over)>=threshold){if(e.cancelable)e.preventDefault();void changeGrimoirePage(q.over<0?1:-1,true);}
    },{passive:false});
    document.addEventListener('selectionchange',grimoireSyncSelection);
    const actions=document.getElementById('grimoire-selection-actions');
    actions?.addEventListener('pointerdown',e=>e.preventDefault());
    actions?.querySelector('[data-copy]')?.addEventListener('click',grimoireCopySelection);
    actions?.querySelector('[data-quote]')?.addEventListener('click',grimoireSaveQuote);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){grimoireClearWarm();grimoireStopSlide();}});

}

function grimoireEngineMessage(error){
    if(error?.message!=='PDF engine unavailable')return '';
    return grimoireT(
        'Mesin PDF belum dapat dimuat. Sambungkan ke internet lalu coba lagi.',
        'The PDF engine could not load. Connect to the internet and retry.',
        'PDFエンジンを読み込めません。インターネットに接続して再試行してください。'
    );
}

function grimoireDocumentOptions(bytes){
    const resources='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
    return {data:bytes,isEvalSupported:false,disableFontFace:false,useSystemFonts:false,cMapUrl:resources+'cmaps/',cMapPacked:true,standardFontDataUrl:resources+'standard_fonts/'};
}

function ensureGrimoireEngine(){
    const configure=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';return window.pdfjsLib;};
    if(window.pdfjsLib)return Promise.resolve(configure());
    if(grimoireEnginePromise)return grimoireEnginePromise;
    grimoireEnginePromise=new Promise((resolve,reject)=>{
        const script=document.createElement('script');let timer;
        const fail=()=>{clearTimeout(timer);script.remove();grimoireEnginePromise=null;reject(Error('PDF engine unavailable'));};
        script.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';script.async=true;
        script.onload=()=>{clearTimeout(timer);if(window.pdfjsLib)resolve(configure());else fail();};script.onerror=fail;
        timer=setTimeout(fail,12000);document.head.appendChild(script);
    });
    return grimoireEnginePromise;
}

function ensureGrimoireBookmarks() {
    if (!gameState.grimoireBookmarks || typeof gameState.grimoireBookmarks !== 'object') {
        gameState.grimoireBookmarks = {};
    }
    return gameState.grimoireBookmarks;
}

function renderGrimoireBookmarks() {
    const bm = ensureGrimoireBookmarks();
    const entries = Object.entries(bm);
    const countEl = document.getElementById('grimoire-bookmark-count');
    const listEl = document.getElementById('grimoire-bookmark-list');
    if (countEl) countEl.textContent = `${entries.length} File`;
    if (!listEl) return;

    if (entries.length === 0) {
        listEl.innerHTML = `<span style="font-size: 10px; color: #64748b;">Belum ada bookmark tersimpan.</span>`;
        return;
    }

    listEl.innerHTML = entries.map(([fileName, info]) => `
        <div style="background: rgba(15,23,42,0.9); border: 1px solid rgba(245,158,11,0.4); border-radius: 0.55rem; padding: 4px 8px; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; flex-shrink: 0;">
            <span style="font-size: 10px; color: #fcd34d; font-weight: 700;">🔖 ${escapeHtml(fileName.length > 22 ? fileName.slice(0, 20) + '…' : fileName)}</span>
            <span class="font-display" style="font-size: 10px; color: #67e8f9; font-weight: 700;">Hal ${info.page}/${info.totalPages || '?'}</span>
            <button type="button" data-filename="${escapeHtml(fileName)}" onclick="deleteGrimoireBookmark(this.dataset.filename)" style="color: #f87171; font-size: 12px; font-weight: bold; padding: 2px 6px; margin-left: 2px; cursor: pointer;" title="Hapus Bookmark">✕</button>
        </div>
    `).join('');
}

function deleteGrimoireBookmark(fileName) {
    const bm = ensureGrimoireBookmarks();
    SoundFX.playClick();
    delete bm[fileName];
    saveState();
    renderGrimoireBookmarks();
}

function grimoireStatus(message) {
    grimoireOpeningStatus=false;
    for(const id of ['grimoire-recent-status','grimoire-reader-status']){const el=document.getElementById(id);if(el)el.textContent=message;}
}

function grimoireSetOpeningStatus(message){grimoireStatus(message);grimoireOpeningStatus=true;const reader=document.getElementById('grimoire-reader-status');if(reader)reader.textContent='';}
function grimoireClearOpeningStatus(){if(grimoireOpeningStatus)grimoireStatus('');}
function grimoireDB() {
    return new Promise((resolve,reject) => {
        if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
        const req = indexedDB.open('system-rpg-grimoire-v1',1);
        req.onupgradeneeded = () => {
            req.result.createObjectStore('books',{keyPath:'key'});
            req.result.createObjectStore('files');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        req.onblocked = () => reject(new Error('Reading history database blocked'));
    });
}

async function grimoireTransaction(stores,mode,operation) {
    const db = await grimoireDB();
    try {
        return await new Promise((resolve,reject) => {
            const tx = db.transaction(stores,mode);
            let result;
            tx.oncomplete = () => resolve(result);
            tx.onabort = tx.onerror = () => reject(tx.error || new Error('Reading history transaction failed'));
            try { operation(tx, value => { result = value; }); }
            catch (err) { try {tx.abort();} catch (_) {} reject(err); }
        });
    } finally { db.close(); }
}

function grimoireRead(store,key) {
    return grimoireTransaction([store],'readonly',(tx,set) => {
        const req = key === undefined ? tx.objectStore(store).getAll() : tx.objectStore(store).get(key);
        req.onsuccess = () => set(req.result);
    });
}

function grimoireSaveBook(meta,file) {
    return grimoireTransaction(['books','files'],'readwrite',tx => {
        tx.objectStore('books').put(meta); tx.objectStore('files').put(file,meta.key);
    }).then(result=>{window.schedulePdfLibraryBackup?.();return result;});
}

function grimoireSavePosition(key,page,totalPages) {
    if (!key) return Promise.resolve();
    return grimoireTransaction(['books'],'readwrite',tx => {
        const store = tx.objectStore('books'), req = store.get(key);
        req.onsuccess = () => { if (req.result) store.put({...req.result,page,totalPages,updatedAt:Date.now()}); };
    });
}

async function grimoireFileKey(bytes) {
    if (window.crypto && crypto.subtle) {
        try { const digest=await crypto.subtle.digest('SHA-256',bytes); return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join(''); } catch (_) {}
    }
    // Unique fallback: never confuse two different PDFs with the same filename.
    return 'local-'+Date.now()+'-'+Math.random().toString(36).slice(2);
}

function grimoireBackupMeta(b){
    return {key:b.key,name:b.name,page:b.page||1,totalPages:b.totalPages||1,
        marks:Array.isArray(b.marks)?[...new Set(b.marks)]:[],favorite:!!b.favorite,finished:!!b.finished,
        updatedAt:b.updatedAt||0,size:b.size||0,cover:b.cover||'',legacyBookmarkChecked:!!b.legacyBookmarkChecked};
}

function grimoireBackupValidate(x){
    if(!x||x.version!==1||!Array.isArray(x.books)||!Array.isArray(x.files))throw Error('Invalid PDF backup');
    const keys=new Set(),fileKeys=new Set();let bytes=0;
    for(const b of x.books){
        if(!b||typeof b.key!=='string'||!b.key||b.key.length>256||keys.has(b.key)||typeof b.name!=='string'||!b.name||
           !Number.isInteger(b.totalPages)||b.totalPages<1||!Number.isInteger(b.page)||b.page<1||b.page>b.totalPages||
           !Array.isArray(b.marks)||b.marks.some(n=>!Number.isInteger(n)||n<1||n>b.totalPages)||
           !Number.isFinite(b.updatedAt)||b.updatedAt<0||!Number.isSafeInteger(b.size)||b.size<0||
           typeof b.cover!=='string'||(b.cover&&!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(b.cover)))throw Error('Invalid PDF metadata');
        keys.add(b.key);
    }
    for(const f of x.files){
        if(!f||!keys.has(f.key)||fileKeys.has(f.key)||typeof f.data!=='string'||!f.data.length||f.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(f.data))throw Error('Invalid PDF file backup');
        fileKeys.add(f.key);bytes+=f.data.length;if(bytes>grimoireBackupLimit)throw Error('PDF backup exceeds 100 MB');
    }
}

async function grimoireCaptureBackup(includeFiles=false, maxBytes=grimoireBackupLimit){
    const snapshot=await grimoireTransaction(includeFiles?['books','files']:['books'],'readonly',(tx,set)=>{
        const req=tx.objectStore('books').getAll();req.onsuccess=()=>{
            const books=req.result.map(grimoireBackupMeta),blobs=[];set({books,blobs});
            if(includeFiles)for(const b of books){const f=tx.objectStore('files').get(b.key);f.onsuccess=()=>{if(f.result){b.size=f.result.size;blobs.push({key:b.key,blob:f.result});}};}
        };
    });
    const out={version:1,books:snapshot.books,files:[]};
    let estimate=new Blob([JSON.stringify(out)]).size;
    const T=grimoireT;
    if(estimate>maxBytes)throw Error(T('Metadata PDF melebihi batas backup.','PDF metadata exceeds backup limit.','PDF情報がバックアップ上限を超えています。'));
    for(const {key,blob} of snapshot.blobs){
        if(!(blob instanceof Blob))throw Error('Invalid cached PDF');
        estimate+=Math.ceil(blob.size/3)*4+key.length+50;
        if(estimate>maxBytes)throw Error(T('Backup terlalu besar. Nonaktifkan opsi file PDF asli, lalu ekspor ulang.','Backup too large. Uncheck original PDF files and export again.','バックアップが大きすぎます。元のPDFを含める設定を解除して再度書き出してください。'));
        const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
        out.files.push({key,data});
    }
    grimoireBackupValidate(out);return out;
}

async function grimoireRestoreBackup(x){
    grimoireBackupValidate(x);
    const files=new Map(),oldBooks=new Map(),oldFiles=new Map();
    for(const f of x.files){
        const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0));
        const book=x.books.find(b=>b.key===f.key);
        if(bytes.length!==book.size||!new TextDecoder().decode(bytes.subarray(0,1024)).includes('%PDF-'))throw Error('Invalid PDF bytes');
        if(/^[a-f0-9]{64}$/.test(f.key)&&window.crypto?.subtle&&await grimoireFileKey(bytes)!==f.key)throw Error('PDF checksum mismatch');
        files.set(f.key,new Blob([bytes],{type:'application/pdf'}));
    }
    // Restore missing PDF bytes from the selected backup folder. Embedded JSON files take priority.
    for(const book of x.books){if(files.has(book.key)||await grimoireRead('files',book.key))continue;const blob=await window.readExternalPdfBackup?.(book);if(blob)files.set(book.key,blob);}
    // All reader writes are atomic within IndexedDB; return a compensating operation
    // if the separate game-state write subsequently fails.
    await grimoireTransaction(['books','files'],'readwrite',tx=>{
        const b=tx.objectStore('books'),f=tx.objectStore('files');
        for(const meta of x.books){
            const r=b.get(meta.key);r.onsuccess=()=>{oldBooks.set(meta.key,r.result);b.put({...r.result,...grimoireBackupMeta(meta)});};
            if(files.has(meta.key)){const q=f.get(meta.key);q.onsuccess=()=>{oldFiles.set(meta.key,q.result);f.put(files.get(meta.key),meta.key);};}
        }
    });
    return ()=>grimoireTransaction(['books','files'],'readwrite',tx=>{
        const b=tx.objectStore('books'),f=tx.objectStore('files');
        for(const [k,v] of oldBooks)v===undefined?b.delete(k):b.put(v);
        for(const [k,v] of oldFiles)v===undefined?f.delete(k):f.put(v,k);
    });
}

async function grimoireCover(doc){let c;try{const pg=await doc.getPage(1),v=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(180/v.width,240/v.height)});c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return c.toDataURL('image/webp',.78);}catch(_){return '';}finally{if(c)c.width=c.height=1;}}

function grimoireUpdateMeta(key,patch){return grimoireTransaction(['books'],'readwrite',tx=>{const store=tx.objectStore('books'),req=store.get(key);req.onsuccess=()=>{if(req.result)store.put({...req.result,...patch});};});}

async function renderGrimoireRecent(){
 const version=++grimoireRecentListVersion,el=document.getElementById('grimoire-recent-list');if(!el)return;
 const T=grimoireT,heading=document.getElementById('grimoire-recent-heading'),search=document.getElementById('grimoire-search'),filter=document.getElementById('grimoire-filter');
 heading.textContent=T('Perpustakaan PDF','PDF Library','PDFライブラリー');search.placeholder=T('Cari buku…','Search books…','本を検索…');filter.options[0].textContent=T('Semua','All books','すべて');filter.options[1].textContent=T('Favorit','Favorites','お気に入り');filter.options[2].textContent=T('Selesai','Finished','読了');
 try{const books=await grimoireRead('books');if(version!==grimoireRecentListVersion)return;
 el.replaceChildren();const found=books.sort((a,b)=>b.updatedAt-a.updatedAt).filter(b=>(grimoireFilter==='all'||(grimoireFilter==='favorite'?b.favorite:b.finished))&&b.name.toLowerCase().includes(grimoireSearch.toLowerCase()));
 for(const b of found){const row=document.createElement('div');row.className='immersive-book';const open=document.createElement('button');open.type='button';open.className='immersive-book-open';open.onclick=()=>openGrimoireRecent(b.key);const cover=document.createElement(b.cover?'img':'span');cover.className='immersive-cover';if(b.cover){cover.src=b.cover;cover.alt='';cover.loading='lazy';}else{cover.textContent='📖';cover.dataset.coverKey=b.key;}const info=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small'),bar=document.createElement('progress');title.textContent=b.name;sub.textContent=`${T('Hal','Page','ページ')} ${b.page||1} / ${b.totalPages||'?'}${b.size?' · '+(b.size/1048576).toFixed(1)+' MB':''}`;bar.max=Math.max(1,b.totalPages||1);bar.value=Math.min(bar.max,b.page||1);info.append(title,sub,bar);open.append(cover,info);row.append(open);
 const actions=document.createElement('div');actions.className='immersive-book-actions';for(const [label,desc,fn] of [[b.favorite?'★':'☆',T('Favorit','Favorite','お気に入り'),()=>grimoireUpdateMeta(b.key,{favorite:!b.favorite})],[b.finished?'✓✓':'✓',T('Tandai selesai','Mark finished','読了を切替'),()=>grimoireUpdateMeta(b.key,{finished:!b.finished})],[grimoirePendingRemove===b.key?'?':'×',T('Hapus salinan','Remove copy','コピーを削除'),()=>removeGrimoireRecent(b.key)]]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.title=desc;btn.setAttribute('aria-label',desc);btn.onclick=async()=>{try{await fn();await renderGrimoireRecent();}catch(_){grimoireStatus(T('Gagal menyimpan','Could not save','保存できません'));}};actions.append(btn);}row.append(actions);el.append(row);}
 if(!found.length)el.textContent=T('Tidak ada buku. Impor PDF untuk memulai.','No books found. Import a PDF to begin.','本がありません。PDFを追加してください。');
 grimoireObserveCovers(el);
 }catch(_){el.textContent=T('Riwayat tidak tersedia','History unavailable','履歴を利用できません');}
}

function grimoireObserveCovers(el){coverObserver?.disconnect();if(!window.IntersectionObserver)return;coverObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const k=e.target.dataset.coverKey;coverObserver.unobserve(e.target);if(k&&!coverFailed.has(k)&&!coverQueue.includes(k))coverQueue.push(k);}void grimoireFillCovers();});for(const e of el.querySelectorAll('[data-cover-key]'))coverObserver.observe(e);}

async function grimoireFillCovers(){if(grimoireCoverBusy||grimoireOpenBusy||grimoirePdfDoc)return;grimoireCoverBusy=true;try{while(coverQueue.length&&!grimoireOpenBusy&&!grimoirePdfDoc){const key=coverQueue.shift();let doc,task;try{const meta=await grimoireRead('books',key);if(!meta||meta.cover)continue;const file=await grimoireRead('files',key);if(!file)continue;const engine=await ensureGrimoireEngine();if(grimoireOpenBusy||grimoirePdfDoc){coverQueue.unshift(key);break;}task=engine.getDocument(grimoireDocumentOptions(await file.arrayBuffer()));doc=await task.promise;const cover=await grimoireCover(doc);if(cover){await grimoireUpdateMeta(key,{cover,size:file.size});for(const e of document.querySelectorAll('[data-cover-key]'))if(e.dataset.coverKey===key){const img=document.createElement('img');img.className='immersive-cover';img.src=cover;img.alt='';e.replaceWith(img);}}else coverFailed.add(key);}catch(_){coverFailed.add(key);}finally{try{if(doc)await doc.destroy();else await task?.destroy();}catch(_){}}}}finally{grimoireCoverBusy=false;}}

function grimoireShowControls(on){document.getElementById('grimoire-reader-workspace').classList.toggle('immersive-controls',on);}

function grimoireReaderSync(page){const btn=document.getElementById('grimoire-quick-mark'),slider=document.getElementById('grimoire-slider'),label=document.getElementById('grimoire-counter'),marks=document.getElementById('grimoire-marks');if(!btn)return;const selected=grimoireActiveMeta?.marks||[];btn.classList.toggle('marked',selected.includes(page));btn.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" stroke="currentColor" stroke-width="1.8" fill="'+(selected.includes(page)?'currentColor':'none')+'"/></svg>';btn.setAttribute('aria-pressed',String(selected.includes(page)));slider.max=grimoireTotalPages;slider.value=page;label.textContent=`${page} / ${grimoireTotalPages}`;marks.replaceChildren(new Option(grimoireT('Bookmark','Bookmarks','しおり'),''));for(const n of [...selected].sort((a,b)=>a-b))marks.add(new Option(String(n),String(n)));}

async function grimoireToggleMark(){if(!grimoireReady||!grimoireActiveMeta||grimoireOpenBusy)return;SoundFX.playClick();const n=grimoireLastRenderedPage,old=grimoireActiveMeta.marks||[],marks=old.includes(n)?old.filter(x=>x!==n):[...old,n];try{if(!grimoireRecentKey)throw Error('Not cached');await grimoireUpdateMeta(grimoireRecentKey,{marks});grimoireActiveMeta.marks=marks;grimoireReaderSync(n);}catch(_){grimoireStatus(grimoireT('Bookmark gagal disimpan','Bookmark could not be saved','しおりを保存できません'));}}

async function removeGrimoireRecent(key) {
    SoundFX.playClick(); if(grimoireOpenBusy)return;
    if(grimoirePendingRemove!==key){grimoirePendingRemove=key;grimoireStatus(grimoireT('Tekan Hapus? untuk menghapus salinan lokal saja. File asli dan bookmark lama tetap aman; bookmark lokal buku ini ikut dihapus.','Press Remove? to delete only the cached copy. The original file and legacy bookmarks remain; local bookmarks for this book are removed.','「削除？」を押すと保存コピーのみ削除します。元のファイルと旧しおりは残りますが、この本のローカルしおりは削除されます。'));await renderGrimoireRecent();return;}
    grimoirePendingRemove=null;
    try { await grimoireTransaction(['books','files'],'readwrite',tx=>{tx.objectStore('books').delete(key);tx.objectStore('files').delete(key);});if(grimoireRecentKey===key)grimoireRecentKey=null;grimoireStatus(''); }
    catch(err){grimoireStatus(grimoireT('Gagal menghapus salinan.','Could not remove copy.','コピーを削除できませんでした。'));}
    await renderGrimoireRecent();
}

async function openGrimoireRecent(key){
    SoundFX.playClick();if(grimoireOpenBusy)return;grimoireOpenBusy=true;grimoirePendingRemove=null;grimoireSetOpeningStatus(grimoireT('Memuat PDF…','Loading PDF…','PDFを読み込み中…'));
    try{
        const meta=await grimoireRead('books',key),file=await grimoireRead('files',key);
        if(!meta||!file)throw new Error('Missing cached PDF');
        await loadGrimoireFile(file,meta.name,key,meta);
    }catch(err){console.warn('PDF history:',err);grimoireStatus(grimoireEngineMessage(err)||grimoireT('PDF tidak dapat dibuka. Coba buka kembali file aslinya.','Could not open PDF. Try opening the original file again.','PDFを開けません。元のファイルを開き直してください。'));}
    finally{grimoireClearOpeningStatus();grimoireOpenBusy=false;await renderGrimoireRecent();}
}

async function cacheGrimoireFile(file){
    const engine=await ensureGrimoireEngine(),bytes=await file.arrayBuffer(),key=await grimoireFileKey(bytes);
    const previous=await grimoireRead('books',key);
    if(previous&&await grimoireRead('files',key))return;
    const task=engine.getDocument(grimoireDocumentOptions(bytes));let doc;
    try{doc=await task.promise;await grimoireSaveBook({...previous,key,name:file.name,page:Math.min(doc.numPages,Math.max(1,previous?.page||1)),totalPages:doc.numPages,updatedAt:Date.now(),size:file.size,cover:previous?.cover||await grimoireCover(doc)},file);}
    finally{try{if(doc)await doc.destroy();else await task.destroy();}catch(_){} }
}

function openGrimoireWorkspace(){
    const node=document.getElementById('grimoire-reader-workspace');
    if(node.parentElement!==document.body)document.body.appendChild(node);
    if(grimoireBodyOverflow===null)grimoireBodyOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';node.classList.remove('hidden');node.classList.add('rpg-reader-full');
}

async function closeGrimoireReader(){
    const node=document.getElementById('grimoire-reader-workspace');
    if(!node||node.classList.contains('hidden')||grimoireClosing||grimoireOpenBusy)return false;
    SoundFX.playClick();grimoireClosing=true;grimoireOpenBusy=true;document.getElementById('grimoire-reader-workspace').removeAttribute('aria-busy');
    const doc=grimoirePdfDoc,key=grimoireRecentKey,page=grimoireLastRenderedPage,total=grimoireTotalPages;
    ++grimoireRenderVersion;grimoireClearWarm();grimoireStopSlide();grimoireClearOpeningStatus();grimoireHasPage=false;grimoireReady=false;grimoireEndPreview();grimoireClearSelection();grimoireCancelText();
    grimoireShowControls(false);
    node.classList.add('hidden');node.classList.remove('rpg-reader-full');document.body.style.overflow=grimoireBodyOverflow??'';grimoireBodyOverflow=null;
    grimoirePdfDoc=null;grimoireRecentKey=null;
    try{if(grimoireRenderTask){const task=grimoireRenderTask;grimoireRenderTask=null;try{task.cancel();await task.promise;}catch(_){} }if(key)await grimoireSavePosition(key,page,total);}
    catch(err){grimoireStatus(grimoireT('Halaman terakhir gagal disimpan.','Last page could not be saved.','最終ページを保存できませんでした。'));}
    finally{try{await doc?.destroy();}catch(_){}const canvas=document.getElementById('grimoire-pdf-canvas');canvas.width=1;canvas.height=1;grimoireClosing=false;grimoireOpenBusy=false;document.getElementById('grimoire-empty-hint')?.classList.remove('hidden');await renderGrimoireRecent();}
    return true;
}

async function handleGrimoirePdfUpload(e) {
    const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length||grimoireOpenBusy)return;
    SoundFX.playClick();grimoireOpenBusy=true;grimoirePendingRemove=null;grimoireStatus('');
    const failed=[];let first=null,engineMessage='';
    grimoireSetOpeningStatus(grimoireT('Memuat PDF…','Loading PDFs…','PDFを読み込み中…'));
    try{
        for(const file of files){try{if(!first){await loadGrimoireFile(file,file.name,null,null);first=file;}else await cacheGrimoireFile(file);}catch(err){console.warn('PDF import:',err);engineMessage=grimoireEngineMessage(err)||engineMessage;failed.push(file.name);}}
        if(failed.length)grimoireStatus(engineMessage||grimoireT('Gagal membuka/menyimpan: ','Could not open/save: ','開く・保存できないファイル: ')+failed.join(', '));else if(grimoireRecentKey)grimoireStatus('');
    }finally{grimoireClearOpeningStatus();grimoireOpenBusy=false;await renderGrimoireRecent();}
}

async function loadGrimoireFile(file,name,key,meta){
    const engine=await ensureGrimoireEngine();
    const bytes=await file.arrayBuffer();
    if(!key){key=await grimoireFileKey(bytes);try{meta=await grimoireRead('books',key);}catch(_) {}}
    const loadingTask=engine.getDocument(grimoireDocumentOptions(bytes));
    let doc;
    try { doc=await loadingTask.promise; } catch(err){try{await loadingTask.destroy();}catch(_){}throw err;}
    // Switch only after parsing succeeds; cancel any obsolete rendering before replacing the document.
    ++grimoireRenderVersion;grimoireClearWarm();grimoireStopSlide();grimoireHasPage=false;
    grimoireDropCanvas(document.getElementById('grimoire-pdf-canvas'));
    grimoireReady=false;grimoireEndPreview();grimoireClearSelection();grimoireCancelText();
    if(grimoireRenderTask){try{grimoireRenderTask.cancel();await grimoireRenderTask.promise;}catch(_){} grimoireRenderTask=null;}
    const old=grimoirePdfDoc;grimoirePdfDoc=doc;if(old&&old!==doc){try{await old.destroy();}catch(_) {}}
    grimoireCurrentFileName=name;grimoireTotalPages=doc.numPages;grimoireRecentKey=null;
    grimoireCopyAllowed=true;
    try{const permissions=await doc.getPermissions();if(Array.isArray(permissions))grimoireCopyAllowed=permissions.includes(engine.PermissionFlag?.COPY??16);}catch(_){grimoireCopyAllowed=false;}
    const box=document.getElementById('grimoire-viewport');box.scrollTop=0;box.scrollLeft=0;
    const legacy=Object.hasOwn(ensureGrimoireBookmarks(),name)?ensureGrimoireBookmarks()[name]:null;
    const validLegacy=legacy&&legacy.totalPages===doc.numPages&&Number.isInteger(legacy.page)&&legacy.page>=1&&legacy.page<=doc.numPages;
    const saved=meta||(validLegacy?legacy:null);
    const marks=Array.isArray(meta?.marks)?meta.marks.filter(n=>Number.isInteger(n)&&n>=1&&n<=doc.numPages):[];
    if(!meta?.legacyBookmarkChecked&&!Array.isArray(meta?.marks)&&validLegacy){
        // Old bookmarks have only a title and page count. Do not guess between known duplicate titles.
        try{const books=await grimoireRead('books');if(!books.some(b=>b.key!==key&&b.name===name&&b.totalPages===doc.numPages))marks.push(legacy.page);}catch(_){}
    }
    grimoireActiveMeta={...(meta||{}),key,name,totalPages:doc.numPages,marks:[...new Set(marks)],legacyBookmarkChecked:true};
    grimoireCurrentPage=(saved&&Number.isInteger(saved.page)&&saved.page>=1&&saved.page<=doc.numPages)?saved.page:1;
    document.getElementById('grimoire-empty-hint').classList.add('hidden');
    openGrimoireWorkspace();
    grimoireFitMode="page";grimoireShowControls(false);
    grimoireLastRenderedPage=grimoireCurrentPage;
    document.getElementById('grimoire-file-title').textContent=name;
    await fitGrimoireWidth(true);
    try{
        const cover=meta?.cover||await grimoireCover(doc);
        await grimoireSaveBook({...grimoireActiveMeta,cover,size:file.size,page:grimoireCurrentPage,updatedAt:Date.now()},file);
        grimoireRecentKey=key;
    }catch(err){console.warn('PDF cache:',err);grimoireStatus(grimoireT('PDF terbuka, tetapi salinan tidak tersimpan. Penyimpanan mungkin penuh atau tidak tersedia.','PDF opened, but the copy could not be saved. Storage may be full or unavailable.','PDFは開きましたが保存できません。空き容量や保存機能を確認してください。'));}
}

function grimoireCanvasScale(width,height,dpr){
    if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('Invalid PDF page size');
    return Math.min(Math.max(1,Number(dpr)||1),4,5120/width,5120/height,Math.sqrt(grimoirePixelBudget()/width/height));
}

async function renderGrimoirePage(pageNum,anchor=null,animate=false) {
    if(!grimoirePdfDoc)return;
    const doc=grimoirePdfDoc,version=++grimoireRenderVersion,target=Math.max(1,Math.min(grimoireTotalPages,pageNum)),previous=grimoireLastRenderedPage;
    const workspace=document.getElementById('grimoire-reader-workspace'),box=document.getElementById('grimoire-viewport');
    const initial=!grimoireHasPage;let scratch=null,committed=false,loadingTimer;
    grimoireCurrentPage=target;grimoireReady=false;grimoireStopSlide();grimoireEndPreview();grimoireClearSelection();grimoireCancelText();grimoireTextHint('loading');
    document.querySelector('#r339-pdf-loading b').textContent=grimoireT('Memuat halaman…','Loading page…','ページを読み込み中…');
    workspace.setAttribute('aria-busy','true');workspace.classList.toggle('grimoire-initial-load',initial);workspace.classList.remove('grimoire-slow-page');
    if(!initial)loadingTimer=setTimeout(()=>{if(version===grimoireRenderVersion)workspace.classList.add('grimoire-slow-page');},500);
    try{
        if(grimoireRenderTask){const old=grimoireRenderTask;try{old.cancel();await old.promise;}catch(_){}if(grimoireRenderTask===old)grimoireRenderTask=null;}
        if(version!==grimoireRenderVersion)return;
        const warm=await grimoireTakeWarm(doc,target);scratch=warm?.canvas||null;
        if(version!==grimoireRenderVersion)return;
        const page=warm?.page||await doc.getPage(target);if(version!==grimoireRenderVersion)return;
        if(previous!==target&&!anchor&&Math.abs(grimoireScale-grimoireFitScale)<.015){grimoireFitScale=grimoireFitFor(box,page.getViewport({scale:1}));grimoireScale=grimoireFitScale;}
        const viewport=page.getViewport({scale:grimoireScale});
        if(!warm||Math.abs(warm.viewport.scale-viewport.scale)>.001){grimoireDropCanvas(scratch);const raster=grimoireStartRaster(page,viewport);scratch=raster.canvas;grimoireRenderTask=raster.task;await raster.task.promise;}
        if(version!==grimoireRenderVersion)return;
        grimoireRenderTask=null;
        grimoireSwapCanvas(scratch,viewport,animate&&!initial&&previous!==target?Math.sign(target-previous):0);committed=true;
        if(anchor)grimoireRestoreAnchor(anchor);else if(previous!==target||initial){box.scrollTop=0;box.scrollLeft=0;}
        grimoireHasPage=true;grimoireReady=true;grimoireLastRenderedPage=target;grimoireLastScale=grimoireScale;grimoireClearOpeningStatus();
        void grimoireRenderText(page,viewport,version);grimoireSyncPageControl(target);
        document.getElementById('grimoire-zoom-label').textContent=Math.round(grimoireScale*100)+'%';
        grimoireWarmNext(doc,target,version,target<previous?-1:1);
        if(grimoireRecentKey){try{await grimoireSavePosition(grimoireRecentKey,target,doc.numPages);}catch(_){grimoireStatus(grimoireT('Halaman terakhir gagal disimpan.','Last page could not be saved.','最終ページを保存できませんでした。'));}}
    }catch(err){if(version!==grimoireRenderVersion||err?.name==='RenderingCancelledException')return;grimoireCurrentPage=grimoireLastRenderedPage;grimoireScale=grimoireLastScale;grimoireReady=grimoireHasPage;grimoireSyncPageControl();console.warn('PDF render:',err);grimoireStatus(grimoireT('Halaman PDF gagal ditampilkan.','Could not render PDF page.','PDFページを表示できませんでした。'));if(grimoireOpenBusy)throw err;}
    finally{clearTimeout(loadingTimer);if(!committed)grimoireDropCanvas(scratch);if(version===grimoireRenderVersion){workspace.removeAttribute('aria-busy');workspace.classList.remove('grimoire-initial-load','grimoire-slow-page');}}
}

function grimoireSyncPageControl(page=grimoireLastRenderedPage){
    const field=document.getElementById('grimoire-page-number'),total=document.getElementById('grimoire-page-total');
    if(field){field.max=String(grimoireTotalPages);field.value=String(page);}
    if(total)total.textContent='/ '+grimoireTotalPages;
    grimoireReaderSync(page);
}

async function jumpGrimoirePage(){
    if(!grimoirePdfDoc||grimoireOpenBusy||grimoireClosing)return false;
    const field=document.getElementById('grimoire-page-number');
    const target=Number(field.value);
    if(!field.value.trim()||!Number.isInteger(target)||target<1||target>grimoireTotalPages){
        grimoireStatus(grimoireT('Masukkan halaman 1–','Enter a page from 1–','ページ番号を1〜')+grimoireTotalPages+grimoireT('.','.','の範囲で入力してください。'));
        return false;
    }
    field.blur();SoundFX.playClick();grimoireStatus('');
    if(target===grimoireCurrentPage&&grimoireReady)return true;
    await renderGrimoirePage(target);return grimoireReady&&grimoireLastRenderedPage===target;
}

async function changeGrimoirePage(delta,gesture=false) {
    if (!grimoirePdfDoc || grimoireOpenBusy || !grimoireReady) return;
    const target = grimoireCurrentPage + delta;
    if (target < 1 || target > grimoireTotalPages) return;
    if(!gesture)SoundFX.playClick();
    await renderGrimoirePage(target,null,true);
}

async function zoomGrimoire(delta) {
    if (!grimoirePdfDoc || grimoireOpenBusy) return;
    SoundFX.playClick();
    const next=grimoireBoundScale(+(grimoireScale+delta).toFixed(2));if(Math.abs(next-grimoireScale)<.001)return;
    const box=document.getElementById('grimoire-viewport'),rect=box.getBoundingClientRect();
    const anchor=grimoireAnchor(rect.left+rect.width/2,rect.top+rect.height/2);
    grimoireScale=next;await renderGrimoirePage(grimoireCurrentPage,anchor);
}

function grimoireFitFor(box,size){const css=getComputedStyle(box),w=Math.max(1,box.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)),h=Math.max(1,box.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom));return grimoireFitMode==="width"?w/size.width:Math.min(w/size.width,h/size.height);}

function grimoireFit(mode){grimoireFitMode=mode;return fitGrimoireWidth();}

async function fitGrimoireWidth(silent=false) {
    if (!grimoirePdfDoc || (grimoireOpenBusy && !silent)) return;
    if(!silent) SoundFX.playClick();
    const viewportBox = document.getElementById('grimoire-viewport');
    const doc=grimoirePdfDoc,target=grimoireCurrentPage,version=grimoireRenderVersion;
    const page = await doc.getPage(target);
    if(doc!==grimoirePdfDoc||target!==grimoireCurrentPage||version!==grimoireRenderVersion)return;
    const unscaled = page.getViewport({ scale: 1.0 });
    const css=viewportBox?getComputedStyle(viewportBox):null;
    const availWidth=Math.max(1,(viewportBox?.clientWidth||340)-(css?(parseFloat(css.paddingLeft)||0)+(parseFloat(css.paddingRight)||0):16));
    grimoireFitScale = grimoireFitFor(viewportBox,unscaled);
    grimoireScale = grimoireFitScale;
    await renderGrimoirePage(grimoireCurrentPage);
}

