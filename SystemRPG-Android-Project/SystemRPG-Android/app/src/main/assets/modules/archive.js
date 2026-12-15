function updateV6ArchiveHud() {
    const hud=document.getElementById('v6-mini-hud');
    if(!hud || typeof gameState==='undefined' || !gameState.player) return;
    const p=gameState.player;
    const val=Math.max(0,Math.floor(Number(p.gold)||0));
    const gold=document.getElementById('v6-archive-gold');
    if(gold) {gold.textContent=val>=1e6?(Math.floor(val/1e5)/10)+'M':val>=1e4?(Math.floor(val/1e2)/10)+'K':String(val);gold.title=String(val);}
    const streak=document.getElementById('v6-archive-streak');
    if(streak) streak.textContent=String(Math.max(0,Number(p.streak)||0));
    const shield=document.getElementById('v6-archive-shield');
    const shields=document.getElementById('v6-archive-shields');
    const count=Math.max(0,Number(p.shields)||0);
    if(shield) shield.classList.toggle('hidden',count<=0);
    if(shields) shields.textContent=String(count);
    const muted=typeof SoundFX!=='undefined'&&SoundFX.muted;
    const audio=document.getElementById('v6-archive-audio');
    if(audio) audio.textContent=muted?'🔇':'🔊';
    const settings=document.getElementById('v6-archive-settings');
    if(settings) settings.title=v6Text('Pengaturan','Settings','設定');
}

function openV6ArchiveSettings() {
    // The reading overlay covers the normal header (z-index:9000), so its
    // Settings modal must be stacked above it without closing the current book.
    const modal=document.getElementById('font-settings-modal');
    if(modal) modal.style.zIndex='9100';
    openFontSettingsModal(); // Existing audio and settings state, no clone.
}

function toggleV6ArchiveAudio() {
    toggleAudio();
    updateV6ArchiveHud();
}

