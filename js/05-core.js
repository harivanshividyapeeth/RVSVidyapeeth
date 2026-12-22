const RVS_PDF_B64="";
function rvsPdfFix(t){return t.split("__RVS_PDF__").join(RVS_PDF_B64)}
const TEST_DATA="";
// Screen navigation is added to browser history so Android/mobile Back returns
// to the previous section instead of closing the single-file app immediately.
function renderScreen(id){
  document.querySelectorAll('main > section').forEach(x=>x.hidden=(x.id!==id));
  const liveQuiz=id==='vocab-live-test';
  if(!liveQuiz && typeof activeVocabTimer!=='undefined' && activeVocabTimer){clearInterval(activeVocabTimer);activeVocabTimer=null;}
  const outerHeader=document.querySelector('body > header');
  const outerFooter=document.querySelector('body > footer');
  if(outerHeader)outerHeader.style.display=liveQuiz?'none':'';
  if(outerFooter)outerFooter.style.display=liveQuiz?'none':'';
  window.scrollTo(0,0);
}
// Vocabulary content is sourced from the user's uploaded PDFs; source text is preserved.
const vocabTopics=[
{id:'ows',name:'One Word Substitution (OWS)',icon:'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',desc:'Choose the correct word for the given phrase'},
{id:'idioms',name:'Idioms & Phrases',icon:'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',desc:'Identify the correct meaning of each idiom'},
{id:'synonyms',name:'Synonyms',icon:'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></svg>',desc:'Practice synonyms'},
{id:'antonyms',name:'Antonyms',icon:'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg>',desc:'Practice antonyms'},
{id:'spellings',name:'Correct Spellings',icon:'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l5-11 5 11M5 13h6M14 15l3 3 5-7"/></svg>',desc:'Identify the correct spelling'},
{id:'homonyms',name:'Homonyms',icon:'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>',desc:'Words with the same spelling or pronunciation but different meanings'}
];
const vocabGrid=document.getElementById('vocabCategoryGrid');
let activeVocabQuestions=[],activeVocabAnswers={},activeVocabReview={},activeVocabIndex=0,activeVocabTime=0,activeVocabTimer=null,activeVocabTopic='',activeVocabLabel='';
const vocabLabels={ows:'One Word Substitution',idioms:'Idioms & Phrases',synonyms:'Synonyms',antonyms:'Antonyms',spellings:'Correct Spellings',homonyms:'Homonyms'};
function escV(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function vocabShuffle(a){return [...a].sort(()=>Math.random()-.5)}
function uniqueOptions(correct,pool){let seen=new Set([String(correct).toLowerCase()]);let wrong=vocabShuffle(pool.filter(x=>x&& !seen.has(String(x).toLowerCase()) && (seen.add(String(x).toLowerCase()),true))).slice(0,3);return wrong.length===3?vocabShuffle([correct,...wrong]):null;}
function vocabSpellingChoices(word){const w=String(word);const c=[];const add=x=>{if(x&&x.toLowerCase()!==w.toLowerCase()&&!c.some(y=>y.toLowerCase()===x.toLowerCase()))c.push(x)};for(let i=1;i<w.length-1;i++){add(w.slice(0,i)+w.slice(i+1));add(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));add(w.slice(0,i)+w[i]+w[i]+w.slice(i+1));if('aeiou'.includes(w[i].toLowerCase())){const v='aeiou',j=v.indexOf(w[i].toLowerCase());add(w.slice(0,i)+v[(j+1)%5]+w.slice(i+1));}}return c.slice(0,3);}
function vocabMakeQuestions(topic,letters){
 const all=RVS_VOCAB_QUIZ.entries[topic]||[];let set;if(letters==='ALL')set=all;else if(String(letters).includes('|')){const [ls,start,count]=String(letters).split('|');set=all.filter(x=>x.letter===ls).slice(Number(start),Number(start)+Number(count));}else set=all.filter(x=>letters.includes(x.letter));const qs=[];
 if(topic==='ows'||topic==='idioms'){
  const usable=set.filter(x=>x.word&&x.meaning);
  for(const x of usable){
   if(topic==='ows'){
    if(x.word.toLowerCase()==='philatelist'){
     qs.push({prompt:'Choose the correct one-word substitute for: “A person who collects and studies postage stamps”.',options:['Numismatist','Philatelist','Cartographer','Philanthropist'],answer:'Philatelist',explain:'SSC CGL Tier-I • 26 Sep 2025 Shift 3 PYQ. Philatelist: a person who collects and studies postage stamps.'});
    }else if(x.word.toLowerCase()==='cannibal'){
     qs.push({prompt:'Choose the one-word substitute for: “One who eats human flesh.”',options:['Scavengers','Omnivores','Cannibal','Herbivores'],answer:'Cannibal',explain:'SSC CGL Tier-I • 25 Sep 2024 Shift 2 PYQ. Cannibal: one who eats human flesh.'});
    }else{
     const opts=uniqueOptions(x.word,usable.filter(y=>y.word!==x.word).map(y=>y.word));
     if(opts)qs.push({prompt:'Choose the correct one-word substitute for: '+x.meaning,options:opts,answer:x.word,explain:x.word+' — '+x.meaning});
    }
   }else{
    const opts=uniqueOptions(x.meaning,usable.filter(y=>y.word!==x.word).map(y=>y.meaning));
    if(opts)qs.push({prompt:'Choose the correct meaning of the idiom: “'+x.word+'”',options:opts,answer:x.meaning,explain:x.word+' — '+x.meaning});
   }
  }
 }else if(topic==='synonyms'||topic==='antonyms'){
  const key=topic==='synonyms'?'synonyms':'antonyms';
  for(const x of set){const correct=(x[key]||[])[0];if(!correct)continue;
   if(topic==='antonyms'&&x.word.toLowerCase()==='shallow'){
    qs.push({prompt:'Select the most appropriate antonym of “Shallow”.',options:['Green','Cold','Blue','Deep'],answer:'Deep',explain:'SSC CGL Tier-I • 25 Sep 2024 Shift 2 PYQ. Shallow ↔ Deep.'});continue;
   }
   const pool=set.filter(y=>y.word!==x.word).map(y=>y.word);const opts=uniqueOptions(correct,pool);if(opts)qs.push({prompt:'Choose the most appropriate '+(topic==='synonyms'?'synonym':'antonym')+' of “'+x.word+'”.',options:opts,answer:correct,explain:x.word+' — '+(x[key]||[]).join(', ')});}
 }else if(topic==='spellings'){
  for(const x of set){const w=x.word;const variants=vocabSpellingChoices(w);if(variants.length===3)qs.push({prompt:'Choose the correctly spelt word.',options:vocabShuffle([w,...variants]),answer:w,explain:'Correct spelling: '+w});}
 }
 return vocabShuffle(qs);
}
function vocabGroupFor(topic){
 const source=RVS_VOCAB_QUIZ.groups[topic]||[],entries=RVS_VOCAB_QUIZ.entries[topic]||[],out=[];
 source.forEach(g=>{
  const letters=String(g.letters||g.value||'');
  if(letters.length===1){
   const list=entries.filter(x=>x.letter===letters),n=list.length;
   if(n>50){for(let start=0,level=1;start<n;start+=50,level++){
    const count=Math.min(50,n-start);out.push({letters,value:letters+'|'+start+'|'+count,count,label:letters+' – Level '+level});
   }return;}
   out.push({...g,count:n||g.count});return;
  }
  out.push(g);
 });
 return out;
}
vocabTopics.forEach(topic=>{
 const card=document.createElement('button');card.className='category-card';card.innerHTML='<span class="category-icon">'+topic.icon+'</span><strong>'+topic.name+'</strong><small>'+topic.desc+'</small>';card.addEventListener('click',()=>show('vocab-topic-'+topic.id));vocabGrid.appendChild(card);
 const sec=document.createElement('section');sec.id='vocab-topic-'+topic.id;sec.hidden=true;
 sec.innerHTML='<div class="breadcrumb"><button onclick="show(\'home\')">Home</button> › <button onclick="show(\'vocabulary-quiz\')">Vocabulary Quiz</button> › '+topic.name+'</div><button class="back" onclick="show(\'vocabulary-quiz\')">← Vocabulary Topics</button><div class="welcome"><h2>'+topic.name+'</h2><p>'+topic.desc+' — letter-wise combined practice sets.</p></div><div class="vocab-test-grid"></div>';
 document.querySelector('main').appendChild(sec);const grid=sec.querySelector('.vocab-test-grid');
 if(topic.id==='homonyms'){grid.innerHTML='<div class="panel"><strong>Homonyms</strong><p>The source list for this category is not available yet. The quiz will be added as soon as the Homonyms word list is ready.</p></div>';return;}
 vocabGroupFor(topic.id).forEach(g=>{const btn=document.createElement('button');btn.className='tile vocab-set-card';btn.innerHTML='<span class="ico">'+topic.icon+'</span><strong>'+g.label+' Mock Test</strong><small>'+g.count+' source words • Timed MCQ</small>';btn.addEventListener('click',()=>startVocabMock(topic.id,g.value,g.label));grid.appendChild(btn);});
 const full=document.createElement('button');full.className='tile vocab-set-card';full.innerHTML='<span class="ico">🏆</span><strong>Full '+topic.name+' Mock</strong><small>All available words • Timed</small>';full.addEventListener('click',()=>startVocabMock(topic.id,'ALL','Full Mock'));grid.appendChild(full);
});
function startVocabMock(topic,letters,label){
 activeVocabTopic=topic;activeVocabLabel=label||'Mock Test';activeVocabQuestions=vocabMakeQuestions(topic,letters);activeVocabAnswers={};activeVocabReview={};activeVocabIndex=0;
 if(!activeVocabQuestions.length){alert('There are not enough complete source entries in this set.');return;}
 activeVocabTime=Math.max(600,Math.ceil(activeVocabQuestions.length*20));
 let sec=document.getElementById('vocab-live-test');if(!sec){sec=document.createElement('section');sec.id='vocab-live-test';document.querySelector('main').appendChild(sec);}sec.hidden=false;show('vocab-live-test');renderVocabQuestion();if(activeVocabTimer)clearInterval(activeVocabTimer);activeVocabTimer=setInterval(()=>{activeVocabTime--;const el=document.getElementById('timer');if(el)el.textContent=vocabTime(activeVocabTime);if(activeVocabTime<=0)submitVocabMock(true);},1000);
}
function vocabTime(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function vocabPromptHtml(q){
 const p=String(q.prompt||'');let instruction='',target=p;
 const rules=[
  [/^Choose the correct one-word substitute for:\s*/i,'Choose the correct one-word substitute for:'],
  [/^Choose the one-word substitute for:\s*/i,'Choose the one-word substitute for:'],
  [/^Choose the correct meaning of the idiom:\s*/i,'Choose the correct meaning of the idiom:'],
  [/^Choose the most appropriate (?:synonym|antonym) of\s*/i,'Choose the most appropriate option for:'],
  [/^Select the most appropriate antonym of\s*/i,'Select the most appropriate antonym of:'],
  [/^Choose the correctly spelt word\.?$/i,'Choose the correctly spelt word:']
 ];
 for(const [re,label] of rules){if(re.test(p)){instruction=label;target=p.replace(re,'').replace(/[“”]/g,'').replace(/[.?!]$/,'').trim();break;}}
 if(!instruction){instruction='Choose the correct answer:';target=p;}
 return '<div class="vocab-prompt"><div class="vocab-instruction">'+escV(instruction)+'</div><div class="vocab-target">'+escV(target)+'</div></div>';
}
function vocabCleanExplanation(s){let t=String(s||'').split(/\s*\|\s*/)[0].trim();t=t.replace(/(?:\s*[;•]\s*){2,}/g,' • ').replace(/\s+/g,' ').trim();return t;}
function renderVocabQuestion(){
 const q=activeVocabQuestions[activeVocabIndex],sec=document.getElementById('vocab-live-test');
 sec.innerHTML='<header class="vocab-exam-header"><div class="vocab-brand-row"><img class="vocab-logo" src="'+(document.querySelector(".logo")?.src||'')+'" alt="RVS VIDYAPEETH"><div class="vocab-brand">RVS VIDYAPEETH</div><div class="vocab-tagline">'+vocabLabels[activeVocabTopic]+' • '+activeVocabLabel+'</div></div></header><div class="vocab-exam-wrap"><div class="vocab-exam-meta"><b>'+vocabLabels[activeVocabTopic]+' – '+activeVocabLabel+'</b><span>Question '+(activeVocabIndex+1)+' of '+activeVocabQuestions.length+'</span><div class="exam-top-actions"><span class="exam-timer-chip"><small>TIME LEFT</small><strong id="timer">'+vocabTime(activeVocabTime)+'</strong></span><button class="palette-toggle" onclick="toggleVocabPalette()">☷ Question Palette</button><button class="exam-pause-top" onclick="rvsVocabExit()">⏸ Pause / Exit</button><button class="exam-submit-top" onclick="submitVocabMock(false)">Submit Test</button></div></div><div class="palette-backdrop" id="paletteBackdrop" onclick="toggleVocabPalette(false)"></div><div class="testgrid"><main><div class="question"><div class="qtop"><span id="qNumber">Question '+(activeVocabIndex+1)+' of '+activeVocabQuestions.length+'</span><span id="qState">'+(activeVocabAnswers[activeVocabIndex]?'Answered':'Not answered')+'</span></div><div class="qtext">'+vocabPromptHtml(q)+'</div><div class="options">'+q.options.map((o,i)=>'<button class="option '+(activeVocabAnswers[activeVocabIndex]===o?'selected':'')+'" onclick="chooseVocabAnswer('+i+')"><b>'+String.fromCharCode(65+i)+'.</b><span>'+escV(o)+'</span></button>').join('')+'</div><div class="actions"><button class="primary" onclick="saveVocabAnswer()">Save</button><button class="gold" onclick="toggleVocabReview()">'+(activeVocabReview[activeVocabIndex]?'Unmark Review':'Mark for Review')+'</button><button class="soft" onclick="clearVocabAnswer()">Clear Response</button></div><div class="navrow"><button class="soft" onclick="moveVocab(-1)">← Previous</button><button class="primary" onclick="moveVocab(1)">Save & Next →</button></div></div></main><aside class="panel" id="vocab-palette-panel"><button class="palette-close" onclick="toggleVocabPalette(false)" aria-label="Close palette">✕</button><div style="display:flex;justify-content:space-between;margin:10px 0"><b>Question Palette</b></div><div class="palette">'+activeVocabQuestions.map((_,i)=>'<button class="palette-btn '+(activeVocabAnswers[i]?'answered ':'')+(activeVocabReview[i]?'review ':'')+(i===activeVocabIndex?'current':'')+'" onclick="goVocabQuestion('+i+')">'+(i+1)+'</button>').join('')+'</div><div class="legend">🟩 Answered &nbsp; 🟨 Marked for review<br>⬜ Not answered &nbsp; 🟪 Answered + review</div><div class="notice">Save your answer, mark questions for review, and use the palette to revisit any question.</div></aside></div></div>';
}
function toggleVocabPalette(force){const panel=document.getElementById('vocab-palette-panel'),back=document.getElementById('paletteBackdrop');if(!panel)return;const open=typeof force==='boolean'?force:!panel.classList.contains('palette-open');panel.classList.toggle('palette-open',open);if(back)back.classList.toggle('show',open);document.body.classList.toggle('vocab-palette-lock',open&&window.matchMedia('(max-width:760px)').matches);}
function chooseVocabAnswer(i){activeVocabAnswers[activeVocabIndex]=activeVocabQuestions[activeVocabIndex].options[i];renderVocabQuestion()}
function saveVocabAnswer(){renderVocabQuestion()}
function clearVocabAnswer(){delete activeVocabAnswers[activeVocabIndex];renderVocabQuestion()}
function toggleVocabReview(){activeVocabReview[activeVocabIndex]=!activeVocabReview[activeVocabIndex];renderVocabQuestion()}
function moveVocab(d){activeVocabIndex=Math.max(0,Math.min(activeVocabQuestions.length-1,activeVocabIndex+d));renderVocabQuestion()}
function goVocabQuestion(i){activeVocabIndex=i;renderVocabQuestion()}
async function downloadVocabScorecard(data){
 data=data||window.lastVocabResult;if(!data)return;
 const logo=document.querySelector('header .logo');
 if(logo){if(!logo.complete)await new Promise(resolve=>{logo.onload=resolve;logo.onerror=resolve;});if(logo.decode){try{await logo.decode();}catch(e){}}}
 const W=1200,H=760,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
 c.fillStyle='#f5f7fb';c.fillRect(0,0,W,H);c.fillStyle='#101b32';c.fillRect(0,0,W,190);
 if(logo&&logo.complete&&logo.naturalWidth>0){try{c.drawImage(logo,72,38,112,112);}catch(e){}}
 c.fillStyle='#f5d27a';c.font='bold 48px Arial';c.textAlign='center';c.fillText('RVS VIDYAPEETH',W/2,112);
 c.fillStyle='#fff';c.font='bold 30px Arial';c.fillText('VOCABULARY MOCK TEST SCORECARD',W/2,165);
 c.fillStyle='#172033';c.font='bold 32px Arial';c.fillText(data.topic+' – '+data.label,W/2,260);
 c.font='bold 78px Arial';c.fillStyle='#244b87';c.fillText(data.correct+' / '+data.total,W/2,390);
 const metrics=[['CORRECT',data.correct],['WRONG',data.wrong],['UNATTEMPTED',data.unattempted],['ACCURACY',data.accuracy+'%']];
 metrics.forEach((m,i)=>{const x=90+i*280;c.fillStyle='#fff';c.fillRect(x,470,240,150);c.strokeStyle='#e8a317';c.lineWidth=3;c.strokeRect(x,470,240,150);c.fillStyle='#14213d';c.font='bold 42px Arial';c.fillText(String(m[1]),x+120,535);c.font='bold 20px Arial';c.fillText(m[0],x+120,580);});
 c.fillStyle='#667085';c.font='18px Arial';c.fillText('LEARN • PRACTICE • ACHIEVE',W/2,700);
 const a=document.createElement('a');a.download='RVS_Vidyapeeth_Vocabulary_Scorecard.png';a.href=canvas.toDataURL('image/png');a.click();
}
function submitVocabMock(auto=false){
 if(activeVocabTimer)clearInterval(activeVocabTimer);
 const total=activeVocabQuestions.length,attempted=Object.keys(activeVocabAnswers).length;
 const correct=activeVocabQuestions.filter((q,i)=>activeVocabAnswers[i]===q.answer).length,wrong=attempted-correct,unattempted=total-attempted;
 const accuracy=attempted?correct/attempted*100:0,percentage=total?correct/total*100:0;
 const result={topic:vocabLabels[activeVocabTopic],label:activeVocabLabel,total,attempted,correct,wrong,unattempted,accuracy:accuracy.toFixed(2),percentage:percentage.toFixed(2)};window.lastVocabResult=result;
 const sec=document.getElementById('vocab-live-test');
 sec.innerHTML='<header class="vocab-exam-header"><div class="vocab-brand-row"><div class="vocab-brand">RVS VIDYAPEETH</div><div class="vocab-tagline">'+vocabLabels[activeVocabTopic]+' • RESULT</div></div></header><div class="vocab-exam-wrap vocab-result-wrap"><div class="welcome"><h2>Test Result</h2><p>'+vocabLabels[activeVocabTopic]+' – '+activeVocabLabel+(auto?' • Time over':'')+'</p></div><div class="vocab-result-grid"><div><strong>'+correct+'/'+total+'</strong><small>Score</small></div><div><strong>'+correct+'</strong><small>Correct</small></div><div><strong>'+wrong+'</strong><small>Incorrect</small></div><div><strong>'+unattempted+'</strong><small>Unattempted</small></div><div><strong>'+accuracy.toFixed(2)+'%</strong><small>Accuracy (Correct ÷ Attempted)</small></div><div><strong>'+percentage.toFixed(2)+'%</strong><small>Score Percentage</small></div></div><div class="vocab-download-row"><button class="primary" onclick="downloadVocabScorecard()">⬇ Download Scorecard</button></div><div class="panel vocab-answer-review"><h3>Answer Review</h3>'+activeVocabQuestions.map((q,i)=>'<div class="vocab-review"><b>Q'+(i+1)+'. '+vocabPromptHtml(q)+'</b><p>Your answer: '+escV(activeVocabAnswers[i]||'Not attempted')+'</p><p class="correct-answer">Correct answer: '+escV(q.answer)+'</p><small>'+escV(vocabCleanExplanation(q.explain))+'</small></div>').join('')+'</div><div class="vocab-nav"><button class="secondary" onclick="show(\'vocab-topic-'+activeVocabTopic+'\')">Back to Vocabulary</button><button class="primary" onclick="startVocabMock(\''+activeVocabTopic+'\',\'ALL\',\'Full Mock\')">Retake Full Test</button></div></div>';
}

history.replaceState({rvsScreen:'home',base:true},'',location.href);
history.pushState({rvsScreen:'home',guard:true},'',location.href);
function show(id){
  history.pushState({rvsScreen:id},'',location.href);
  renderScreen(id);
}
window.__rvsMockActive=false;
window.addEventListener('message',function(event){
  if(!event.data||!event.data.rvsMock)return;
  if(event.data.rvsMock==='active')window.__rvsMockActive=true;
  if(['paused','exited'].includes(event.data.rvsMock)){window.__rvsMockActive=false;history.back();}
  if(event.data.rvsMock==='finished')window.__rvsMockActive=false;
});
window.addEventListener('popstate',function(event){
  const id=event.state && event.state.rvsScreen ? event.state.rvsScreen : 'home';
  if(window.__rvsTypingActive && id!=='typing-lab'){history.pushState({rvsScreen:'typing-lab',guard:true},'',location.href);if(window.rvsTypingExit)window.rvsTypingExit();return;}
  if(window.__rvsVocabActive && id!=='vocab-live-test'){history.pushState({rvsScreen:'vocab-live-test',guard:true},'',location.href);if(window.rvsVocabExit)window.rvsVocabExit();return;}
  if(window.__rvsMockActive && id!=='test'){
    history.pushState({rvsScreen:'test',guard:true},'',location.href);
    const frame=document.getElementById('testFrame');
    if(frame&&frame.contentWindow)frame.contentWindow.postMessage({rvsMock:'request-exit'},'*');
    return;
  }
  renderScreen(id);
  if(id==='home' && !(event.state && event.state.guard))history.pushState({rvsScreen:'home',guard:true},'',location.href);
});
const RVS_TEST_FILES={"T0": "tests/cspdcl-deo-2019-08-22-shift2.html", "SHIFT1": "tests/csphcl-deo-2019-08-22-shift1.html", "SHIFT24": "tests/csphcl-deo-2019-08-24-shift2.html", "TRIBE1": "tests/cg-tribes-1.html", "TRIBE2": "tests/cg-tribes-2.html"};
/* Tests load only when a student opens them (index.html stays light). mock-loader.js may still put a base64 page in EXTRA_TEST_DATA. */
function rvsLoadTest(key){
  const enc=EXTRA_TEST_DATA[key];
  if(typeof enc==='string'&&enc){const bytes=Uint8Array.from(atob(enc),c=>c.charCodeAt(0));return Promise.resolve(new TextDecoder('utf-8').decode(bytes));}
  const f=RVS_TEST_FILES[key];
  if(!f){const dyn=window.rvsDynTest&&window.rvsDynTest(key);return dyn||Promise.reject(new Error('unknown test '+key));}
  return fetch(f+'?v=20261221').then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.text();});
}
let rvsOpening=0;
function rvsOpenFrame(key){
  const my=++rvsOpening,cfg=window.__rvsCfg;
  const t=setTimeout(()=>{if(my===rvsOpening&&window.rvsToast)rvsToast('Loading test…')},350);
  rvsLoadTest(key).then(html=>{
    clearTimeout(t);if(my!==rvsOpening)return;window.__rvsCfg=cfg;
    const decoded=rvsPdfFix(html);
    document.getElementById('testFrame').srcdoc=window.rvsFrameFx?rvsFrameFx(decoded):decoded;
    window.__rvsMockActive=false;show('test');
  }).catch(e=>{clearTimeout(t);console.warn('[RVS] test load failed',e);window.__rvsCfg=null;alert('This test could not be loaded. Please check your internet connection and try again.');});
}
function openTest(){rvsOpenFrame('T0')}
const EXTRA_TEST_DATA={};
function openExtraTest(which){
  if(!which)return;
  rvsOpenFrame(which);
}
document.getElementById('mode').addEventListener('click',()=>{document.body.classList.toggle('dark');document.getElementById('mode').innerHTML=document.body.classList.contains('dark')?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';});
