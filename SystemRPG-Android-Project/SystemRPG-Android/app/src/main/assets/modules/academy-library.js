/* SYSTEM RPG V8.9 — Academy: separate learning records, no gameplay rewards. */
(function(){
  'use strict';
const $=id=>document.getElementById(id),
    t=(i,e,j)=>v6Text(i,e,j),
    esc=V8Core.esc,
    L=(i,e,j)=>esc(t(i,e,j)),
    date=()=>formatDateKey(new Date());
const data=window.V89Kanji, root=$('v89-academy-panel'),nav=$('v89-academy-nav'),study=$('v89-study');
if(!root||!nav||!study)return;
let mode='study',
    lang='jp',
    kind='mc',
    count=10,
    onlyMissed=false,
    direction='forward',
    session=null,
    kanji=null,
    kanjiQueue=[],
    revealed=true,
    drawn=[],
    drawing=null,
    animToken=0,
    notice='',
    reviewMode=false,
    listenVoice=null,
    hintMode='ask',
    hintShown=false,
    tier='N5',
    challengeType='mixed',
    reviewRewardText='',
    reviewStarted=0,
    reviewOwner=null,
    unlockedNow=false;
const intervals=[1,2,4,7,14,30];
let learningMode=false,learnCheck=false,sessionSummary=null,trainingStats=null,dialogOpen=false,paused=false;
const activeSession=()=>!!(isQuiz()&&session&&!session.finished&&session.owner===gameState || mode==='kanji'&&(learningMode||reviewMode)&&kanji&&reviewOwner===gameState);
const weakRecord=r=>r?.challengeMiss===true||!!(r?.first&&(r.lastRating==='bad'||r.lastRating==='hard'||r.initialRecall===false));
function readingMode(){
    return state().readingMode==='kana'?'kana':'romaji';
  }
function beginTraining(type,total){
    sessionSummary=null;
    trainingStats={type,total,done:0,correct:0,weak:[]};
  }
function noteTraining(k,ok){
    if(!trainingStats)return;
    trainingStats.done++;
    if(ok)trainingStats.correct++;else trainingStats.weak.push(k.char);
  }
function completeTraining(){
    if(trainingStats){
      sessionSummary=trainingStats;
      trainingStats=null;
    }
  }
function kanjiDialog(title,message,ask=true,acceptLabel=null){
    return new Promise(resolve=>{
      if(dialogOpen){
        resolve(false);
        return;
      }
      dialogOpen=true;
      const owner=gameState,previous=document.activeElement,el=document.createElement('div');
      el.className='v8-overlay v92-dialog-overlay';
      el.setAttribute('role','dialog');
      el.setAttribute('aria-modal','true');
      el.setAttribute('aria-label',title);
      el.innerHTML=`<section class="v8-dialog v92-dialog"><div class="v8-dialog-head"><strong>◇ ${esc(title)}</strong></div><div class="v8-dialog-body"><p>${esc(message)}</p><div class="v92-dialog-actions">${ask?`<button type="button" data-no>${L('Batal','Cancel','キャンセル')}</button>`:''}<button type="button" data-yes>${esc(acceptLabel||(ask?L('Lanjut','Continue','続ける'):L('Dimengerti','OK','了解')))}</button></div></div></section>`;
      const finish=ok=>{
        el.remove();
        dialogOpen=false;
        previous?.focus?.();
        try{
          SoundFX.playClick();
        }catch(_){}
        resolve(ok&&owner===gameState);
      };
      el.querySelector('[data-no]')?.addEventListener('click',()=>finish(false));
      el.querySelector('[data-yes]').addEventListener('click',()=>finish(true));
      el.addEventListener('keydown',e=>{
        if(e.key==='Escape'){
          e.preventDefault();
          finish(false);
        }
        if(e.key==='Tab'){
          const buttons=[...el.querySelectorAll('button')];
          if(buttons.length===1||e.shiftKey&&document.activeElement===buttons[0]||!e.shiftKey&&document.activeElement===buttons.at(-1)){
            e.preventDefault();
            (e.shiftKey?buttons.at(-1):buttons[0]).focus();
          }
        }
      });
      document.body.append(el);
      el.querySelector('[data-yes]').focus();
    });
  }
function summaryPanel(){
    if(!sessionSummary)return '';
    const a=sessionSummary;
    return `<section class="v92-summary"><h4>🏆 ${L('Latihan selesai','Training complete','学習完了')}</h4><div class="v89-stats"><div>${L('Dilatih','Practised','練習数')}<b>${a.done}/${a.total}</b></div><div>${L('Ingat / benar','Recalled / correct','正解・記憶')}<b>${a.correct}</b></div><div>${L('Perlu latihan','Needs practice','要練習')}<b>${a.weak.length}</b></div></div>${a.type==='review'?button(L('Review berikutnya','Next review','次の復習'),'r363-next-review'):''}${a.weak.length?`<p>${esc(a.weak.join(' ・ '))}</p>${button(L('Latih Kanji sulit','Practise weak kanji','苦手な漢字を練習'),'kanji-weak')}`:''}</section>`;
  }
function ratingButtons(r){
    return `<div class="v92-rating"><p>${L('Seberapa baik kamu mengingatnya sebelum melihat jawaban?','How well did you recall it before revealing?','答えを見る前にどの程度思い出せましたか？')}</p><div class="v92-rating-grid">${[['bad','×',L('Tidak tahu','Again','不明'),L('Tidak ingat sama sekali','Could not recall','思い出せない')],['hard','△',L('Sulit','Hard','難しい'),L('Ingat sebagian / ragu','Partial or unsure','一部のみ・不確か')],['good','✓',L('Ingat','Good','覚えた'),L('Ingat arti dan satu bacaan','Meaning and one reading','意味と読みを思い出せた')],['easy','ϟ',L('Mudah','Easy','簡単'),L('Langsung ingat tanpa ragu','Immediate recall','すぐ思い出せた')]].map(([type,icon,label,desc])=>button(`<span class="v92-rating-icon">${icon}</span><strong>${label}</strong><small>${desc}</small><span class="v92-rating-next">${L('Review','Review','復習')} · ${nextRating(r,type).days} ${L('hari lagi','days','日後')}</span>`,'kanji-'+type,`class="v92-rate-${type}"`)).join('')}</div></div>`;
  }

const dailyGoal=()=>[3,5,10,15].includes(Number(state().dailyGoal))?Number(state().dailyGoal):5;
const freshList=()=>data.filter(k=>k.tier===tier&&!krecord(k).first).slice(0,Math.max(0,dailyGoal()-newToday()));
const oldList=()=>data.filter(k=>krecord(k).first&&due(k)).sort((a,b)=>Number(weakRecord(krecord(b)))-Number(weakRecord(krecord(a)))||String(krecord(a).due||'').localeCompare(String(krecord(b).due||'')));
const nextRating=(r,type)=>{
    const level=Math.min(6,Math.max(0,Number(r.level)||0));
    return type==='easy'?{level:Math.min(6,level+2),days:intervals[Math.min(5,level+1)]}:type==='good'?{level:Math.min(6,level+1),days:intervals[Math.min(5,level)]}:type==='hard'?{level:Math.max(0,level-1),days:1}:{level:0,days:1};
  };
function learnCurrent(){
    if(!learningMode||!kanji||learnCheck||krecord(kanji).first||newToday()>=dailyGoal())return;
    learnCheck=true;
    revealed=false;
    drawn=[];
    render();
  }
function finishLearnCheck(ok){
    if(!learnCheck||!kanji||krecord(kanji).first||newToday()>=dailyGoal())return;
    if(!commit(s=>{
      const r=obj(s.kanji[kanji.char]);
      s.kanji[kanji.char]={...r,first:date(),level:0,due:addDays(date(),1),reviews:Number(r.reviews)||0,last:date(),initialRecall:ok};
    })){
      render();
      return;
    }
    noteTraining(kanji,ok);
    sound(ok?'good':'bad');
    notice=(ok?t('Benar!','Correct!','正解！'):t('Jawaban: ','Answer: ','答え：'))+' '+kanji.char+' · '+t(kanji.id,kanji.en,kanji.ja);
    learnCheck=false;
    kanjiQueue=kanjiQueue.filter(k=>k!==kanji);
    kanji=kanjiQueue[0]||null;
    revealed=true;
    if(!kanji){
      learningMode=false;
      completeTraining();
      notice+=' · '+t('Belajar baru selesai. Review mulai besok.','New learning complete. Review starts tomorrow.','新規学習完了。復習は明日から。');
      if(!freshList().length&&!oldList().length){
        reviewRewardText=reward('review',1,0);
        reviewOwner=gameState;
      }
      if(!/^\+/.test(reviewRewardText||''))sound('done');
    }
    render();
  }
const isChallenge=()=>mode==='challenge',isQuiz=()=>mode==='quiz'||isChallenge();
function sound(which){
    SoundFX.playAcademyFeedback?.(which);
  }
function mastered(r){
    return Number(r?.level)>=6&&r?.proof?.meaning?.correct===true&&r?.proof?.reading?.correct===true&&new Set([...(r.proof.meaning.days||[]),...(r.proof.reading.days||[])]).size>=2;
  }
function stage(r){
    return !r.first?t('Baru','New','新規'):mastered(r)?t('Dikuasai','Mastered','習得済み'):r.level>=4?t('Mahir (uji bacaan & arti)','Proficient (test reading & meaning)','上級（読み・意味のテスト）'):r.level>=2?t('Familiar','Familiar','定着中'):t('Belajar','Learning','学習中');
  }
// Grant through the existing reward pipeline, persisting the daily counter in the same save.
function reward(type,total,correct){
    const day=date(),old=state().rewards?.[day]||{},isReview=type==='review';
    if(!total||(!isReview&&total<10))return t('Latihan selesai · belum memenuhi syarat reward.','Practice complete · reward criteria not met.','練習完了・報酬条件未達成。');
    if((Number(old[isReview?'review':'quiz'])||0)>=(isReview?1:2))return t('Batas reward harian tercapai. Latihan tetap bebas.','Daily reward limit reached. Keep practising.','本日の報酬上限に達しました。練習は自由です。');
    if(V8Core.batch)return t('Simpan belum tersedia.','Save unavailable.','保存できません。');
    const snapshot=JSON.parse(JSON.stringify(gameState));
    let ok=false;
    try{
      const r=addRewards(10,isReview?0:correct/total>=.8?10:0,isReview||correct===total?'INT':null,5,true,()=>{
        const a=state();
        const prev=obj(a.rewards);
        const row=obj(prev[day]);
        a.rewards={...prev,[day]:{...row,[isReview?'review':'quiz']:(Number(row[isReview?'review':'quiz'])||0)+1}};
        gameState.v89Academy=a;
      },success=>{
        ok=success;
        if(!success)gameState=snapshot;
      });
      if(ok){try{if(gameState.player.level===snapshot.player.level&&currentRankIndex(gameState.player)===currentRankIndex(snapshot.player))SoundFX.playCoin?.();}catch(_){}return '+'+r.finalXp+' XP · +'+r.finalGold+' Gold'+(r.statType?' · +'+r.statXpGain+' INT XP':'');}
    }catch(_){
      if(!ok)gameState=snapshot;
    }
    return t('Reward gagal disimpan; progres latihan tetap tercatat.','Reward save failed; practice remains recorded.','報酬の保存に失敗しました。練習記録は残ります。');
  }
function finishQuiz(){
    if(!session||session.finished)return;
    session.finished=true;
    const current=session;
    current.reward=reward('quiz',current.answered,current.correct)+(window.RPGGrowth?.logScore(isChallenge()?'challenge':'vocab',current.correct,current.answered)||'');
    current.owner=gameState;
    if(!/^\+/.test(current.reward||''))sound('done');
    if(/^\+/.test(current.reward||''))spawnFloatingReward(current.reward);
  }

const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function state(){
    const s=obj(gameState.v89Academy);
    return { ...s,quiz:obj(s.quiz),kanji:obj(s.kanji),stats:obj(s.stats)};
  }
function commit(fn){
    const old=gameState.v89Academy,next=JSON.parse(JSON.stringify(state()));
    fn(next);
    gameState.v89Academy=next;
    try{
      if(saveState()===true)return true;
    }catch(_){}
    gameState.v89Academy=old;
    notice=t('Gagal menyimpan. Coba lagi.','Save failed. Try again.','保存に失敗しました。再試行してください。');
    return false;
  }
function key(c){
    return lang+':'+String(c.id);
  }
const norm=s=>String(s??'').normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
const parts=s=>String(s??'').split(/\s*[/;／]\s*/).map(norm).filter(Boolean);
const overlap=(a,b)=>parts(a).some(x=>parts(b).includes(x));
function shuffle(a){
    a=[...a];
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
function deck(){
    return (flashcardState.decks[lang]||[]).filter(c=>c&&c.id!=null&&String(c.word||'').trim()&&String(c.meaning||'').trim());
  }
function wrong(c){
    return state().quiz[key(c)]?.lastCorrect===false;
  }
function record(rows){
    if(isChallenge()){
      let unlock=false;
      const saved=commit(s=>{
        for(const {card,correct} of rows){
          const k=card.kanji,r=obj(s.kanji[k]),proof={...obj(r.proof)},prev=obj(proof[card.proofType]),was=mastered(r);
          proof[card.proofType]={
            correct:correct&&!card.hinted,
            days:correct&&!card.hinted?[...new Set([...(prev.days||[]),date()])].slice(-30):[],
            last:date()
          };
          const next={
            ...r,
            proof,
            challengeAttempts:(Number(r.challengeAttempts)||0)+1,
            challengeCorrect:(Number(r.challengeCorrect)||0)+(correct?1:0),
            challengeMiss:!correct
          };
          s.kanji[k]=next;
          if(!was&&mastered(next))unlock=true;
        }
      });
      unlockedNow=saved&&unlock;
      return saved;
    }
    return commit(s=>{
      for(const {card,correct} of rows){
        const k=key(card),old=obj(s.quiz[k]);
        s.quiz[k]={
          ...old,
          attempts:(Number(old.attempts)||0)+1,
          correct:(Number(old.correct)||0)+(correct?1:0),
          lastCorrect:correct,
          word:String(card.word),
          date:date()
        };
        const st=obj(s.stats[lang]);
        s.stats[lang]={...st,attempts:(Number(st.attempts)||0)+1,correct:(Number(st.correct)||0)+(correct?1:0)};
      }
    });
  }
function button(label,act,extra=''){
    return `<button type="button" data-act="${act}" ${extra}>${label}</button>`;
  }
const option=(v,label,selected)=>`<option value="${esc(v)}" ${selected===v?'selected':''}>${esc(label)}</option>`;
let gatewayGroup='all';
function renderNav() {
    const heading=$('r355-academy-group-title');
    if(heading)heading.textContent=gatewayGroup==='kanji'?'Kanji Training':gatewayGroup==='vocab'?'Vocabulary Training':'Hunter Academy';
    const modes = [
        ['study', 'book', t('Flashcard', 'Flashcard', 'カード')],
        ['quiz', 'quest', t('Kuis Kosakata', 'Vocabulary Quiz', '語彙クイズ')],
        ['kanji', 'edit', t('Kanji Academy', 'Kanji Academy', '漢字学習')],
        ['challenge', 'sword', t('Kuis Kanji', 'Kanji Challenge', '漢字クイズ')]
    ];
    nav.innerHTML = `<div class="v89-nav-grid">${modes.filter(([id])=>gatewayGroup==='all'||(gatewayGroup==='vocab'?['study','quiz'].includes(id):['kanji','challenge'].includes(id))).map(([id, icon, name]) =>
        `<button type="button" data-mode="${id}" aria-pressed="${mode === id}" ${paused&&activeSession()?'disabled':''}>
            <svg width="19" height="19" class="icon" aria-hidden="true"><use href="#r3-icon-${icon}"/></svg>
            <span>${esc(name)}</span>
        </button>`).join('')}</div>`;
}
function voices(){
    try{
      const code=lang==='jp'?'ja':'en';
      if(window.AndroidBridge?.academyVoiceAvailable?.(code))return [{native:true,lang:code}];
      return typeof speechSynthesis!=='undefined'?speechSynthesis.getVoices().filter(v=>v.localService===true&&v.lang.toLowerCase().startsWith(lang==='jp'?'ja':'en')):[];
    }catch(_){
      return [];
    }
  }
function stopSpeech(){
    try{
      window.AndroidBridge?.academyStopSpeech?.();
    }catch(_){}
    try{
      speechSynthesis.cancel();
    }catch(_){}
  }
function speak(word,voice){
    try{
      if(!voice)return false;
      stopSpeech();
      if(voice.native)return window.AndroidBridge.academySpeak(String(word).slice(0,300),voice.lang)===true;
      const u=new SpeechSynthesisUtterance(String(word));
      u.voice=voice;
      u.lang=voice.lang;
      u.rate=.85;
      u.onerror=()=>{
        notice=t('Audio offline gagal. Pilih mode lain.','Offline audio failed. Choose another mode.','オフライン音声に失敗しました。別のモードを選択してください。');
        const n=$('v89-notice');
        if(n)n.textContent=notice;
      };
      speechSynthesis.speak(u);
      return true;
    }catch(_){
      return false;
    }
  }
function quizHome(){
    const d=deck(),miss=d.filter(wrong).length,st=obj(state().stats[lang]),voice=voices().length>0;
    return `<h3>🧠 ${L('Kuis Kosakata','Vocabulary Quiz','語彙クイズ')}</h3>${quotaHint()}<div class="v89-stats"><div>${L('Soal dijawab','Answered','回答数')}<b>${Number(st.attempts)||0}</b></div><div>${L('Akurasi','Accuracy','正答率')}<b>${st.attempts?Math.round((st.correct||0)/st.attempts*100)+'%':'—'}</b></div><div>${L('Perlu diulang','Mistakes to review','復習対象')}<b>${miss}</b></div></div><label>${L('Bahasa yang dipelajari','Study language','学習言語')}<select id="v89-lang">${option('en','English',lang)}${option('jp','日本語 / Japanese',lang)}</select></label><label>${L('Jenis soal','Question type','問題形式')}<select id="v89-kind">${option('mc',t('Pilihan ganda','Multiple choice','選択問題'),kind)}${option('type',t('Ketik jawaban','Type answer','入力問題'),kind)}${option('match',t('Pasangkan kata','Matching','組み合わせ'),kind)}${option('listen',t('Listening (suara offline)','Listening (offline voice)','聞き取り（オフライン音声）'),kind)}</select></label>${kind==='mc'||kind==='type'?`<label>${L('Arah soal','Direction','出題方向')}<select id="v89-direction">${option('forward',t('Kata → arti (Indonesia)','Word → meaning (Indonesian)','単語 → インドネシア語の意味'),direction)}${option('reverse',t('Arti → kata','Meaning → word','意味 → 単語'),direction)}</select></label>`:''}<label>${L('Jumlah soal','Question count','問題数')}<select id="v89-count">${[5,10,20,30].map(n=>option(String(n),String(n),String(count))).join('')}</select></label>${lang==='jp'?`<label>${L('Bantuan bacaan','Reading aid','読み補助')}<select id="v90-hint-mode">${option('ask',t('Saat diminta','On request','必要時'),hintMode)}${option('always',t('Selalu tampil','Always show','常に表示'),hintMode)}${option('off',t('Tanpa bantuan','No aid','補助なし'),hintMode)}</select></label>`:''}<p>${d.length} ${L('kartu tersedia; arti mengikuti deck asli.','cards available; meanings follow the original deck.','枚のカード。意味は元のデッキに従います。')}</p>${kind==='listen'&&!voice?`<p class="v89-warn">${L('Suara offline belum tersedia. Pasang suara Jepang/Inggris di pengaturan TTS Android, atau pilih mode lain.','Offline voice unavailable. Install a Japanese/English TTS voice in Android settings or choose another mode.','オフライン音声がありません。端末の音声設定で追加するか、別のモードを選択してください。')}</p>`:''}<div class="v89-actions">${button(L('Mulai Kuis','Start quiz','クイズ開始'),'quiz-start',kind==='listen'&&!voice?'disabled':'')}${button(L('Ulangi yang salah','Mistake review','間違い復習'),'quiz-missed',!miss||kind==='listen'&&!voice?'disabled':'')}</div><p class="v89-muted">${L('Kuis ≥10 soal: 10 XP dasar; akurasi ≥80%: 10 Gold; sempurna: +5 INT XP. Maksimal dua reward kuis per hari. HP tidak berkurang.','Quiz ≥10 questions: 10 base XP; ≥80%: 10 Gold; perfect: +5 INT XP. Two quiz rewards daily. No HP penalty.','10問以上：基本10XP、80%以上：10ゴールド、満点：INT経験値+5。クイズ報酬は1日2回まで。HP減少なし。')}</p>`;
  }
function buildQuestion(c,all){
    const rev=direction==='reverse'&&kind!=='listen';
    const prompt=rev?c.meaning:c.word,answer=rev?c.word:c.meaning;
    const candidates=shuffle(all.filter(x=>String(x.id)!==String(c.id)&&norm(x.word)!==norm(c.word)&&!overlap(x.meaning,c.meaning)&&norm(x.meaning)!==norm(c.meaning)));
    const opts=[String(answer)];
    for(const x of candidates){
      const v=String(rev?x.word:x.meaning);
      if(!opts.some(y=>norm(v)===norm(y)||!rev&&overlap(v,y)))opts.push(v);
      if(opts.length===4)break;
    }
    if((kind==='mc'||kind==='listen')&&opts.length<2)return null;
    const aliases=rev?all.filter(x=>norm(x.meaning)===norm(c.meaning)).flatMap(x=>[x.word,x.romaji]).filter(Boolean):parts(c.meaning);
    return {card:{...c},prompt:String(prompt),answer:String(answer),aliases,options:shuffle(opts)};
  }
function startQuiz(missed){
    notice='';
    const all=deck(),source=shuffle(missed?all.filter(wrong):all);
    if(kind==='listen'){
      listenVoice=voices()[0];
      if(!listenVoice){
        notice=t('Suara offline tidak tersedia.','Offline voice unavailable.','オフライン音声がありません。');
        render();
        return;
      }
    }
    const picked=[],seenWords=new Set(),seenMeanings=new Set();
    for(const c of source){
      if(seenWords.has(norm(c.word))||seenMeanings.has(norm(c.meaning)))continue;
      if(kind==='match'&&picked.some(x=>overlap(x.meaning,c.meaning)))continue;
      seenWords.add(norm(c.word));
      seenMeanings.add(norm(c.meaning));
      picked.push(c);
      if(picked.length>=count)break;
    }
    let questions=kind==='match'?picked.map(c=>({card:{...c},answer:c.meaning,prompt:c.word})):picked.map(c=>buildQuestion(c,all)).filter(Boolean);
    if(!questions.length||kind==='match'&&questions.length<2){
      notice=t('Kartu unik belum cukup untuk jenis kuis ini.','Not enough unique cards for this quiz type.','この形式には異なるカードが不足しています。');
      render();
      return;
    }
    hintShown=false;
    onlyMissed=missed;
    session={owner:gameState,questions,index:0,correct:0,answered:0,result:null,match:null};
    if(kind==='match')prepareMatch();
    render();
  }
function prepareMatch(){
    hintShown=false;
    const s=session,group=s.questions.slice(s.index,s.index+5);
    s.match={
      group,
      words:shuffle(group.map((_,i)=>i)),
      meanings:shuffle(group.map((_,i)=>i)),
      picked:null,
      done:new Set(),
      feedback:''
    };
  }
function challengeHome(){
    const selected=data.filter(k=>k.tier===tier),
      st=state().kanji,
      attempts=selected.reduce((n,k)=>n+(Number(st[k.char]?.challengeAttempts)||0),0),
      correct=selected.reduce((n,k)=>n+(Number(st[k.char]?.challengeCorrect)||0),0);
    return `<h3>⚔ ${L('Kanji Challenge','Kanji Challenge','漢字チャレンジ')}</h3>${quotaHint()}<div class="v89-stats"><div>${L('Dijawab','Answered','回答数')}<b>${attempts}</b></div><div>${L('Akurasi','Accuracy','正答率')}<b>${attempts?Math.round(correct/attempts*100)+'%':'—'}</b></div><div>${L('Mastered','Mastered','習得済み')}<b>${selected.filter(k=>mastered(st[k.char])).length}</b></div></div><label>${L('Materi','Level','レベル')}<select id="v90-tier">${option('N5','N5',tier)}${option('N4','N4',tier)}</select></label><label>${L('Jenis soal','Question type','問題形式')}<select id="v90-challenge-type">${option('mixed',t('Campuran','Mixed','混合'),challengeType)}${option('meaning',t('Arti','Meaning','意味'),challengeType)}${option('reading',t('Bacaan kosakata','Word reading','語彙の読み'),challengeType)}${option('shape',t('Pilih bentuk Kanji','Choose kanji','漢字選択'),challengeType)}${option('listen',t('Listening (offline)','Listening (offline)','聞き取り'),challengeType)}</select></label><label>${L('Jumlah soal','Questions','問題数')}<select id="v89-count">${[5,10,20,30].map(n=>option(String(n),String(n),String(count))).join('')}</select></label>${button(L('Mulai Challenge','Start challenge','開始'),'challenge-start')}${button(L('Ulangi yang salah','Mistake review','間違い復習'),'challenge-missed',selected.some(k=>weakRecord(st[k.char]))?'':'disabled')}<p>${L('Bacaan diuji melalui kata utuh. Mastered memerlukan 6 tahap SRS, bukti kuis arti dan bacaan yang benar tanpa bantuan, pada minimal dua hari berbeda.','Readings use whole words. Mastered requires 6 SRS stages and correct meaning and reading evidence on at least two different days without help.','単語全体の読みを出題。習得にはSRS6段階と、2日以上の補助なしの意味・読み正解が必要です。')}</p>`;
  }
function startChallenge(missed){
    notice='';
    lang='jp';
    kind=challengeType==='listen'?'listen':'mc';
    if(kind==='listen'&&!(listenVoice=voices()[0])){
      notice=t('Suara offline belum tersedia.','Offline voice unavailable.','オフライン音声がありません。');
      render();
      return;
    }
    const all=data.filter(k=>k.tier===tier),source=shuffle(all.filter(k=>!missed||weakRecord(krecord(k)))),qs=[];
    for(const k of source){
      const type=challengeType==='mixed'?(qs.length%2?'reading':'meaning'):challengeType;
      const ex=k.examples[0];
      const meaning=x=>t(x.id,x.en,x.id); // Meaning quiz retains Indonesian when Japanese UI is used; no answer in the prompt.
let prompt,answer,options,proofType=type==='reading'||type==='listen'?'reading':'meaning';
      if(type==='reading'){
        prompt=ex[0];
        answer=ex[1];
        options=all.filter(x=>x.char!==k.char).map(x=>x.examples[0][1]);
      }else if(type==='shape'){
        prompt=meaning(k);
        answer=k.char;
        options=all.filter(x=>x.char===k.char||!overlap(meaning(x),meaning(k))&&norm(meaning(x))!==norm(meaning(k))).map(x=>x.char);
      }else if(type==='listen'){
        prompt=ex[0];
        answer=ex[0];
        options=all.map(x=>x.examples[0][0]);
      }else{
        prompt=k.char;
        answer=meaning(k);
        options=all.map(meaning);
      }
      options=shuffle([...new Set(options.filter(x=>norm(x)!==norm(answer)))]).slice(0,3);
      if(options.length<2)continue;
      qs.push({
        card:{
          id:k.char,
          kanji:k.char,
          proofType:type==='listen'?'listening':proofType,
          word:type==='listen'?ex[1]:k.char,
          meaning:answer,
          romaji:ex[1],
          proofLabel:type
        },
        prompt,
        answer,
        options:shuffle([answer,...options]),
        aliases:[]
      });
      if(qs.length>=count)break;
    }
    if(!qs.length){
      notice=t('Belum ada soal.','No questions available.','問題がありません。');
      render();
      return;
    }
    session={owner:gameState,questions:qs,index:0,correct:0,answered:0,result:null};
    hintShown=false;
    render();
  }
const kanaMap=(()=>{
    const m={
      a:'あ',
      i:'い',
      u:'う',
      e:'え',
      o:'お',
      shi:'し',
      chi:'ち',
      tsu:'つ',
      fu:'ふ',
      ji:'じ',
      sha:'しゃ',
      shu:'しゅ',
      sho:'しょ',
      cha:'ちゃ',
      chu:'ちゅ',
      cho:'ちょ',
      ja:'じゃ',
      ju:'じゅ',
      jo:'じょ',
      wa:'わ',
      wo:'を',
      ya:'や',
      yu:'ゆ',
      yo:'よ'
    };
    for(const [key,row] of Object.entries({
      k:'かきくけこ',
      g:'がぎぐげご',
      s:'さしすせそ',
      z:'ざじずぜぞ',
      t:'たちつてと',
      d:'だぢづでど',
      n:'なにぬねの',
      h:'はひふへほ',
      b:'ばびぶべぼ',
      p:'ぱぴぷぺぽ',
      m:'まみむめも',
      r:'らりるれろ'
    })){
      [...row].forEach((c,i)=>m[key+'aiueo'[i]]=c);
      if('kgn hbpmr'.replace(/ /g,'').includes(key)){
        ['ya','yu','yo'].forEach((v,i)=>m[key+v]=row[1]+'ゃゅょ'[i]);
      }
    }
    return m;
  })();
function romanKana(raw){
    const r=raw.toLowerCase().replace(/[’]/g,"'");
    if(!/^[a-z' ]+$/.test(r))return '';
    let out='',i=0;
    while(i<r.length){
      const c=r[i],n=r[i+1]||'';
      if(c===' '){
        out+=' ';
        i++;
        continue;
      }
      if(c==='n'&&(!n||n==="'"||n===' '||!/[aiueoy]/.test(n))){
        out+='ん';
        i+=n==="'"?2:1;
        continue;
      }
      if(c===n&&/[bcdfghjklmpqrstvwxyz]/.test(c)||c==='t'&&r.slice(i+1,i+3)==='ch'){
        out+='っ';
        i++;
        continue;
      }
      let matched=false;
      for(const len of [3,2,1]){
        const syllable=r.slice(i,i+len);
        if(syllable.length===len&&kanaMap[syllable]){
          out+=kanaMap[syllable];
          i+=len;
          matched=true;
          break;
        }
      }
      if(!matched)return '';
    }
    return out;
  }
// Plain learner romanization, retaining long vowels as written in kana (ou/uu).
const reverseKana=Object.fromEntries(Object.entries(kanaMap).map(([r,k])=>[k,r]));
  Object.assign(reverseKana,{
    'し':'shi',
    'ち':'chi',
    'つ':'tsu',
    'ふ':'fu',
    'じ':'ji',
    'ぢ':'ji',
    'づ':'zu',
    'ん':'n',
    'を':'wo',
    'しゃ':'sha',
    'しゅ':'shu',
    'しょ':'sho',
    'ちゃ':'cha',
    'ちゅ':'chu',
    'ちょ':'cho',
    'じゃ':'ja',
    'じゅ':'ju',
    'じょ':'jo'
  });
function kanaToRomaji(raw){
    const v=String(raw).normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
    let out='',gem=false;
    for(let i=0;i<v.length;){
      const c=v[i];
      if(c==='っ'){
        gem=true;
        i++;
        continue;
      }
      let k=v.slice(i,i+2),r=reverseKana[k];
      if(r)i+=2;else{
        k=c;
        r=reverseKana[c];
        i++;
      }
      if(!r){
        if(c==='ー'&&/[aeiou]$/.test(out)){
          out+=out.at(-1);
          continue;
        }
        if(/^[・、。\s]$/.test(c)){
          out+=' ';
          continue;
        }
        return '';
      }
      if(gem){
        if(!/^[bcdfghjklmpqrstvwxyz]/.test(r))return '';
        out+=(r.startsWith('ch')?'t':r[0]);
        gem=false;
      }
      if(out.endsWith('n')&&/^[aiueoy]/.test(r))out+="'";
      out+=r;
    }
    return gem?'':out.trim();
  }
function readingAid(c){
    const r=String(c.romaji||'').trim(),found=data.flatMap(k=>k.examples).find(w=>w[0]===c.word);
    if(!r)return found?.[1]||'';
    const variants=r.split(/\s*\/\s*/),converted=variants.map(romanKana);
    return converted.every(Boolean)?converted.join(' / ')+(readingMode()==='romaji'?' · '+r:''):readingMode()==='romaji'?r:found?.[1]||'';
  }

function kanjiAnswerAid(q){
    const k=data.find(x=>x.char===q.card.kanji);
    if(!k)return '';
    const readings=raw=>String(raw||'—').split('・').map(v=>{
      const plain=v.replace(/[()（）]/g,'');
      const gem=/[っッ]$/.test(plain);
      const roman=kanaToRomaji(gem?plain.slice(0,-1):plain);
      return esc(v)+(roman?' ('+esc(roman)+(gem?'… · '+L('konsonan berikutnya digandakan','doubles next consonant','次の子音を重ねる'):'')+')':'');
    }).join(' · ');
    const ex=k.examples[0],rom=ex?kanaToRomaji(ex[1]):'';
    return `<div class="r3501-kanji-aid"><strong>${esc(k.char)} — ${L(k.id,k.en,k.id+' / '+k.en)}</strong><small>On'yomi: ${readings(k.on)}</small><small>Kun'yomi: ${readings(k.kun)}</small>${ex?`<small>${esc(ex[0])} · ${esc(ex[1])}${rom?' ('+esc(rom)+')':''} — ${L(ex[2],ex[3],ex[2]+' / '+ex[3])}</small>`:''}</div>`;
  }
function quizPanel(){
    const s=session;
    if(!s)return isChallenge()?challengeHome():quizHome();
    if(s.index>=s.questions.length)return `<h3>🏆 ${L('Kuis selesai','Quiz complete','クイズ完了')}</h3><div class="v89-hero"><strong>${Math.round(s.correct/s.answered*100)}%</strong><p>${s.correct}/${s.answered} ${L('jawaban benar','correct answers','正解')}</p><b class="v90-reward">${esc(s.reward||'')}</b></div>${button(L('Kembali ke kuis','Back to quiz','クイズに戻る'),'quiz-home')}${button(L('Ulangi yang salah','Review mistakes','間違い復習'),isChallenge()?'challenge-missed':'quiz-missed',isChallenge()?data.some(k=>k.tier===tier&&weakRecord(krecord(k)))?'':'disabled':deck().some(wrong)?'':'disabled')}`;
if(kind==='match'){
      const m=s.match;
      return `<div class="v89-progress">${s.answered}/${s.questions.length} · ${L('Pasangkan kata dengan artinya','Match words with meanings','単語と意味を組み合わせる')}</div><progress max="${s.questions.length}" value="${s.answered}"></progress><div class="v89-match"><div>${m.words.map(i=>button(esc(m.group[i].prompt)+(lang==='jp'&&hintMode!=='off'&&(hintMode==='always'||hintShown)&&readingAid(m.group[i].card)?`<small class="v90-hint">${esc(readingAid(m.group[i].card))}</small>`:''),'match-word',`data-i="${i}" aria-pressed="${m.picked===i}" ${m.done.has(i)?'disabled class="v89-passed"':''}`)).join('')}</div><div>${m.meanings.map(i=>button(esc(m.group[i].answer),'match-meaning',`data-i="${i}" ${m.done.has(i)||m.picked===null?'disabled':''} ${m.done.has(i)?'class="v89-passed"':''}`)).join('')}</div></div>${lang==='jp'&&hintMode==='ask'?button(L('Bantuan bacaan','Reading aid','読み補助'),'quiz-hint'):''}<p aria-live="polite">${esc(m.feedback)}</p>${m.done.size===m.group.length?button(L('Lanjut','Continue','次へ'),'match-next'):''}${button(L('Akhiri sesi','End session','終了'),'quiz-home','class="v90-end"')}`;
    }
const q=s.questions[s.index],r=s.result;
    return `<div class="v89-progress">${L('Soal','Question','問題')} ${s.index+1}/${s.questions.length} · ${L('Benar','Correct','正解')}: ${s.correct}</div><progress max="${s.questions.length}" value="${s.answered}"></progress><div class="v89-hero"><small>${kind==='listen'?(isChallenge()?L('Dengarkan lalu pilih kosakata','Listen and choose the word','聞いて単語を選択'):L('Dengarkan lalu pilih arti','Listen and choose the meaning','聞いて意味を選択')):isChallenge()?(q.card.proofLabel==='shape'?L('Pilih Kanji yang sesuai','Choose the matching kanji','対応する漢字を選択'):q.card.proofLabel==='reading'?L('Pilih bacaan kata','Choose the word reading','単語の読みを選択'):L('Pilih arti Kanji','Choose the kanji meaning','漢字の意味を選択')):L('Apa jawabannya?','What is the answer?','答えは何ですか？')}</small>${kind==='listen'&&!r?button('🔊 '+L('Putar audio','Play audio','音声を再生'),'listen'): `<strong class="v89-quiz-prompt">${esc(q.prompt)}</strong>`}${!isChallenge()&&lang==='jp'&&kind!=='listen'&&direction==='forward'&&readingAid(q.card)&&hintMode!=='off'?`${hintMode==='always'||hintShown||r?`<small class="v90-hint">${esc(readingAid(q.card))}</small>`:''}${hintMode==='ask'&&!r?button(L('Bantuan bacaan','Reading aid','読み補助'),'quiz-hint'):''}`:''}</div>${kind==='type'?`<form id="v89-answer-form"><input id="v89-answer" type="text" autocomplete="off" maxlength="300" placeholder="${L('Ketik jawaban','Type your answer','答えを入力')}" ${r?'disabled':''} value="${esc(r?.input||'')}"><button type="submit" ${r?'disabled':''}>${L('Periksa','Check','確認')}</button></form>`:`<div class="v89-choices">${q.options.map((x,i)=>button(esc(x),'answer',`data-i="${i}" ${r?'disabled':''} class="${r?(norm(x)===norm(q.answer)?'v89-passed':i===r.index?'v89-failed':''):''}"`)).join('')}</div>`}${r?`<div class="${r.correct?'v89-passed':'v89-failed'} v89-feedback">${r.correct?L('Benar!','Correct!','正解！'):L('Jawaban:','Answer:','答え：')} ${esc(q.answer)}${!isChallenge()&&q.card.romaji?' · '+esc(q.card.romaji):''}</div>${isChallenge()?kanjiAnswerAid(q):''}${button(L('Lanjut','Next','次へ'),'quiz-next')}`:''}${button(L('Akhiri sesi','End session','終了'),'quiz-home','class="v90-end"')}`;
  }
function answer(input,index){
    const s=session,q=s?.questions[s.index];
    if(!q||paused||s.result||s.owner!==gameState){
      render();
      return;
    }
    const correct=kind==='type'?[q.answer,...q.aliases].some(a=>norm(a)===norm(input)):norm(input)===norm(q.answer);
    unlockedNow=false;
    if(!record([{card:q.card,correct}])){
      sound('bad');
      render();
      return;
    }
    s.result={correct,input,index};
    s.answered++;
    if(correct)s.correct++;
    sound(unlockedNow?'master':correct?'good':'bad');
    render();
  }
function matchMeaning(i){
    const s=session,m=s?.match;
    if(paused||!m||m.picked===null||m.done.has(i))return;
    const p=m.picked;
    if(m.done.has(p))return;
    const q=m.group[p],correct=p===i; // Record first attempt only; retry does not inflate stats.
if(!m.attempted)m.attempted=new Set();
    if(!m.attempted.has(p)){
      unlockedNow=false;
      if(!record([{card:q.card,correct}])){
        sound('bad');
        render();
        return;
      }
      m.attempted.add(p);
      s.answered++;
      if(correct)s.correct++;
    }
    m.feedback=correct?t('Pasangan benar!','Correct match!','正しい組み合わせ！'):t('Belum cocok. Coba lagi.','Not a match. Try again.','違います。もう一度。');
    if(correct)m.done.add(p);
    sound(correct?'good':'bad');
    m.picked=null;
    render();
  }
function addDays(d,n){
    const x=new Date(d+'T12:00:00');
    x.setDate(x.getDate()+n);
    return formatDateKey(x);
  }
function krecord(k){
    return obj(state().kanji[k.char]);
  }
function due(k){
    const r=krecord(k);
    return !r.due||r.due<=date();
  }
function newToday(){
    return Object.values(state().kanji).filter(r=>r?.first===date()).length;
  }
function reviewList(){
    return oldList();
  }
function rating(type){
    const good=type==='good'||type==='easy';
    if(!kanji)return;
    const r=krecord(kanji),level=Math.max(0,Math.min(intervals.length-1,Number(r.level)||0));
    if(r.first&&!due(kanji)){
      notice=t('Belum waktunya review. Kamu masih bisa berlatih menulis.','Review is not due yet. Writing practice remains available.','復習予定日前です。書き取り練習はできます。');
      render();
      return;
    }
    if(!r.first){
      notice=t('Mulai dari Belajar Kanji Baru.','Start with Learn New Kanji.','新規漢字学習から始めてください。');
      render();
      return;
    }
    const was=mastered(r);
    if(!commit(s=>{
      const old=obj(s.kanji[kanji.char]);
      const next=nextRating(old,type),n=next.level;
      s.kanji[kanji.char]={
        ...old,
        first:old.first||date(),
        level:n,
        due:addDays(date(),next.days),
        reviews:(Number(old.reviews)||0)+1,
        last:date(),
        lastRating:type,
        initialRecall:good?true:old.initialRecall,
        proof:good?old.proof:{}
      };
    })){
      render();
      return;
    }
    noteTraining(kanji,good);
    sound(!was&&mastered(krecord(kanji))?'master':good?'good':'bad');
    if(reviewMode){
      kanjiQueue=kanjiQueue.filter(k=>k!==kanji);
      kanji=kanjiQueue[0]||null;
      if(!kanji&&reviewStarted){
        completeTraining();
        reviewMode=false;
        reviewRewardText=!freshList().length&&!oldList().length?reward('review',reviewStarted,0):t('Review selesai. Selesaikan target Kanji baru untuk reward harian.','Review complete. Finish your new kanji goal for the daily reward.','復習完了。新規目標達成で日次報酬。');
        reviewOwner=gameState;
        reviewStarted=0;
        sound('done');
      }
    }else {
      kanji=data[(data.indexOf(kanji)+1)%data.length];
    }
    drawn=[];
    revealed=!reviewMode;
    render();
  }
function guide(k){
    return `<svg id="v89-guide" viewBox="0 0 100 100" role="img" aria-label="${L('Urutan goresan','Stroke order','筆順')}"><path class="v89-gridline" d="M50 0V100M0 50H100"/>${k.paths.map((p,i)=>`<path data-stroke="${i}" d="${p}" class="v89-stroke"/><text class="v89-stroke-num" x="${Math.min(94,Math.max(4,Number(p.match(/^M(\d+)/)[1])-4))}" y="${Math.max(7,Number(p.match(/^M\d+ (\d+)/)[1])-5)}">${i+1}</text>`).join('')}</svg>`;
  }
function kanjiPanel(){
    const s=state().kanji,
      learned=data.filter(k=>s[k.char]?.first).length,
      masteredCount=data.filter(k=>mastered(s[k.char])).length,
      d=reviewList().length;
    const top=(learningMode||reviewMode)&&kanji?`<h3>漢 ${learningMode?L('Belajar Kanji Baru','Learn new kanji','新規漢字学習'):L('Review Harian','Daily review','毎日の復習')}</h3><div class="v89-progress">${trainingStats?.done||0}/${trainingStats?.total||kanjiQueue.length} ${L('selesai','complete','完了')}</div><progress max="${trainingStats?.total||kanjiQueue.length||1}" value="${trainingStats?.done||0}"></progress>${button(L('Akhiri sesi','End session','終了'),'kanji-end','class="v90-end"')}`:`<h3>漢 ${L('Kanji Academy · N5–N4','Kanji Academy · N5–N4','漢字学習・N5–N4')}</h3><div class="v89-stats"><div>${L('Dipelajari','Studied','学習済み')}<b>${learned}/${data.length}</b></div><div>${L('Dikuasai','Mastered','習得済み')}<b>${masteredCount}</b></div><div>${L('Antrean','Due queue','復習待ち')}<b>${d}</b></div></div><div class="v89-actions r348-kanji-menu">${button(L('Belajar Kanji Baru','Learn New Kanji','新規漢字学習')+' · '+newToday()+'/'+dailyGoal(),'kanji-learn')}${button(L('Review harian','Daily review','毎日の復習')+' · '+d,'kanji-review')}${button(L('Katalog Kanji','Kanji catalog','漢字一覧'),'kanji-catalog')}${button(L('Latih Kanji sulit','Practise weak kanji','苦手な漢字を練習'),'kanji-weak',data.some(k=>weakRecord(s[k.char]))?'':'disabled')}</div><label>${L('Target Kanji baru/hari','New kanji/day','1日の新規漢字数')}<select id="v91-goal">${[3,5,10,15].map(n=>option(String(n),String(n),String(dailyGoal()))).join('')}</select></label><label>${L('Materi baru & katalog','New material & catalog','新規教材・一覧')}<select id="v90-tier">${option('N5','N5',tier)}${option('N4','N4',tier)}</select></label><label>${L('Bantuan bacaan contoh','Example reading aid','例語の読み補助')}<select id="v92-reading">${option('romaji',t('Kana + romaji','Kana + romaji','仮名＋ローマ字'),readingMode())}${option('kana',t('Kana saja','Kana only','仮名のみ'),readingMode())}</select></label><details class="v874-fold v92-guide"><summary>${L('Cara latihan harian','Daily training guide','毎日の学習方法')}</summary><ol><li>${L('Belajar baru: baca arti dan contoh, lalu uji arti.','New: read meaning and examples, then test recall.','新規：意味と例語を学び、意味テスト。')}</li><li>${L('Review: ingat arti dan satu bacaan sebelum membuka jawaban. Tidak tahu = ulang dari awal; Sulit = turun satu tahap; Ingat = naik satu; Mudah = naik dua.','Review: recall meaning and one reading before revealing. Again resets; Hard drops one stage; Good advances one; Easy advances two.','復習：答えを見る前に意味と読みを思い出す。不明はリセット、難しいは1段階低下、覚えたは1段階、簡単は2段階上昇。')}</li><li>${L('Kanji Challenge: uji tanpa bantuan untuk bukti penguasaan.','Kanji Challenge: test unaided for mastery evidence.','漢字クイズ：補助なしで習得を確認。')}</li></ol></details><details class="v874-fold"><summary>${L('Panduan belajar Kanji','Kanji learning guide','漢字学習ガイド')}</summary><p>${L('Onyomi (音読み) berasal dari bacaan Tionghoa historis, sering pada gabungan seperti 火山（かざん）. Kunyomi (訓読み) berasal dari kata Jepang asli, seperti 山（やま）. Ini kecenderungan, bukan aturan mutlak. Furigana adalah kana kecil untuk membantu membaca Kanji. Radikal adalah komponen pengelompokan; belajar kata utuh, bukan menghafal semua bacaan sekaligus.','Onyomi comes from historical Chinese readings, often compounds such as 火山 (かざん). Kunyomi comes from native Japanese words, such as 山 (やま). These are tendencies, not rules. Furigana is small kana for reading kanji; radicals are indexing components. Learn whole words.','音読みは中国語由来で、火山（かざん）などの熟語によく使います。訓読みは日本固有の語で、山（やま）など。例外もあります。ふりがなは読みを補助する仮名、部首は分類の要素です。単語で覚えましょう。')}</p><p>${L('Mastered: tahap SRS 6 + arti dan bacaan benar tanpa bantuan pada minimal dua hari berbeda. Lupa menurunkan penguasaan. Katalog ini pilihan belajar N5–N4, bukan daftar resmi JLPT. Data goresan lama masih skematis; karakter tambahan belum punya panduan terverifikasi.','Mastered: SRS stage 6 plus correct unaided meaning and reading across at least two days. Forgetting lowers mastery. This is an N5–N4-oriented study selection, not an official JLPT list. Legacy strokes are schematic; new entries lack verified paths.','習得：SRS6段階と2日以上の補助なしの意味・読み正解。忘れると習得度が下がります。JLPT公式リストではありません。旧筆順は略図、新規文字の確認済み筆順は未収録です。')}</p></details>${summaryPanel()}${reviewRewardText?`<div class="v90-reward">${L('Review selesai','Review complete','復習完了')} · ${esc(reviewRewardText)}</div>`:''}`;
    if(!kanji)return top+`<p>${L('Pelajari Kanji baru sesuai target, atau mulai review jatuh tempo. Katalog dan kuis bebas batas.','Learn new characters up to your goal or review due characters. Catalog and quiz are unlimited.','目標まで新規学習、または期限の来た文字を復習。一覧とクイズは無制限です。')}</p><div class="v89-kanji-grid">${data.map((k,i)=>k.tier!==tier?'':button(esc(k.char),'kanji-select',`data-i="${i}" class="${s[k.char]?.first?'v89-known':''}" title="${esc(t(k.id,k.en,k.ja))}"`)).join('')}</div>`;
    const k=kanji,r=krecord(k),index=data.indexOf(k);
    if(learnCheck){
      const pool=shuffle(data.filter(x=>x.char!==k.char&&t(x.id,x.en,x.ja)!==t(k.id,k.en,k.ja))).filter((x,i,a)=>a.findIndex(y=>t(y.id,y.en,y.ja)===t(x.id,x.en,x.ja))===i).slice(0,3);
      return top+`<div class="v89-hero"><strong class="v89-kanji-char">${k.char}</strong><p>${L('Apa artinya?','What does it mean?','意味は何ですか？')}</p></div><div class="v89-actions">${shuffle([k,...pool]).map(x=>button(esc(t(x.id,x.en,x.ja)),'learn-answer',`data-i="${data.indexOf(x)}"`)).join('')}</div>`;
    }
    return top+`<div class="v89-actions">${button('‹','kanji-prev',reviewMode||learningMode?'disabled':'')}<span>${trainingStats?`${trainingStats.done+1}/${trainingStats.total} · ${kanjiQueue.length} ${L('tersisa','remaining','残り')}`:`${index+1}/${data.length}`}</span>${button('›','kanji-next',reviewMode||learningMode?'disabled':'')}</div><div class="v89-hero"><strong class="v89-kanji-char">${k.char}</strong>${revealed?`<b>${esc(t(k.id,k.en,k.ja))}</b><small>${k.paths.length?`${k.paths.length} ${L('goresan (skematis)','strokes (schematic)','画（略図）')} · `:''}${esc(stage(r))} · ${L('Review berikutnya','Next review','次回復習')}: ${esc(r.due||'—')}</small>`:button(L('Tampilkan arti & bacaan','Reveal meaning & readings','意味と読みを表示'),'kanji-reveal')}</div>${revealed?`<div class="v89-reading"><div><small>音読み · Onyomi</small><b>${esc(k.on)}</b></div><div><small>訓読み · Kunyomi</small><b>${esc(k.kun)}</b></div></div><h4>${L('Contoh kosakata','Example words','例語')}</h4>${k.examples.map(w=>`<div class="v89-example"><b>${esc(w[0])}</b> <span>${esc(w[1])}${readingMode()==='romaji'&&kanaToRomaji(w[1])?' · '+esc(kanaToRomaji(w[1])):''}</span><small>${esc(t(w[2],w[3],w[2]))}</small></div>`).join('')}${reviewMode&&r.first&&due(k)?ratingButtons(r):''}<h4>${L('Latihan menulis','Writing practice','書き取り練習')}</h4>${k.paths.length?`<div class="v89-writing">${guide(k)}<svg id="v89-draw" viewBox="0 0 100 100" aria-label="${L('Area tulis','Writing area','書き取り欄')}"><path class="v89-gridline" d="M50 0V100M0 50H100"/><g id="v89-ink"></g></svg></div><div class="v89-actions">${button(L('Animasi','Animate','アニメーション'),'kanji-animate')}${button(L('Undo','Undo','取り消し'),'draw-undo')}${button(L('Hapus','Clear','消去'),'draw-clear')}${button(L('Periksa','Check','確認'),'draw-check')}</div><p id="v89-write-feedback" aria-live="polite" class="v89-muted">${L('Panduan skematis; penilaian hanya perkiraan bentuk, arah dan urutan.','Schematic guide; approximate shape, direction and order check only.','略図。形・方向・順序の簡易判定です。')}</p>`:`<p class="v89-muted">${L('Panduan goresan terverifikasi belum tersedia. Latihan tulis bebas tanpa penilaian.','Verified stroke paths unavailable. Free writing without grading.','確認済み筆順がありません。採点なしの自由練習。')}</p><div class="v89-writing"><svg viewBox="0 0 100 100"><text x="50" y="76" text-anchor="middle" fill="currentColor" font-size="74">${k.char}</text></svg><svg id="v89-draw" viewBox="0 0 100 100" aria-label="Writing area"><path class="v89-gridline" d="M50 0V100M0 50H100"/><g id="v89-ink"></g></svg></div><div class="v89-actions">${button(L('Undo','Undo','取り消し'),'draw-undo')}${button(L('Hapus','Clear','消去'),'draw-clear')}</div>`}<div class="v89-actions">${learningMode?button(L('Lanjut · Uji arti','Next · Test meaning','次へ・意味テスト'),'learn-done'):''}</div>`:''}`;
  }
function stopAnimation(){
    animToken++;
  }
function animate(){
    stopAnimation();
    const token=animToken,paths=[...root.querySelectorAll('[data-stroke]')];
    paths.forEach(p=>{
      p.style.transition='none';
      p.style.strokeDasharray=p.getTotalLength();
      p.style.strokeDashoffset=p.getTotalLength();
    });
    paths.forEach((p,i)=>setTimeout(()=>{
      if(token!==animToken||!p.isConnected)return;
      p.style.transition='stroke-dashoffset .42s linear';
      p.style.strokeDashoffset='0';
    },60+i*500));
  }
function paint(){
    const g=$('v89-ink');
    if(!g)return;
    g.innerHTML=[...drawn,...(drawing?[drawing.points]:[])].map(a=>`<polyline points="${a.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' ')}" class="v89-ink-line"/>`).join('');
  }
function bindDrawing(){
    const el=$('v89-draw');
    if(!el)return;
    const pt=e=>{
      const matrix=el.getScreenCTM();
      if(!matrix)return [0,0];
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
      return [Math.max(0,Math.min(100,p.x)),Math.max(0,Math.min(100,p.y))];
    };
    el.onpointerdown=e=>{
      if(drawing||e.button!==0||drawn.length>=40)return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      drawing={id:e.pointerId,points:[pt(e)]};
      paint();
    };
    el.onpointermove=e=>{
      if(!drawing||drawing.id!==e.pointerId||drawing.points.length>=600)return;
      drawing.points.push(pt(e));
      paint();
    };
    el.onpointerup=e=>{
      if(!drawing||drawing.id!==e.pointerId)return;
      drawing.points.push(pt(e));
      if(drawing.points.length>=2)drawn.push(drawing.points);
      drawing=null;
      paint();
    };
    el.onpointercancel=()=>{
      drawing=null;
      paint();
    };
    paint();
  }
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function samplePolyline(points){
    const lens=[0];
    for(let i=1;i<points.length;i++)lens.push(lens[i-1]+dist(points[i-1],points[i]));
    const total=lens.at(-1);
    if(total<2)return null;
    return Array.from({length:12},(_,i)=>{
      const d=total*i/11;
      let j=1;
      while(j<lens.length-1&&lens[j]<d)j++;
      const v=(d-lens[j-1])/Math.max(.001,lens[j]-lens[j-1]);
      return [points[j-1][0]+(points[j][0]-points[j-1][0])*v,points[j-1][1]+(points[j][1]-points[j-1][1])*v];
    });
  }
function checkDrawing(){
    const paths=[...root.querySelectorAll('[data-stroke]')],out=$('v89-write-feedback');
    if(!out)return;
    if(drawn.length!==paths.length){
      out.textContent=t(`Jumlah goresan: ${drawn.length}/${paths.length}.`,`Stroke count: ${drawn.length}/${paths.length}.`,`画数：${drawn.length}/${paths.length}。`);
      return;
    }
    let pass=0;
    paths.forEach((p,i)=>{
      const a=samplePolyline(drawn[i]);
      if(!a)return;
      const length=p.getTotalLength(),
        b=Array.from({length:12},(_,j)=>{
        const q=p.getPointAtLength(length*j/11);
        return [q.x,q.y];
      });
      if(dist(a[0],b[0])<18&&dist(a.at(-1),b.at(-1))<18&&a.reduce((n,x,j)=>n+dist(x,b[j]),0)/a.length<14)pass++;
    });
    out.textContent=t(`${pass}/${paths.length} goresan mendekati panduan. Ini bukan penilaian tulisan resmi.`,`${pass}/${paths.length} strokes approximate the guide. This is not formal handwriting assessment.`,` ${pass}/${paths.length}画が略図に近いです。正式な書字評価ではありません。`);
  }
function restoreCheckpoint(){
    const a=window.R363Academy,x=a?.read('academy');if(activeSession()||!x)return false;
    if(!['quiz','challenge','kanji'].includes(x.mode)||!['en','jp'].includes(x.lang)||!['mc','type','match','listen'].includes(x.kind)||!['N5','N4'].includes(x.tier)||!['forward','reverse'].includes(x.direction)||!['ask','always','off'].includes(x.hintMode))return false;
    const str=v=>typeof v==='string'&&v.length<=2000;
    let nextSession=null,nextQueue=[],nextStats=null;
    if(x.mode==='kanji'){
      if(!Array.isArray(x.queue)||!x.queue.length||x.queue.length>data.length||new Set(x.queue).size!==x.queue.length||!['learn','review'].includes(x.training?.type))return false;
      nextQueue=x.queue.map(c=>data.find(k=>k.char===c));const z=x.training;
      if(nextQueue.some(c=>!c)||!a.integer(z.total,1,data.length)||!a.integer(z.done,0,z.total)||z.done+nextQueue.length!==z.total||!a.integer(z.correct,0,z.done)||!Array.isArray(z.weak)||z.weak.length!==z.done-z.correct||z.weak.some(c=>!data.some(k=>k.char===c)))return false;
      nextStats={type:z.type,total:z.total,done:z.done,correct:z.correct,weak:[...z.weak]};
    }else{
      const q=x.quiz;
      if(!q||!Array.isArray(q.questions)||!q.questions.length||q.questions.length>30||!a.integer(q.index,0,q.questions.length-1)||!a.integer(q.answered,q.index,q.questions.length)||!a.integer(q.correct,0,q.answered))return false;
      const cards=flashcardState.decks[x.lang]||[];
      const qs=q.questions.map(y=>{if(!y?.card||!str(y.prompt)||!str(y.answer))return null;
        let card;if(x.mode==='challenge'){const k=data.find(k=>k.char===y.card.kanji);if(!k||!['shape','meaning','reading','listen'].includes(y.card.proofLabel)||!['reading','meaning','listening'].includes(y.card.proofType)||!str(y.card.word)||!str(y.card.romaji))return null;card={id:k.char,kanji:k.char,proofType:y.card.proofType,proofLabel:y.card.proofLabel,word:y.card.word,romaji:y.card.romaji,meaning:y.answer};}
        else{const c=cards.find(c=>String(c.id)===String(y.card.id));if(!c||c.word!==y.card.word||c.meaning!==y.card.meaning||c.romaji!==y.card.romaji)return null;card={...c};}
        if(x.kind==='match')return {card,prompt:y.prompt,answer:y.answer};
        if(!Array.isArray(y.options)||!y.options.length||y.options.length>4||!y.options.every(str)||!y.options.includes(y.answer)||!Array.isArray(y.aliases)||!y.aliases.every(str))return null;
        return {card,prompt:y.prompt,answer:y.answer,options:[...y.options],aliases:[...y.aliases]};});
      if(qs.some(y=>!y))return false;
      let match=null,result=null;
      if(x.kind==='match'){const m=q.match,group=qs.slice(q.index,q.index+5),n=group.length;const indices=v=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(i=>a.integer(i,0,n-1));if(!m||!indices(m.words)||m.words.length!==n||!indices(m.meanings)||m.meanings.length!==n||!indices(m.done)||!indices(m.attempted)||m.done.some(i=>!m.attempted.includes(i))||q.answered!==q.index+m.attempted.length||!(m.picked===null||a.integer(m.picked,0,n-1)))return false;match={group,words:m.words,meanings:m.meanings,picked:m.picked,done:new Set(m.done),attempted:new Set(m.attempted),feedback:str(m.feedback)?m.feedback:''};}
      else{if(q.answered!==q.index+(q.result?1:0))return false;if(q.result){if(typeof q.result.correct!=='boolean'||!str(q.result.input))return false;result={correct:q.result.correct,input:q.result.input,index:a.integer(q.result.index,0,3)?q.result.index:undefined};}}
      nextSession={owner:gameState,questions:qs,index:q.index,correct:q.correct,answered:q.answered,result,match};
    }
    mode=x.mode;lang=x.lang;kind=x.kind;tier=x.tier;direction=x.direction;hintMode=x.hintMode;hintShown=x.hintShown===true;gatewayGroup=mode==='quiz'?'vocab':'kanji';session=nextSession;kanjiQueue=nextQueue;kanji=nextQueue[0]||null;trainingStats=nextStats;sessionSummary=null;learningMode=nextStats?.type==='learn';reviewMode=nextStats?.type==='review';reviewOwner=nextStats?gameState:null;reviewStarted=reviewMode?nextStats.total:0;learnCheck=learningMode&&x.learnCheck===true;revealed=x.revealed===true;reviewRewardText='';drawn=[];notice='';paused=true;return true;
  }
function pauseCheckpoint(){
    const base={mode,lang,kind,tier,direction,hintMode,hintShown};
    if(isQuiz()){
      const {questions,index,correct,answered,result,match}=session;
      base.quiz={questions,index,correct,answered,result,match:match?{words:match.words,meanings:match.meanings,picked:match.picked,done:[...match.done],attempted:[...(match.attempted||[])],feedback:match.feedback}:null};
    }else{base.queue=kanjiQueue.map(k=>k.char);base.training=trainingStats;base.learnCheck=learnCheck;base.revealed=revealed;}
    if(!window.R363Academy.store('academy',base))return false;paused=true;stopSpeech();return true;
  }
function render(){
    if(session&&session.owner!==gameState){session=null;paused=false;}
    if(reviewOwner&&reviewOwner!==gameState){
      reviewStarted=0;
      reviewMode=false;
      learningMode=false;
      learnCheck=false;
      kanjiQueue=[];
      kanji=null;
      reviewRewardText='';
      reviewOwner=null;
      trainingStats=null;
      sessionSummary=null;
    }
    if(!activeSession())paused=false;
    stopAnimation();
    drawing=null;
    renderNav();
    study.hidden=mode!=='study';
    root.hidden=mode==='study';
    if(mode==='study')return;
    root.dataset.academyMode=mode;
    if(paused&&activeSession()&&window.R363Academy){root.innerHTML=window.R363Academy.resumeMarkup(isQuiz()?`${session.answered}/${session.questions.length}`:`${trainingStats?.done||0}/${trainingStats?.total||0}`);return;}
    root.innerHTML=(isQuiz()?quizPanel():kanjiPanel())+`<p id="v89-notice" role="status" class="v89-warn">${esc(notice)}</p>`;
    if(mode==='kanji')bindDrawing();
  }
async function click(e){
    if(dialogOpen)return;
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(!b.dataset.act&&!b.dataset.mode)return;
    const act=b.dataset.act;
    if(paused&&activeSession()){
      if(act==='r363-resume'){if(!window.R363Academy.consume('academy'))return;paused=false;if(kind==='listen')listenVoice=voices()[0]||null;render();}
      else if(act==='r363-discard'){const ok=await (window.R363Academy?.discardNoConfirm?.()??window.R363Academy?.discard?.());if(ok&&paused&&window.R363Academy.consume('academy')){paused=false;session=null;learningMode=false;learnCheck=false;reviewMode=false;reviewStarted=0;trainingStats=null;kanjiQueue=[];kanji=null;render();}}
      return;
    }
    if(session&&session.owner!==gameState||reviewOwner&&reviewOwner!==gameState){
      render();
      return;
    }
    if(!['answer','match-meaning','kanji-good','kanji-bad','kanji-hard','kanji-easy','learn-answer'].includes(act))SoundFX.playClick();
    notice='';
    if(b.dataset.mode){
      if(mode===b.dataset.mode)return;
      if(mode==='kanji'&&(learningMode||reviewMode)&&kanji){
        if(!await kanjiDialog(t('SYSTEM NOTIFICATION','SYSTEM NOTIFICATION','システム通知'),t('Tutup sesi Kanji? Progres tersimpan tetap aman.','Close Kanji session? Saved progress is kept.','漢字セッションを終了しますか？保存済みの進捗は残ります。'),true,L('Akhiri sesi','End session','終了')))return;
        learningMode=false;
        learnCheck=false;
        reviewMode=false;
        reviewStarted=0;
        trainingStats=null;
        kanjiQueue=[];
        kanji=null;
      }
      if(isQuiz()&&session&&!session.finished&&!await kanjiDialog(t('SYSTEM NOTIFICATION','SYSTEM NOTIFICATION','システム通知'),t('Akhiri sesi ini? Reward sesi belum selesai tidak diberikan.','End this session? Unfinished sessions earn no reward.','このセッションを終了しますか？未完了の報酬はありません。'),true,L('Akhiri sesi','End session','終了')))return;
      stopSpeech();
      session=null;
      if(isChallenge()&&b.dataset.mode==='quiz'){
        kind='mc';
        direction='forward';
      }
      mode=b.dataset.mode;
      render();
      return;
    }
    const i=Number(b.dataset.i);
    switch(b.dataset.act){
      case 'challenge-start':
        startChallenge(false);
        return;
      case 'challenge-missed':
        startChallenge(true);
        return;
      case 'quiz-hint':
        hintShown=!hintShown;
        break;
      case 'quiz-start':
        startQuiz(false);
        return;
      case 'quiz-missed':
        startQuiz(true);
        return;
      case 'quiz-home':
        if(session&&!session.finished&&!await kanjiDialog(t('SYSTEM NOTIFICATION','SYSTEM NOTIFICATION','システム通知'),t('Akhiri sesi?','End session?','終了しますか？'),true,L('Akhiri sesi','End session','終了')))return;
        stopSpeech();
        session=null;
        break;
      case 'answer':
        answer(session.questions[session.index].options[i],i);
        return;
      case 'quiz-next':
        stopSpeech();
        if(session.result){
          session.index++;
          session.result=null;
          hintShown=false;
          if(session.index>=session.questions.length)finishQuiz();
        }
        break;
      case 'listen':
        if(!speak(session.questions[session.index].card.word,listenVoice)){
          notice=t('Audio tidak tersedia.','Audio unavailable.','音声がありません。');
          render();
        }
        return;
      case 'match-word':
        session.match.picked=i;
        break;
      case 'match-meaning':
        matchMeaning(i);
        return;
      case 'match-next':
        if(session.match.done.size===session.match.group.length){
          session.index+=session.match.group.length;
          if(session.index<session.questions.length)prepareMatch();else finishQuiz();
        }
        break;
      case 'r363-next-review':
        window.R363Academy.nextReview();return;
      case 'kanji-learn':
        {
          const list=freshList();
          if(!list.length){
            notice=t('Target Kanji baru tercapai atau materi habis.','Daily new goal reached or no new material.','新規目標達成または教材がありません。');
            break;
          }
          if(!await kanjiDialog(t('SYSTEM NOTIFICATION','SYSTEM NOTIFICATION','システム通知'),t(`Belajar ${list.length} Kanji baru. Review mulai besok.`,`Learn ${list.length} new kanji. Review starts tomorrow.`,`新規${list.length}字。復習は明日から。`)))return;
          beginTraining('learn',list.length);
          reviewMode=false;
          reviewStarted=0;
          reviewOwner=gameState;
          learningMode=true;
          learnCheck=false;
          kanjiQueue=list;
          kanji=list[0];
          revealed=true;
          drawn=[];
          break;
        }
case 'learn-done':
        learnCurrent();
        return;
      case 'learn-answer':
        finishLearnCheck(data[i]===kanji);
        return;
case 'kanji-review':
        {
          const list=reviewList();
          const info=t(`Hari ini: ${list.length} review jatuh tempo.`,`Today: ${list.length} due reviews.`,`今日：復習${list.length}字。`);
          if(!list.length){
            await kanjiDialog(t('Review harian','Daily review','毎日の復習'),info+' '+t('Tidak ada review tersedia. Latihan bebas tetap bisa dilakukan.','No reviews available. Free practice remains available.','復習はありません。自由練習はできます。'),false);
            return;
          }
          if(!await kanjiDialog(t('Review harian','Daily review','毎日の復習'),info))return;
          beginTraining('review',list.length);
          reviewRewardText='';
          reviewStarted=list.length;
          reviewOwner=gameState;
          reviewMode=true;
          learningMode=false;
          learnCheck=false;
          kanjiQueue=list;
          kanji=kanjiQueue[0]||null;
          revealed=false;
          drawn=[];
          break;
        }
      case 'kanji-end':
        if(!await kanjiDialog(t('Akhiri sesi','End session','終了'),t('Progres yang sudah disimpan tetap aman.','Saved progress is kept.','保存済みの進捗は残ります。'),true,L('Akhiri sesi','End session','終了')))return;
        learningMode=false;
        learnCheck=false;
        reviewMode=false;
        reviewStarted=0;
        trainingStats=null;
        kanjiQueue=[];
        kanji=null;
        drawn=[];
        break;
      case 'kanji-weak':
        {
          const list=data.filter(k=>weakRecord(krecord(k)));
          if(!list.length){
            notice=t('Tidak ada Kanji sulit.','No weak kanji.','苦手な漢字はありません。');
            break;
          }
          tier=list[0].tier;
          mode='challenge';
          session=null;
          challengeType='mixed';
          startChallenge(true);
          return;
        }
      case 'kanji-catalog':
        trainingStats=null;
        learningMode=false;
        learnCheck=false;
        kanji=null;
        reviewMode=false;
        reviewStarted=0;
        kanjiQueue=[];
        drawn=[];
        break;
      case 'kanji-select':
        learningMode=false;
        learnCheck=false;
        kanji=data[i];
        reviewMode=false;
        reviewStarted=0;
        kanjiQueue=[];
        revealed=true;
        drawn=[];
        break;
      case 'kanji-prev':
      case 'kanji-next':
        kanji=data[(data.indexOf(kanji)+(b.dataset.act==='kanji-prev'?-1:1)+data.length)%data.length];
        drawn=[];
        break;
      case 'kanji-reveal':
        revealed=true;
        break;
      case 'kanji-animate':
        animate();
        return;
      case 'draw-undo':
        drawn.pop();
        paint();
        return;
      case 'draw-clear':
        drawn=[];
        paint();
        return;
      case 'draw-check':
        checkDrawing();
        return;
      case 'kanji-good':
        rating('good');
        return;
      case 'kanji-bad':
        rating('bad');
        return;
      case 'kanji-hard':
        rating('hard');
        return;
      case 'kanji-easy':
        rating('easy');
        return;
    }
    render();
  }
nav.addEventListener('click',click);
  root.addEventListener('click',click);
  root.addEventListener('submit',e=>{
    if(e.target.id!=='v89-answer-form')return;
    e.preventDefault();
    const value=$('v89-answer')?.value;
    if(value?.trim()){
      answer(value,-1);
    }
  });
  root.addEventListener('change',e=>{
    if(dialogOpen)return;
    if(e.target.id==='v89-lang')lang=e.target.value;else if(e.target.id==='v89-kind')kind=e.target.value;else if(e.target.id==='v89-count')count=Number(e.target.value);else if(e.target.id==='v89-direction')direction=e.target.value;else if(e.target.id==='v90-hint-mode')hintMode=e.target.value;else if(e.target.id==='v92-reading'){
      commit(s=>s.readingMode=e.target.value==='kana'?'kana':'romaji');
    }else if(e.target.id==='v91-goal'){
      const n=Number(e.target.value);
      if([3,5,10,15].includes(n))commit(s=>s.dailyGoal=n);
      learningMode=false;
      learnCheck=false;
      reviewMode=false;
      reviewStarted=0;
      kanji=null;
      kanjiQueue=[];
    }else if(e.target.id==='v90-tier'){
      learningMode=false;
      learnCheck=false;
      tier=e.target.value;
      if(mode==='kanji'){
        kanji=null;
        reviewMode=false;
        reviewStarted=0;
        kanjiQueue=[];
      }
    }else if(e.target.id==='v90-challenge-type')challengeType=e.target.value;else return;
    SoundFX.playClick();
    notice='';
    render();
  });
window.addEventListener('system-language-changed',render);
  window.addEventListener('v89-voices-changed',()=>{
    if(isQuiz()&&!session)render();
  });
  window.addEventListener('v89-voice-error',()=>{
    if(!isQuiz()||kind!=='listen')return;
    notice=t('Audio offline gagal. Coba mode lain.','Offline audio failed. Try another mode.','オフライン音声に失敗しました。別の形式をお試しください。');
    const n=$('v89-notice');
    if(n)n.textContent=notice;
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopSpeech();
  });
  try{
    speechSynthesis.addEventListener('voiceschanged',()=>{
      if(isQuiz()&&!session)render();
    });
  }catch(_){}
async function openGroup(group){
    if(!['vocab','kanji'].includes(group)||dialogOpen)return false;
    restoreCheckpoint();
    const wasPaused=paused;
    if(activeSession()){
      if(paused){render();return true;}
      if((group==='vocab'&&mode==='quiz')||(group==='kanji'&&['kanji','challenge'].includes(mode))){gatewayGroup=group;render();return true;}
      // Existing mode-change confirmation handles discarding another group's live session.
      paused=false;
    }
    const desired=group==='vocab'?'study':'kanji';
    const b=document.createElement('button');
    b.dataset.mode=desired;
    await click({target:b});
    if(mode!==desired){paused=wasPaused;render();return false;}
    gatewayGroup=group;
    renderNav();
    return true;
  }
function remainingQuiz(){return Math.max(0,2-(Number(state().rewards?.[date()]?.quiz)||0));}
function quotaHint(){return '<p class="v90-reward">'+esc(t('Minimal 10 jawaban. Sisa reward kuis hari ini','At least 10 answers. Quiz rewards left today','10問以上回答。本日の残り報酬回数'))+' · '+remainingQuiz()+'/2</p>';}
window.V89Academy={remainingQuiz,
    stopSpeech,
    openGroup,
    sessionActive:activeSession,
    sessionPaused:()=>paused,
    pauseSession:pauseCheckpoint,
    kanaQuizReward(total,correct){
      if(total!==10||!Number.isInteger(correct)||correct<8||correct>total)return t('Reward: 10 soal, minimal 8 benar.','Reward: 10 questions, at least 8 correct.','報酬：10問中8問以上正解。');
      const result=reward('quiz',total,correct);
      if(/^\+/.test(result))spawnFloatingReward(result);
      return result;
    },
    async startDueReview(){if(activeSession())return false;const b=document.createElement('button');b.dataset.act='kanji-review';await click({target:b});return reviewMode;},
    reviewCounts:()=>({kanji:reviewList().length}),
    masteryCounts:()=>['N5','N4'].map(tier=>{
      const items=data.filter(k=>k.tier===tier),r=state().kanji;
      return {
        total:items.length,
        studied:items.filter(k=>r[k.char]?.first).length,
        mastered:items.filter(k=>mastered(r[k.char])).length,
        due:items.filter(k=>r[k.char]?.first&&due(k)).length
      }
    }),
    refresh:()=>{
      restoreCheckpoint();
      if(paused||mode==='study'||isQuiz()&&!session||mode==='kanji'&&!kanji)render();
    }
  };
  render();
})();