function createKnowledgeArchive() {
 const JKEY='system_rpg_v6_journal', LKEY='system_rpg_v6_library';
 function v6Notice(message){
  let n=document.getElementById('v7-ui-toast');
  if(!n){n=document.createElement('div');n.id='v7-ui-toast';n.className='v7-ui-toast';n.setAttribute('role','status');n.setAttribute('aria-live','polite');document.body.appendChild(n);}
  n.textContent=message;clearTimeout(v6Notice.timer);v6Notice.timer=setTimeout(()=>n.remove(),3700);
 }
 function v6CategoryLabel(cat){const m={
  'Self Development':['Pengembangan Diri','Self Development','自己成長'],
  'Habits':['Kebiasaan','Habits','習慣'], 'Productivity':['Produktivitas','Productivity','生産性'],
  'Philosophy':['Filsafat','Philosophy','哲学'], 'Psychology':['Psikologi','Psychology','心理学'],
  'Communication & Social Intelligence':['Komunikasi & Kecerdasan Sosial','Communication & Social Intelligence','コミュニケーションと社会的知性'],'Finance':['Keuangan','Finance','お金']};const x=m[cat];return x?v7LibraryT(x[0],x[1],x[2]):cat;}

 function v7LibraryT(id,en,ja){const lang=v6UiLang();return lang==='en'?en:lang==='ja'?ja:id;}
 const read=(k,fallback)=>{try{const x=JSON.parse(localStorage.getItem(k));return x&&typeof x==='object'?x:fallback;}catch(e){return fallback;}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){v6Notice(v7LibraryT('Penyimpanan gagal. Periksa ruang penyimpanan atau izin aplikasi.','Could not save. Check storage space or permissions.','保存できませんでした。空き容量またはアプリの権限を確認してください。'));return false;}};
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const { articles, CHAPTERS, practicalIds, librarySources, libraryChapterSources } = createArchiveContent();
 function libraryReferences(id,idx){
   const entries=(libraryChapterSources[id]?.[idx]||[]).map(key=>librarySources[key]).filter(Boolean);
   if(!entries.length)return '';
   return `<details class="ec-reader-details" translate="no"><summary>${esc(v7LibraryT('Sumber & bacaan lanjutan','Sources & further reading','参考文献・関連資料'))}</summary>${entries.map(([name,url])=>`<p>${/^https?:\/\//i.test(url)?`<a href="${esc(url)}" target="${window.AndroidBridge?'_self':'_blank'}" rel="noopener noreferrer">${esc(name)} ↗</a>`:esc(name)}</p>`).join('')}</details>`;
 }
 const journalFields=[['good','Hal Baik Hari Ini','Apa yang membuatmu bersyukur atau senang?'],['improve','Refleksi Singkat','Apa yang ingin kamu perbaiki?'],['tomorrow','Harapan Besok','Satu hal yang ingin kamu usahakan besok']];
 let journalDate=null,articleId=null,filter='All',articleSave=null,readerImmersive=false,readerScrollTimer=0,readerClock=0;
 const ui=(id,en,ja)=>{const l=(typeof v6UiLang==='function'?v6UiLang():'id');return l==='en'?en:l==='ja'?ja:id;};
 function localizeOverlay(){
  const overlay=document.getElementById('v6-overlay');if(!overlay)return;
  const map={
   'HUNTER JOURNAL':['HUNTER JOURNAL','ハンター日記'], 'KNOWLEDGE LIBRARY':['KNOWLEDGE LIBRARY','知識ライブラリー'],
   'Jejak Perjalanan Hunter':['Hunter Journey Journal','ハンターの記録'],
   'Catatan pribadi, tersimpan hanya setelah kamu menekan Save Journal.':['Personal notes are saved only when you press Save Journal.','日記は「保存」を押した時だけ保存されます。'],
   'Hal Baik Hari Ini':['Good Things Today','今日のよかったこと'], 'Refleksi Singkat':['Short Reflection','短い振り返り'], 'Harapan Besok':['Tomorrow’s Intention','明日の目標'],
   'Apa yang membuatmu bersyukur atau senang?':['What made you grateful or happy?','感謝したことや嬉しかったことは？'],
   'Apa yang ingin kamu perbaiki?':['What would you like to improve?','改善したいことは？'],
   'Satu hal yang ingin kamu usahakan besok.':['One thing you want to work on tomorrow.','明日取り組みたいことを一つ。'],
   'Buka Library':['Open Library','ライブラリーを開く'], 'Buka Journal':['Open Journal','日記を開く'],
   'Simpan Jurnal':['Save Journal','日記を保存'], 'Save Journal':['Save Journal','日記を保存'],
   'Catatan':['Notes','メモ'], 'Sebelumnya':['Previous','前へ'], 'Berikutnya':['Next','次へ'],
   'Semua':['All','すべて'], 'Kembali':['Back','戻る'], 'Bab':['Chapter','章'], 'BAB':['CHAPTER','章'],
   'Knowledge Archive':['Knowledge Archive','知識アーカイブ'], 'Journal History':['Journal History','日記の履歴'],
   'Perubahan belum disimpan':['Unsaved changes','未保存の変更'],
  };
  const l=v6UiLang();const w=document.createTreeWalker(overlay,NodeFilter.SHOW_TEXT);
  let n;while((n=w.nextNode())){if(n.parentElement?.closest('.v6-article p, .v6-article .v6-chapter-text'))continue;
   const raw=n.textContent,trim=raw.trim();if(!trim)continue;
   const entry=map[trim]||Object.entries(map).find(([k])=>trim===k)?.[1];
   if(entry)n.textContent=raw.replace(trim,l==='en'?entry[0]:l==='ja'?entry[1]:trim);
  }
  overlay.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el=>{const val=el.getAttribute('placeholder');if(map[val])el.placeholder=l==='en'?map[val][0]:l==='ja'?map[val][1]:val;});
 }
 const body=()=>document.getElementById('v6-body');
 const date=()=>typeof getCurrentGameDateKey==='function'?getCurrentGameDateKey():new Date().toISOString().slice(0,10);
 function archiveScrollTop(){const overlay=document.getElementById('v6-overlay');if(overlay)overlay.scrollTop=0;if(body())body().scrollTop=0;}
 function updateReaderHeader(){
  const overlay=document.getElementById('v6-overlay'),backBtn=document.getElementById('v6-header-back'),closeBtn=document.getElementById('v6-header-close');
  overlay.classList.toggle('v6-reading',!!articleId);
  if(!articleId){clearInterval(readerClock);readerImmersive=false;overlay.classList.remove('ec-reader-immersive');document.getElementById('ec-reader-nav')?.remove();document.getElementById('ec-reader-controls')?.remove();document.getElementById('ec-reader-progress')?.remove();document.getElementById('ec-reader-toc')?.remove();body().onscroll=null;body().onclick=null;clearTimeout(readerScrollTimer);}

  if(backBtn){backBtn.textContent=articleId?ui('← Library','← Library','← ライブラリー'):ui('← Kembali','← Back','← 戻る');backBtn.setAttribute('aria-label',articleId?ui('Kembali ke Library','Back to Library','ライブラリーに戻る'):ui('Kembali','Back','戻る'));}
  if(closeBtn){closeBtn.hidden=!articleId;closeBtn.setAttribute('aria-label',ui('Tutup Library','Close Library','ライブラリーを閉じる'));closeBtn.title=closeBtn.getAttribute('aria-label');}
 }
 function saveArticleDraft(){return !articleId||!articleSave||articleSave();}
 function back(){const overlay=document.getElementById('v6-overlay');if(!overlay||overlay.classList.contains('hidden'))return false;if(articleId){if(readerImmersive){readerImmersive=false;overlay.classList.remove('ec-reader-immersive');return true;}const toc=document.getElementById('ec-reader-toc');if(toc&&!toc.hidden){toc.hidden=true;document.getElementById('ec-toc-toggle')?.setAttribute('aria-expanded','false');return true;}if(saveArticleDraft()){renderLibrary();archiveScrollTop();}return true;}if(window.V85Journal?.back?.())return true;close();return true;}
 function show(title){updateReaderHeader();document.getElementById('v6-heading').textContent=title;document.getElementById('v6-overlay').classList.remove('hidden');document.body.style.overflow='hidden';updateV6ArchiveHud();if(!window.V85Journal?.isActive())setTimeout(localizeOverlay,0);document.getElementById('v6-overlay').scrollTop=0;}
 function close(approved=false){if(!saveArticleDraft())return false;if(window.V85Journal?.isActive()){if(!V85Journal.close(()=>close(approved)))return false;}else if(journalDate && journalDirty && !approved){const day=journalDate;confirmDiscard().then(ok=>{if(ok&&journalDate===day&&!window.V85Journal?.isActive())close(true);});return false;} journalDate=null;articleId=null;articleSave=null;updateReaderHeader();document.getElementById('v6-overlay').classList.add('hidden');document.body.style.overflow='';return true;}
 const moods=[['Very Happy','🤩'],['Happy','😊'],['Neutral','😐'],['Sad','😔'],['Stressed','😣']];
 let journalDirty=false;
 async function confirmDiscard(){return !journalDirty || await SystemDialog.ask(ui('Perubahan jurnal belum disimpan. Buang perubahan?','Journal changes are unsaved. Discard changes?','日記の変更が保存されていません。破棄しますか？'));}
 function openJournal(){if(!saveArticleDraft())return;if(window.V85Journal){articleId=null;journalDate=null;V85Journal.open(date());show(ui('Jurnal Hunter','Hunter Journal','ハンター日記'));return;}journalDate=date();journalDirty=false;renderJournal();show('HUNTER JOURNAL');}
 function openJournalAt(day){if(!saveArticleDraft())return;if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return;if(window.V85Journal){articleId=null;journalDate=null;V85Journal.open(day);show(ui('Jurnal Hunter','Hunter Journal','ハンター日記'));return;}journalDate=day;journalDirty=false;renderJournal();show('HUNTER JOURNAL');}
 function renderJournal(){
  journalDirty=false;
  const records=read(JKEY,{}),data=records[journalDate]||{},dates=Object.keys(records).sort().reverse();
  const list=dates.map(d=>`<button type="button" class="v6-history-item" data-day="${esc(d)}"><strong>${esc(d)} · ${moods.find(m=>m[0]===records[d].mood)?.[1]||'📖'} ${esc(records[d].mood||'')}</strong><small>${esc((records[d].good||records[d].achievements||records[d].activities||'Baca jurnal lengkap').slice(0,90))}</small><span class="v6-muted">Buka seluruh isi jurnal →</span></button>`).join('');
  body().innerHTML=`<div class="v6-journal-hero"><span>✦ HUNTER CHRONICLE</span><h3>Jejak Perjalanan Hunter</h3><p>Catatan pribadi, tersimpan hanya setelah kamu menekan Save Journal.</p><div class="v6-journal-stats"><span>📅 ${dates.length} Hari Tercatat</span><span>✍️ Manual Save</span></div></div><div class="v6-card"><h3>📜 Journal Archive</h3><div class="v6-history-list">${list||'<p class="v6-muted">Belum ada jurnal tersimpan.</p>'}</div></div><div class="v6-card"><h3>📓 ${records[journalDate]?'Read / Edit Journal':'New Daily Record'}</h3><p class="v6-muted">Tanggal: ${esc(journalDate)} · Semua isi catatan lama ditampilkan lengkap di bawah.</p><label class="v6-field">Tanggal jurnal<input id="v6-journal-date" type="date" value="${esc(journalDate)}"></label><div class="v6-field">How are you feeling today?<div class="v6-moods">${moods.map(([m,e])=>`<button type="button" class="v6-mood ${data.mood===m?'selected':''}" data-mood="${esc(m)}"><span>${e}</span><small>${esc(m)}</small></button>`).join('')}</div><input type="hidden" id="v6-mood" value="${esc(data.mood||'')}"></div>${(data.activities||data.achievements)?`<div class="v6-card"><h3>📚 Catatan lama</h3>${data.activities?`<p>${esc(data.activities)}</p>`:''}${data.achievements?`<p>${esc(data.achievements)}</p>`:''}</div>`:''}${journalFields.map(([id,title,hint])=>`<label class="v6-field">${esc(title)}<textarea id="v6-${id}" placeholder="${esc(hint)}">${esc(data[id]||'')}</textarea></label>`).join('')}<button type="button" class="v6-next-day" id="v6-save-journal">💾 ${records[journalDate]?'Update Journal':'Save Journal'}</button><p id="v6-save-status" class="v6-muted">${records[journalDate]?'✓ Jurnal tersimpan · Ubah lalu tekan Update':'Belum disimpan'}</p></div>`;
  localizeOverlay();
  body().querySelectorAll('[data-day]').forEach(b=>b.onclick=async()=>{if(!await confirmDiscard())return;journalDate=b.dataset.day;renderJournal();body().querySelector('.v6-card:last-child')?.scrollIntoView({behavior:'smooth',block:'start'});});
  document.getElementById('v6-journal-date').onchange=async e=>{const value=e.target.value;if(!await confirmDiscard()){e.target.value=journalDate;return;}if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return;journalDate=value;renderJournal();};
  body().querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{document.getElementById('v6-mood').value=b.dataset.mood;body().querySelectorAll('[data-mood]').forEach(x=>x.classList.toggle('selected',x===b));markDirty();});
  journalFields.forEach(([id])=>document.getElementById('v6-'+id).oninput=markDirty);
  document.getElementById('v6-save-journal').onclick=saveJournal;
 }
 function markDirty(){journalDirty=true;document.getElementById('v6-save-status').textContent='● Perubahan belum disimpan';}
 function saveJournal(){
  const records=read(JKEY,{}),data={};['mood',...journalFields.map(x=>x[0])].forEach(id=>data[id]=document.getElementById('v6-'+id).value);
  records[journalDate]={...records[journalDate],...data,updatedAt:new Date().toISOString()};if(!write(JKEY,records))return;
  journalDirty=false;const active=date();let reward='';
  if(journalDate===active&&data.mood?.trim()&&data.good?.trim()&&data.tomorrow?.trim()){
   const ledger=read('system_rpg_v6_journal_rewards',{});
   if(!ledger[active]){ledger[active]=true;if(write('system_rpg_v6_journal_rewards',ledger)){addRewards(10,0,'WIS',5,true);saveState();reward=' · +10 EXP & +5 WIS XP';}}
  }
  renderJournal();document.getElementById('v6-save-status').textContent='✓ Journal saved'+reward;
  if(typeof renderHistory==='function')renderHistory();
 }
 function openLibrary(){if(!saveArticleDraft())return;if(window.V85Journal?.isActive()&&!V85Journal.close(openLibrary))return;articleId=null;filter='All';renderLibrary();show(v7LibraryT('Perpustakaan Pengetahuan','Knowledge Library','知識ライブラリー'));requestAnimationFrame(()=>{const overlay=document.getElementById('v6-overlay');if(overlay)overlay.scrollTop=0;const content=document.getElementById('v6-body');if(content)content.scrollTop=0;});}
 function completedChapters(p,n){
  // Older saves stored only a high-water mark, not individual completions.
  if(Array.isArray(p.completedChapters))return [...new Set(p.completedChapters.filter(i=>Number.isInteger(i)&&i>=0&&i<n))].sort((a,b)=>a-b);
  const count=p.read?n:Math.min(n,Math.max(0,Math.floor(Number(p.chapter)||0)));
  return Array.from({length:count},(_,i)=>i);
 }
 function bookmarkSvg(marked){return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="${marked?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>`;}
 function renderLibrary(){
  articleId=null;articleSave=null;updateReaderHeader();
  document.getElementById('v6-heading').textContent=v7LibraryT('Perpustakaan Pengetahuan','Knowledge Library','知識ライブラリー');
  const progress=read(LKEY,{}),cats=['All','__bookmarked',...new Set(articles.map(a=>a[2]))],label=(a,b,c)=>esc(v7LibraryT(a,b,c));
  const recentlyRead=articles.map(a=>({a,p:progress[a[0]]||{}})).filter(x=>x.p.updatedAt).sort((x,y)=>String(y.p.updatedAt).localeCompare(String(x.p.updatedAt)))[0];
  let continueBox='';
  if(recentlyRead){const {a,p}=recentlyRead,n=CHAPTERS[a[0]].length,done=completedChapters(p,n).length,idx=Math.min(n-1,Math.max(0,Math.floor(Number(p.currentChapter)||0)));continueBox=`<div class="v6-card v7-library-continue ec-compact-continue"><strong>${label('Lanjutkan membaca','Continue reading','続きを読む')}</strong><h3>${esc(a[1])}</h3><p class="v6-muted">${label('Bab','Chapter','第')} ${idx+1} / ${n}</p><div class="v6-progress"><span style="width:${done/n*100}%"></span></div><div class="ec-library-row"><span class="v6-muted">${done}/${n} ${label('bab selesai','chapters completed','章を読了')}</span><button type="button" class="v6-action" onclick="V6.openArticle('${a[0]}')">${label('Lanjut →','Resume →','続きを読む →')}</button></div></div>`;}
  const visible=articles.filter(a=>filter==='All'||(filter==='__bookmarked'?progress[a[0]]?.bookmark:a[2]===filter));
  body().innerHTML=continueBox+`<div class="ec-archive-heading"><h3>${label('Arsip Pengetahuan','Knowledge Archive','知識アーカイブ')}</h3><span class="v6-muted">${articles.length} ${label('bacaan','readings','冊')}</span></div><div class="v6-toolbar ec-library-filter"><select id="v6-category" aria-label="${label('Kategori bacaan','Reading category','カテゴリ')}">${cats.map(x=>`<option value="${esc(x)}" ${x===filter?'selected':''}>${esc(x==='All'?v7LibraryT('Semua Kategori','All Categories','すべてのカテゴリ'):x==='__bookmarked'?v7LibraryT('Ditandai','Bookmarked','しおり付き'):v6CategoryLabel(x))}</option>`).join('')}</select></div>${visible.length?'':`<p class="v6-muted">${label('Belum ada bacaan yang ditandai.','No bookmarked readings yet.','しおり付きの本はまだありません。')}</p>`}${visible.map(a=>{const p=progress[a[0]]||{},n=CHAPTERS[a[0]].length,done=completedChapters(p,n).length,ml=v6UiLang(),desc=ml==='id'?a[3]:(V6_CONTENT_LOCALES.metadata[a[0]]?.[ml==='ja'?1:0]||a[3]);return `<div class="v6-card ec-library-book"><div class="ec-library-row ec-book-heading"><h3>${esc(a[1])}${p.read?' ✓':''}</h3><button type="button" class="ec-book-mark" data-ec-bookmark="${esc(a[0])}" aria-pressed="${!!p.bookmark}" aria-label="${label('Tandai bacaan','Bookmark book','本のしおり')}">${bookmarkSvg(p.bookmark)}</button></div><p class="v6-muted">${esc(v6CategoryLabel(a[2]))} · ${n} ${label('bab','chapters','章')}</p><p>${esc(desc)}</p><div class="v6-progress"><span style="width:${done/n*100}%"></span></div><div class="ec-library-row"><span class="v6-muted">${done}/${n} ${label('bab selesai','chapters completed','章を読了')}</span><button class="v6-action" onclick="V6.openArticle('${a[0]}')">${p.updatedAt||done?label('Lanjutkan','Continue','続きを読む'):label('Mulai','Start reading','読み始める')} →</button></div></div>`}).join('')}`;
  localizeOverlay();
  document.getElementById('v6-category').onchange=e=>{filter=e.target.value;renderLibrary()};
  body().querySelectorAll('[data-ec-bookmark]').forEach(btn=>btn.onclick=()=>{SoundFX.playClick();const all=read(LKEY,{}),key=btn.dataset.ecBookmark,p=all[key]||{};all[key]={...p,bookmark:!p.bookmark};if(write(LKEY,all)){if(typeof r369SyncWidgetStats==='function')r369SyncWidgetStats();const overlay=document.getElementById('v6-overlay'),top=overlay.scrollTop,inner=body().scrollTop;renderLibrary();overlay.scrollTop=top;body().scrollTop=inner;}});
 }
 function openArticle(id,chapterOverride,preserveScroll=false){
  if(!saveArticleDraft())return;
  const overlay=document.getElementById('v6-overlay'),oldScroll=body().scrollTop;clearTimeout(readerScrollTimer);clearInterval(readerClock);
  const a=articles.find(x=>x[0]===id);if(!a)return;
  if(window.V85Journal?.isActive()&&!V85Journal.close(()=>openArticle(id,chapterOverride)))return;
  articleId=id;articleSave=null;const p=read(LKEY,{})[id]||{},chapters=(V6_CONTENT_LOCALES.chapters[id]?.[v6UiLang()]||CHAPTERS[id]),idx=Math.min(chapters.length-1,Math.max(0,Number(chapterOverride == null ? p.currentChapter : chapterOverride)||0)),c=chapters[idx];
  const completed=completedChapters(p,chapters.length);
  if(p.currentChapter!==idx||!p.updatedAt)updateArticle({currentChapter:idx});
  document.getElementById('v6-heading').textContent=v7LibraryT('Perpustakaan Pengetahuan','Knowledge Library','知識ライブラリー');
  const chapterMarks=Array.isArray(p.chapterMarks)?p.chapterMarks.filter(n=>Number.isInteger(n)&&n>=0&&n<chapters.length):[];
  const label=(id,en,ja)=>esc(v7LibraryT(id,en,ja));
  const inlineSources=id==='human-connection'?c.paragraphs.filter(x=>/^(Sumber:|Source:|出典：)/.test(x)):[],mainParagraphs=c.paragraphs.filter(x=>!inlineSources.includes(x));
  const inlineSourceBlock=inlineSources.length?`<details class="ec-reader-details" translate="no"><summary>${label('Sumber & bacaan lanjutan','Sources & further reading','参考文献・関連資料')}</summary>${inlineSources.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:'';
  body().innerHTML=`<div class="v6-card v6-article ec-reader-article"><p class="v6-muted">${esc(v6CategoryLabel(a[2]))} · ${label('BAB','CHAPTER','第')} ${idx+1} / ${chapters.length}</p><h4 class="v6-chapter-text" translate="no">${esc(c.title)}</h4>${mainParagraphs.map(x=>`<p class="v6-chapter-text" lang="${v6UiLang()}" translate="no">${esc(x)}</p>`).join('')}<p id="ec-reading-end" class="ec-reading-status" role="status">${completed.includes(idx)?label('✓ Bab selesai','✓ Chapter completed','✓ 読了済み'):label('Akhir bab','End of chapter','章の終わり')}</p>${libraryReferences(id,idx)}${inlineSourceBlock}<details class="ec-reader-details"><summary>${label('Catatan pribadi','Personal notes','個人メモ')}</summary><label class="v6-field"><textarea translate="no" id="v6-notes" aria-label="${label('Catatan pribadi','Personal notes','個人メモ')}" placeholder="${label('Catat hal yang kamu pelajari...','Write down what you learned...','学んだことをメモしましょう...')}">${esc(p.chapterNotes?.[idx]||'')}</textarea></label><div class="v6-toolbar"><button id="v6-note-save">${label('Simpan catatan','Save note','メモを保存')}</button><button id="v6-note-journal">${label('Ke Journal','Send to Journal','日記に追加')}</button></div>${p.notes?`<details><summary>${label('Catatan umum buku (lama)','General book note (previous)','本全体のメモ（以前の記録）')}</summary><p class="v6-chapter-text" translate="no">${esc(p.notes)}</p></details>`:''}</details><p class="v6-muted ec-reading-count">${completed.length} / ${chapters.length} ${label('bab selesai','chapters completed','章を読了')}</p></div>`;
  localizeOverlay();
  document.getElementById('ec-reader-nav')?.remove();document.getElementById('ec-reader-controls')?.remove();document.getElementById('ec-reader-progress')?.remove();document.getElementById('ec-reader-toc')?.remove();
  const nav=document.createElement('div');nav.id='ec-reader-nav';nav.setAttribute('role','navigation');nav.setAttribute('aria-label',v7LibraryT('Navigasi bab','Chapter navigation','章の移動'));nav.innerHTML=`<button type="button" id="v6-prev" ${idx===0?'disabled':''}>← ${label('Sebelumnya','Prev','前へ')}</button><button type="button" id="ec-toc-toggle" aria-expanded="false" aria-label="${label('Daftar isi & penanda baca','Contents & reading marker','目次・読書位置のしおり')}" title="${label('Daftar isi & penanda baca','Contents & reading marker','目次・読書位置のしおり')}">☷ ${idx+1} / ${chapters.length}</button><button type="button" id="v6-next" ${idx===chapters.length-1?'disabled':''}>${label('Berikutnya','Next','次へ')} →</button>`;overlay.querySelector('.v6-panel').append(nav);
  const toc=document.createElement('section');toc.id='ec-reader-toc';toc.hidden=true;toc.innerHTML=`<strong>${label('Daftar isi & penanda baca','Contents & reading marker','目次・読書位置のしおり')}</strong><div class="r365-reader-marker-tools"><button type="button" id="r365-mark-paragraph">${label('Tandai paragraf saat ini','Mark current paragraph','現在の段落にしおり')}</button><button type="button" id="r365-jump-paragraph" hidden>${label('Ke paragraf ditandai','Go to marked paragraph','しおりの段落へ')}</button><button type="button" id="r365-clear-paragraph" hidden>${label('Hapus penanda paragraf','Remove paragraph marker','段落のしおりを削除')}</button></div>${chapters.map((chapter,n)=>`<button type="button" data-chapter="${n}" ${n===idx?'aria-current="true"':''}>${n+1}. ${esc(chapter.title)} ${chapterMarks.includes(n)?bookmarkSvg(true):''} ${completed.includes(n)?'✓':''}</button>`).join('')}`;nav.before(toc);
  const controls=document.createElement('span');controls.id='ec-reader-controls';controls.innerHTML=`<button type="button" id="v7-bookmark-chapter" aria-pressed="${chapterMarks.includes(idx)}" aria-label="${label('Tandai bab ini','Bookmark this chapter','この章を保存')}">${bookmarkSvg(chapterMarks.includes(idx))}</button><button type="button" id="ec-immersive" aria-label="${label('Layar penuh','Immersive reading','全画面読書')}">⛶</button>`;document.getElementById('v6-mini-hud').before(controls);const progress=document.createElement('progress');progress.id='ec-reader-progress';progress.max=chapters.length;progress.value=completed.length;progress.setAttribute('aria-label',v7LibraryT('Bab selesai','Chapters completed','読了した章'));overlay.querySelector('.v6-panel-header').append(progress);
  const go=n=>{if(n===idx){toc.hidden=true;document.getElementById('ec-toc-toggle').setAttribute('aria-expanded','false');return;}SoundFX.playClick();openArticle(id,n);};
  document.getElementById('v6-prev').onclick=()=>go(idx-1);document.getElementById('v6-next').onclick=()=>go(idx+1);
  document.getElementById('ec-toc-toggle').onclick=e=>{SoundFX.playClick();toc.hidden=!toc.hidden;e.currentTarget.setAttribute('aria-expanded',String(!toc.hidden));};
  toc.querySelectorAll('[data-chapter]').forEach(btn=>btn.onclick=()=>go(Number(btn.dataset.chapter)));
  document.getElementById('ec-immersive').onclick=()=>{SoundFX.playClick();toc.hidden=true;document.getElementById('ec-toc-toggle').setAttribute('aria-expanded','false');readerImmersive=true;overlay.classList.add('ec-reader-immersive');};
  body().onclick=e=>{if(readerImmersive&&!e.target.closest('a,button,textarea,input,summary')&&!window.getSelection()?.toString()){readerImmersive=false;overlay.classList.remove('ec-reader-immersive');}};
  // Paragraph anchors supplement, rather than replace, legacy pixel positions.
  const readerLang=v6UiLang(),markKey=`${idx}:${readerLang}`;
  const paragraphs=[...body().querySelectorAll('.ec-reader-article > p.v6-chapter-text')];
  const paragraphAtTop=(forMarker=false)=>{
   const top=body().getBoundingClientRect().top+12;
   if(!forMarker&&paragraphs[0]&&paragraphs[0].getBoundingClientRect().top>top)return null;
   const index=paragraphs.findIndex(el=>el.getBoundingClientRect().bottom>top);
   if(index<0)return null;
   const rect=paragraphs[index].getBoundingClientRect();
   return {index,fraction:Math.round(Math.max(0,Math.min(1,(top-rect.top)/Math.max(1,rect.height)))*1000)/1000,lang:readerLang};
  };
  const validAnchor=a=>!!a&&a.lang===readerLang&&Number.isInteger(a.index)&&a.index>=0&&a.index<paragraphs.length&&Number.isFinite(a.fraction)&&a.fraction>=0&&a.fraction<=1;
  const scrollToAnchor=a=>{
   if(!validAnchor(a))return false;
   const rect=paragraphs[a.index].getBoundingClientRect();
   body().scrollTop+=rect.top-body().getBoundingClientRect().top+a.fraction*rect.height-12;
   return true;
  };
  const currentMark=()=>read(LKEY,{})[id]?.paragraphMarks?.[markKey];
  const markBtn=document.getElementById('r365-mark-paragraph'),jumpBtn=document.getElementById('r365-jump-paragraph'),clearBtn=document.getElementById('r365-clear-paragraph');
  const refreshMarker=()=>{
   const mark=currentMark(),valid=validAnchor(mark);
   paragraphs.forEach((el,n)=>{const active=valid&&n===mark.index;el.classList.toggle('r365-marked-paragraph',active);if(active)el.setAttribute('data-reading-marker',v7LibraryT('Paragraf ditandai','Marked paragraph','しおり付き段落'));else el.removeAttribute('data-reading-marker');});
   jumpBtn.hidden=clearBtn.hidden=!valid;
  };
  const closeToc=()=>{toc.hidden=true;document.getElementById('ec-toc-toggle').setAttribute('aria-expanded','false');};
  const markParagraph=anchor=>{if(!anchor){v6Notice(v7LibraryT('Gulir ke paragraf yang ingin ditandai','Scroll to the paragraph you want to mark','しおりを付ける段落までスクロールしてください'));return;}
   const latest=read(LKEY,{})[id]||{};
   if(updateArticle({paragraphMarks:{...latest.paragraphMarks,[markKey]:{...anchor,fraction:0}}})){refreshMarker();closeToc();v6Notice(v7LibraryT('Paragraf ditandai','Paragraph marked','段落にしおりを付けました'));}
  };
  markBtn.onclick=()=>markParagraph(paragraphAtTop(true));
  let pressTimer=0,press=null,markerDialog=false;
  const cancelPress=()=>{clearTimeout(pressTimer);pressTimer=0;press=null;};
  const chooseParagraph=async(el,index)=>{
   if(markerDialog||window.getSelection()?.toString()||readerImmersive||!el.isConnected)return;
   markerDialog=true;cancelPress();
   try{const anchor={index,fraction:0,lang:readerLang},marked=validAnchor(currentMark())&&currentMark().index===index;
    const ok=await SystemDialog.ask(marked?v7LibraryT('Hapus penanda paragraf ini?','Remove this paragraph marker?','この段落のしおりを削除しますか？'):v7LibraryT('Tandai paragraf ini?','Bookmark this paragraph?','この段落にしおりを付けますか？'),{title:v7LibraryT('Penanda baca','Reading marker','読書のしおり')});
    if(!ok||!el.isConnected||articleId!==id||readerLang!==v6UiLang())return;
    if(marked)clearBtn.click();else markParagraph(anchor);
   }finally{markerDialog=false;}
  };
  paragraphs.forEach((el,index)=>{
   el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0){cancelPress();return;}if(e.pointerType==='mouse')return;cancelPress();press={id:e.pointerId,x:e.clientX,y:e.clientY};pressTimer=setTimeout(()=>chooseParagraph(el,index),600);});
   el.addEventListener('pointermove',e=>{if(press&&(press.id!==e.pointerId||Math.hypot(e.clientX-press.x,e.clientY-press.y)>10))cancelPress();});
   for(const ev of ['pointerup','pointercancel','pointerleave'])el.addEventListener(ev,cancelPress);
   el.addEventListener('contextmenu',e=>{if(window.getSelection()?.toString()||readerImmersive)return;e.preventDefault();chooseParagraph(el,index);});
  });
  const pick=document.createElement('details');pick.className='r369-paragraph-pick';const pickTitle=document.createElement('summary');pickTitle.textContent=v7LibraryT('Pilih paragraf','Choose paragraph','段落を選択');pick.append(pickTitle);
  paragraphs.forEach((el,index)=>{const b=document.createElement('button');b.type='button';b.textContent=`${index+1}. ${el.textContent.slice(0,90)}${el.textContent.length>90?'…':''}`;b.onclick=()=>chooseParagraph(el,index);pick.append(b);});
  toc.querySelector('.r365-reader-marker-tools').append(pick);

  jumpBtn.onclick=()=>{if(scrollToAnchor(currentMark())){closeToc();savePosition();}};
  clearBtn.onclick=()=>{const latest=read(LKEY,{})[id]||{},marks={...latest.paragraphMarks};delete marks[markKey];if(updateArticle({paragraphMarks:marks})){refreshMarker();v6Notice(v7LibraryT('Penanda dihapus','Marker removed','しおりを削除しました'));}};
  refreshMarker();
  const noteInput=document.getElementById('v6-notes');
  const saveNote=()=>{const latest=read(LKEY,{})[id]||{},value=noteInput.value;if((latest.chapterNotes?.[idx]||'')===value)return true;return updateArticle({chapterNotes:{...latest.chapterNotes,[idx]:value}});};
  const savePosition=()=>{if(articleId!==id||document.getElementById('ec-reader-nav')!==nav||!overlay.classList.contains('v6-reading'))return true;const latest=read(LKEY,{})[id]||{},pos=Math.max(0,Math.round(body().scrollTop)),anchor=pos>0?paragraphAtTop():null;if((latest.readerPositions?.[idx]||0)===pos&&JSON.stringify(latest.readerAnchors?.[idx]||null)===JSON.stringify(anchor))return true;return updateArticle({readerPositions:{...latest.readerPositions,[idx]:pos},readerAnchors:{...latest.readerAnchors,[idx]:anchor}});};
  articleSave=()=>{clearTimeout(readerScrollTimer);return saveNote()&&savePosition()&&persistReadingTime();};noteInput.onchange=saveNote;
  body().onscroll=()=>{clearTimeout(readerScrollTimer);readerScrollTimer=setTimeout(savePosition,350);};
  document.getElementById('v6-note-save').onclick=()=>{if(saveNote())v6Notice(v7LibraryT('Catatan tersimpan','Note saved','メモを保存しました'));};
  document.getElementById('v6-note-journal').onclick=()=>{const text=noteInput.value.trim();if(!text){v6Notice(v7LibraryT('Tulis catatan terlebih dahulu','Write a note first','先にメモを書いてください'));return;}if(!saveNote())return;const result=window.V85Journal?.addReadingReflection?.({bookId:id,chapter:idx,book:a[1],title:c.title,text});v6Notice(result==='duplicate'?v7LibraryT('Catatan ini sudah ada di Journal hari ini','This note is already in today’s Journal','このメモは今日の日記にあります'):result===true?v7LibraryT('Catatan ditambahkan ke Journal hari ini','Note added to today’s Journal','今日の日記に追加しました'):v7LibraryT('Gagal menambahkan catatan ke Journal','Could not add note to Journal','日記に追加できませんでした'));};
  const contentText=mainParagraphs.join(' '),lang=v6UiLang();
  const required=Math.max(8,Math.min(120,Math.ceil(lang==='ja'?contentText.replace(/\s/g,'').length/15:contentText.trim().split(/\s+/).length/10)));
  let activeSeconds=Math.min(required,Math.max(0,Number(p.readingSeconds?.[idx])||0)),savedSeconds=activeSeconds,lastTick=performance.now(),wasActive=false;
  const persistReadingTime=()=>{if(Math.floor(activeSeconds)===Math.floor(savedSeconds))return true;const latest=read(LKEY,{})[id]||{};if(articleId!==id)return true;if(!updateArticle({readingSeconds:{...latest.readingSeconds,[idx]:Math.floor(activeSeconds)}}))return false;savedSeconds=activeSeconds;return true;};
  const completeReading=()=>{
   if(completedChapters(read(LKEY,{})[id]||{},chapters.length).includes(idx)||!saveNote())return;
   const latest=read(LKEY,{})[id]||{},done=[...new Set([...completedChapters(latest,chapters.length),idx])].sort((a,b)=>a-b),next=done.length,finished=next===chapters.length;
   const destination=idx;
   if(!updateArticle({completedChapters:done,chapter:next,currentChapter:destination,percent:Math.round(next/chapters.length*100),read:!!latest.read||finished}))return;
   if(finished&&!latest.read){const key=date(),ledger=read('system_rpg_v6_read_rewards',{}),today=ledger[key]||[];if(!practicalIds.has(id)&&!today.includes(id)&&today.length<2){today.push(id);ledger[key]=today;if(write('system_rpg_v6_read_rewards',ledger)){addRewards(5,0,'INT',5,true);saveState();spawnFloatingReward('📖 +5 EXP & +5 INT XP');}}}
   clearInterval(readerClock);progress.value=done.length;const status=document.getElementById('ec-reading-end');status.textContent=v7LibraryT('✓ Bab selesai','✓ Chapter completed','✓ 読了済み');status.classList.add('is-complete');document.querySelector('.ec-reading-count').textContent=`${done.length} / ${chapters.length} ${v7LibraryT('bab selesai','chapters completed','章を読了')}`;const tocButton=toc.querySelector(`[data-chapter="${idx}"]`);if(tocButton)tocButton.textContent+=' ✓';
  };
  const tickReading=()=>{const now=performance.now(),delta=Math.min(1.25,Math.max(0,(now-lastTick)/1000));lastTick=now;
   if(articleId!==id||document.getElementById('ec-reader-nav')!==nav){clearInterval(readerClock);return;}
   const marker=document.getElementById('ec-reading-end');if(!marker)return;
   const settings=document.getElementById('font-settings-modal'),active=!document.hidden&&document.hasFocus()&&!overlay.classList.contains('hidden')&&overlay.classList.contains('v6-reading')&&toc.hidden&&(!settings||settings.getClientRects().length===0)&&!document.activeElement?.matches('textarea,input,select');
   if(active&&wasActive)activeSeconds=Math.min(required,activeSeconds+delta);wasActive=active;
   if(activeSeconds-savedSeconds>=5)persistReadingTime();
   const r=marker.getBoundingClientRect(),b=body().getBoundingClientRect();
   if(active&&activeSeconds>=required&&r.top>=b.top-2&&r.bottom<=b.bottom+2){persistReadingTime();completeReading();}
  };
  if(!completed.includes(idx))readerClock=setInterval(tickReading,1000);else document.getElementById('ec-reading-end').classList.add('is-complete');
  document.getElementById('v7-bookmark-chapter').onclick=e=>{
   SoundFX.playClick();const current=read(LKEY,{})[id]||{},marks=new Set(Array.isArray(current.chapterMarks)?current.chapterMarks:[]);
   if(marks.has(idx))marks.delete(idx);else marks.add(idx);
   if(saveNote()&&updateArticle({chapterMarks:[...marks].sort((a,b)=>a-b),currentChapter:idx})){e.currentTarget.innerHTML=bookmarkSvg(marks.has(idx));e.currentTarget.setAttribute('aria-pressed',String(marks.has(idx)));const row=toc.querySelector(`[data-chapter="${idx}"]`);if(row)row.innerHTML=`${idx+1}. ${esc(c.title)} ${marks.has(idx)?bookmarkSvg(true):''} ${completedChapters(read(LKEY,{})[id]||{},chapters.length).includes(idx)?'✓':''}`;}
  };
  updateReaderHeader();document.getElementById('v6-heading').textContent=a[1];
  const resume=preserveScroll?oldScroll:Math.max(0,Number(p.readerPositions?.[idx])||0);
  // Always restore previously visited chapters, including explicit TOC/Prev/Next routes.
  const restorePosition=()=>{body().scrollTop=resume;if(!preserveScroll&&resume>0&&validAnchor(p.readerAnchors?.[idx]))scrollToAnchor(p.readerAnchors[idx]);};
  restorePosition();requestAnimationFrame(()=>{if(articleId===id&&document.getElementById('ec-reader-nav')===nav)restorePosition();});

 }
 function updateArticle(patch){const all=read(LKEY,{});all[articleId]={...all[articleId],...patch,updatedAt:new Date().toISOString()};return write(LKEY,all);}
 window.addEventListener('pagehide',()=>saveArticleDraft());document.addEventListener('visibilitychange',()=>{if(document.hidden)saveArticleDraft();});
 return {openJournal,openJournalAt,openLibrary,openArticle,close,back,refreshLanguage:()=>{if(document.getElementById('v6-overlay')?.classList.contains('hidden'))return;if(window.V85Journal?.isActive()){V85Journal.render();document.getElementById('v6-heading').textContent=ui('Jurnal Hunter','Hunter Journal','ハンター日記');return;}if(articleId){openArticle(articleId,undefined,true);}else if(document.getElementById('v6-category')){renderLibrary();}else{localizeOverlay();}}};
}
