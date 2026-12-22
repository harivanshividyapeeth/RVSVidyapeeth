/* ===== RVS Step 9: toast, home slider, search, nav, vocab pause/exit ===== */
(function(){
 var $=function(i){return document.getElementById(i)};
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function fmt(n){n=Math.max(0,n|0);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}

 /* toast */
 var tt;window.rvsToast=function(msg){var t=$('rvsToast');if(!t){t=document.createElement('div');t.id='rvsToast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2600)};

 /* greeting + stats */
 (function(){var h=new Date().getHours(),g=h<5?'Good night 🌙':h<12?'Good morning ☀️':h<17?'Good afternoon 🌤️':'Good evening 🌆';var el=$('hpGreet');if(el)el.textContent=g;
  try{var e=RVS_VOCAB_QUIZ.entries,n=0;Object.keys(e).forEach(function(k){n+=(e[k]||[]).length});if(n&&$('hpWords'))$('hpWords').textContent=n.toLocaleString('en-IN')+'+'}catch(x){}})();


 /* search */
 (function(){
  var inp=$('hpSearch'),box=$('hpResults');if(!inp)return;
  function items(){
   var a=[
    {i:'📝',t:'Mock Test',s:'Sectional and exam-based tests',f:function(){show('mock')}},
    {i:'📁',t:'Maths – Sectional Mock Tests',s:'Mock Test › Maths',f:function(){show('maths')}},
    {i:'📄',t:'CSPDCL DEO • 22 Aug 2019 • Shift 2',s:'Maths mock test',f:function(){openTest()}},
    {i:'📄',t:'CSPHCL DEO • 22 Aug 2019 • Shift 1',s:'Maths mock test',f:function(){openExtraTest('SHIFT1')}},
    {i:'📄',t:'CSPHCL DEO • 24 Aug 2019 • Shift 2',s:'Maths mock test',f:function(){openExtraTest('SHIFT24')}},
    {i:'📁',t:'Chhattisgarh Tribes',s:'Mock Test › Chhattisgarh GK',f:function(){show('mock-cg-tribes')}},
    {i:'📄',t:'Chhattisgarh Tribe - 1',s:'Chhattisgarh tribes mock test',f:function(){openExtraTest('TRIBE1')}},
    {i:'📄',t:'Chhattisgarh Tribe - 2',s:'Chhattisgarh tribes mock test',f:function(){openExtraTest('TRIBE2')}},
    {i:'🔤',t:'Vocabulary Quiz',s:'All vocabulary topics',f:function(){show('vocabulary-quiz')}},
    {i:'🗓',t:'Daily Quiz',s:'5 Maths • 5 English • 5 GS every day',f:function(){show('daily-quiz')}},
    {i:'🎓',t:'Free Classes',s:'YouTube class folders',f:function(){show('freeclasses')}}
   ];
   try{vocabTopics.forEach(function(t){a.push({i:t.icon,t:t.name,s:'Vocabulary Quiz • '+t.desc,f:function(){show('vocab-topic-'+t.id)}})})}catch(e){}
   /* NEW: admin panel (CMS) aur mock-list.json se aaye saare folders/tests bhi search me (jo HTML me likhe nahi hain) */
   try{
    var seen={};a.forEach(function(x){seen[x.t.toLowerCase()]=1});
    [].forEach.call(document.querySelectorAll('main > section .panel'),function(p){
     if(p.style.cursor==='default'||(!p.onclick&&!p.getAttribute('onclick')))return;
     var st=p.querySelector('strong'),t=st&&st.textContent.trim();if(!t||seen[t.toLowerCase()])return;seen[t.toLowerCase()]=1;
     var sec=p.closest('section'),h=sec&&sec.querySelector('.welcome h2'),sm=p.querySelector('small');
     var folder=/folder|📁/.test((p.querySelector('.ico')||{}).textContent||'')||!!p.querySelector('.ico svg path[d^="M3 7a2"]');
     a.push({i:folder?'📁':'📄',t:t,s:(h?h.textContent.trim():'')+(sm&&sm.textContent?' • '+sm.textContent.trim():''),f:function(){p.click()}});
    });
   }catch(e){}
   return a;
  }
  inp.addEventListener('input',function(){
   var q=inp.value.trim().toLowerCase();if(!q){box.hidden=true;return}
   var ws=q.split(/\s+/).filter(Boolean);var r=items().filter(function(x){var h=(x.t+' '+x.s).toLowerCase();return ws.every(function(w){return h.indexOf(w)>-1})}).slice(0,8);
   box.innerHTML=r.length?'':'<div class="none">No results found. Try “mock”, “idioms” or “maths”.</div>';
   r.forEach(function(x){var b=document.createElement('button');b.innerHTML='<span class="r-ico">'+x.i+'</span><span><strong>'+esc(x.t)+'</strong><small>'+esc(x.s)+'</small></span>';b.onclick=function(){box.hidden=true;inp.value='';x.f()};box.appendChild(b)});
   box.hidden=false;
  });
  document.addEventListener('click',function(e){if(!e.target.closest('.hp-search'))box.hidden=true});
 })();

 /* NEW: home par "Latest Mock Tests": mock-list.json ke har folder ka sabse naya test sabse upar, phir purane tests (kul 5) */
 window.rvsHomeLatest=function(list){
  var box=$('hpLatest');if(!box||!list||!list.length)return;
  [].forEach.call(box.querySelectorAll('[data-dyn]'),function(n){n.remove()});
  var first=box.firstChild;
  list.slice(0,2).forEach(function(x){
   var d=document.createElement('div');d.className='hp-test';d.dataset.dyn=1;d.setAttribute('onclick',"openExtraTest('"+String(x.key).replace(/[^\w-]/g,'')+"')");
   d.innerHTML='<span class="ico">'+x.ico+'</span><div><strong></strong>'+(x.chips||'<small></small>')+'</div><button class="hp-start">Start</button>';
   d.querySelector('strong').textContent=x.name;if(!x.chips)d.querySelector('small').textContent=x.folder||'';
   box.insertBefore(d,first);
  });
  var all=box.querySelectorAll('.hp-test');for(var i=3;i<all.length;i++)all[i].remove();
  if(window.rvsHeroRefresh)rvsHeroRefresh();
 };

 /* NEW: home hero (greeting, date, real stats, one-tap start) + exam chips */
 (function(){
  var nf=function(n){return n>=100?(Math.floor(n/10)*10).toLocaleString('en-IN')+'+':String(n)};
  window.rvsHeroRefresh=function(){
   try{
    var hr=new Date().getHours(),g=$('hhGreet');if(g)g.textContent=hr<5?'Good night 🌙':hr<12?'Good morning ☀️':hr<17?'Good afternoon 🌤️':'Good evening 🌆';
    var d=$('hhDate');if(d)d.textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
    var nm=(($('hpName')||{}).textContent||'').trim();if(!nm||nm==='Welcome')nm='Student';if(nm.indexOf('@')>-1)nm=nm.split('@')[0];
    var first=nm.split(/\s+/)[0];first=first.charAt(0).toUpperCase()+first.slice(1);
    var n=$('hhName');if(n)n.textContent=first;var av=$('hhAv');if(av)av.textContent=first.charAt(0).toUpperCase();
    var T=window.RVS_TESTS||{},ks=Object.keys(T),q=0;ks.forEach(function(k){q+=+T[k].total||0});
    var cms=document.querySelectorAll('main > section .panel[data-tab="3"],main > section [data-cms] .panel[data-tab="3"]').length;
    $('hsTests').textContent=nf(ks.length+cms);$('hsQs').textContent=nf(q);
    var w=0;try{Object.keys(RVS_VOCAB_QUIZ.entries).forEach(function(k){w+=(RVS_VOCAB_QUIZ.entries[k]||[]).length})}catch(e){}
    $('hsWords').textContent=nf(w);
    var cta=$('hhCta');if(cta){cta.textContent=window.rvsDailyDone&&rvsDailyDone()?'▶ Take a mock test':'▶ Start today\'s Daily Quiz'}
   }catch(e){}
  };
  var cta=$('hhCta');if(cta)cta.onclick=function(){
   if(!(window.rvsDailyDone&&rvsDailyDone())){show('daily-quiz');return}
   var t=document.querySelector('#hpLatest .hp-test:not(.hp-skel)');if(t)t.click();else show('mock');
  };
  var ex=$('hpExams');if(ex)ex.addEventListener('click',function(e){
   var b=e.target.closest('button[data-c]');if(!b)return;show('mock');
   var c=b.dataset.c,tries=0,go=function(){var x=document.querySelector('#mock .rvs-cats button[data-c="'+c+'"]');if(x){x.click();try{x.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}}else if(++tries<20)setTimeout(go,150)};setTimeout(go,180);
  });
  setTimeout(function(){[].forEach.call(document.querySelectorAll('#hpLatest .hp-skel'),function(n){n.remove()})},6000);
  rvsHeroRefresh();setTimeout(rvsHeroRefresh,1500);setTimeout(rvsHeroRefresh,4000);
 })();

 /* bottom nav */
 (function(){
  var nav=document.createElement('nav');nav.className='hp-nav';nav.id='hpNav';
  nav.innerHTML='<button data-g="home"><b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg></b>Home</button><button data-g="mock"><b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg></b>Mock Tests</button><button data-g="vocabulary-quiz"><b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5c3-1 6.5-1 10 1 3.5-2 7-2 10-1v13c-3-1-6.5-1-10 1-3.5-2-7-2-10-1z"/><path d="M12 6.5v13"/></svg></b>Vocabulary</button><button data-g="freeclasses"><b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg></b>Classes</button>';
  document.body.appendChild(nav);
  nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.g)});
  window.hpNavActive=function(id){var g='home';if(/^(mock|maths|cspdcl|test)/.test(id))g='mock';else if(/^vocab/.test(id))g='vocabulary-quiz';else if(/^free/.test(id))g='freeclasses';[].forEach.call(nav.children,function(b){b.classList.toggle('on',b.dataset.g===g)})};
  hpNavActive('home');
 })();

 /* ===== modal ===== */
 function modal(o){
  var el=$('rvsModal');if(!el){el=document.createElement('div');el.id='rvsModal';document.body.appendChild(el)}
  var h='<div class="rm-card" role="dialog" aria-modal="true"><div class="rm-ico">'+o.icon+'</div><h3>'+esc(o.title)+'</h3><p class="rm-msg">'+o.msg+'</p>';
  if(o.stats)h+='<div class="rm-stats">'+o.stats.map(function(s){return '<div><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>'}).join('')+'</div>';
  if(o.note)h+='<div class="rm-note">'+o.note+'</div>';
  o.buttons.forEach(function(b,k){h+='<button type="button" class="rm-btn '+b.c+'" data-k="'+k+'">'+b.t+(b.s?'<small>'+b.s+'</small>':'')+'</button>'});
  if(o.err)h+='<div class="rm-err">'+o.err+'</div>';
  el.innerHTML=h+'</div>';
  el.onclick=function(e){var b=e.target.closest('.rm-btn');if(b)o.buttons[+b.dataset.k].f()};
  el.classList.add('open');
 }
 function closeModal(){var el=$('rvsModal');if(el)el.classList.remove('open')}
 window.rvsModal=modal;window.rvsCloseModal=closeModal;

 /* ===== vocabulary mock: autosave, pause, exit ===== */
 var KEYP='RVS_VOCAB_SAVE::',curKey='',curLetters='',dlgOpen=false;
 window.__rvsVocabActive=false;
 function saveV(){
  if(!window.__rvsVocabActive||!curKey)return false;
  try{localStorage.setItem(curKey,JSON.stringify({v:1,ts:Date.now(),topic:activeVocabTopic,letters:curLetters,label:activeVocabLabel,qs:activeVocabQuestions,ans:activeVocabAnswers,rev:activeVocabReview,idx:activeVocabIndex,time:activeVocabTime}));return true}catch(e){return false}
 }
 function clearSave(){try{if(curKey)localStorage.removeItem(curKey)}catch(e){}}
 function stopTimer(){if(activeVocabTimer){clearInterval(activeVocabTimer);activeVocabTimer=null}}
 function startTimer(){
  stopTimer();var c=0;
  activeVocabTimer=setInterval(function(){
   activeVocabTime--;var el=$('timer');if(el)el.textContent=vocabTime(activeVocabTime);
   if(++c%5===0)saveV();
   if(activeVocabTime<=0)submitVocabMock(true);
  },1000);
 }
 function stats(){var ans=Object.keys(activeVocabAnswers).length,rev=Object.keys(activeVocabReview).filter(function(k){return activeVocabReview[k]}).length;return {ans:ans,rev:rev,total:activeVocabQuestions.length}}
 function activate(key,letters){curKey=key;curLetters=letters;window.__rvsVocabActive=true;dlgOpen=false;startTimer();saveV()}
 function leave(msg){
  window.__rvsVocabActive=false;dlgOpen=false;closeModal();stopTimer();
  var topic=activeVocabTopic;history.back();
  setTimeout(function(){var s=$('vocab-live-test');if(s&&!s.hidden){show('vocab-topic-'+topic)}if(msg)rvsToast(msg)},350);
 }

 /* start / resume */
 var origStart=startVocabMock;
 startVocabMock=function(topic,letters,label,fresh){
  var key=KEYP+topic+'::'+letters,saved=null;
  if(!fresh){try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}}
  if(saved&&saved.v===1&&saved.qs&&saved.qs.length&&saved.time>0){
   var n=Object.keys(saved.ans||{}).length;
   modal({icon:'📌',title:'Saved attempt found',msg:esc(vocabLabels[topic]+' – '+(saved.label||label))+'<br>You have an unfinished test. Would you like to continue it?',
    stats:[[n+'/'+saved.qs.length,'Answered'],[fmt(saved.time),'Time left'],[(saved.idx||0)+1,'Question']],
    buttons:[
     {t:'▶ Resume Test',s:'Continue from where you stopped',c:'primary',f:function(){closeModal();resume(saved,key,topic,letters)}},
     {t:'🔄 Start Fresh',s:'Delete the saved attempt and begin again',c:'gold',f:function(){closeModal();try{localStorage.removeItem(key)}catch(e){}startVocabMock(topic,letters,label,true)}},
     {t:'Cancel',s:'',c:'soft',f:closeModal}]});
   return;
  }
  origStart(topic,letters,label);
  if(activeVocabQuestions.length)activate(key,letters);
 };
 function resume(s,key,topic,letters){
  activeVocabTopic=topic;activeVocabLabel=s.label;activeVocabQuestions=s.qs;activeVocabAnswers=s.ans||{};activeVocabReview=s.rev||{};activeVocabIndex=Math.min(s.idx||0,s.qs.length-1);activeVocabTime=s.time;
  var sec=$('vocab-live-test');if(!sec){sec=document.createElement('section');sec.id='vocab-live-test';document.querySelector('main').appendChild(sec)}
  sec.hidden=false;show('vocab-live-test');renderVocabQuestion();activate(key,letters);
 }
 var origRender=renderVocabQuestion;
 renderVocabQuestion=function(){origRender();saveV()};

 /* exit window */
 window.rvsVocabExit=function(){
  if(!window.__rvsVocabActive)return;
  if(dlgOpen){return}
  dlgOpen=true;stopTimer();main();
  function main(err){
   var s=stats();
   modal({icon:'⚠️',title:'Leave this Mock Test?',msg:'Your test is still running. If you exit now, you can save your progress and resume later.',
    stats:[[s.ans+'/'+s.total,'Answered'],[s.rev,'Marked'],[fmt(activeVocabTime),'Time left']],
    note:'⏱ The timer is paused while this window is open.',err:err,
    buttons:[
     {t:'▶ Continue Test',s:'Go back to the test',c:'primary',f:function(){closeModal();dlgOpen=false;startTimer()}},
     {t:'⏸ Pause &amp; Save',s:'Save progress and resume later',c:'gold',f:function(){if(saveV()){leave('Progress saved. Open the same test to resume.')}else{main('Could not save on this device (browser storage is unavailable). You can continue the test or exit without saving.')}}},
     {t:'✕ Exit without saving',s:'Your progress will be lost',c:'danger',f:confirmExit}]});
  }
  function confirmExit(){
   modal({icon:'🗑️',title:'Exit without saving?',msg:'Your answers and remaining time will be <b>lost</b> and this test cannot be resumed.',
    buttons:[
     {t:'Yes, exit without saving',s:'',c:'solid',f:function(){clearSave();leave('Test closed without saving.')}},
     {t:'No, go back',s:'',c:'soft',f:function(){main()}}]});
  }
 };

 /* submit confirmation + cleanup */
 var origSubmit=submitVocabMock;
 submitVocabMock=function(auto){
  if(auto===true){finish(true);return}
  if(!window.__rvsVocabActive){origSubmit(false);return}
  if(dlgOpen)return;
  dlgOpen=true;stopTimer();var s=stats();
  modal({icon:'📤',title:'Submit Test?',msg:s.total-s.ans>0?('You have <b>'+(s.total-s.ans)+'</b> unanswered question'+(s.total-s.ans>1?'s':'')+'. Once submitted, you cannot change your answers.'):'You have answered every question. Once submitted, you cannot change your answers.',
   stats:[[s.ans+'/'+s.total,'Answered'],[s.total-s.ans,'Unanswered'],[fmt(activeVocabTime),'Time left']],
   buttons:[
    {t:'✔ Submit Test',s:'',c:'solid',f:function(){finish(false)}},
    {t:'▶ Continue Test',s:'',c:'primary',f:function(){closeModal();dlgOpen=false;startTimer()}}]});
 };
 function finish(auto){window.__rvsVocabActive=false;dlgOpen=false;closeModal();clearSave();origSubmit(auto)}

 /* safety: save when tab hidden / page closes while a test is running */
 document.addEventListener('visibilitychange',function(){if(document.hidden)saveV()});
 window.addEventListener('pagehide',function(){saveV()});
 window.addEventListener('beforeunload',function(e){if(window.__rvsVocabActive){saveV();e.preventDefault();e.returnValue=''}});

 /* continue-where-you-left-off card on home */
 window.hpRefreshResume=function(){
  var box=$('hpResume');if(!box)return;var rows=[];
  try{var _ks=window.rvsUserKeys?rvsUserKeys():[];for(var i=0;i<_ks.length;i++){var k=_ks[i];
   if(k.indexOf(KEYP)===0){var d=JSON.parse(localStorage.getItem(k)||'null');if(d&&d.qs&&d.time>0)rows.push({k:k,p:Object.keys(d.ans||{}).length/d.qs.length,t:vocabLabels[d.topic]+' – '+d.label,s:Object.keys(d.ans||{}).length+'/'+d.qs.length+' answered • '+fmt(d.time)+' left',f:(function(d){return function(){startVocabMock(d.topic,d.letters,d.label)}})(d)})}
   else if(k.indexOf('RVS_MOCK_SAVE::')===0){var m=JSON.parse(localStorage.getItem(k)||'null');if(m&&m.s&&m.remaining>0){var a=0;m.s.forEach(function(x){if(x.a!==null)a++});rows.push({k:k,p:a/m.s.length,t:k.replace('RVS_MOCK_SAVE::','').slice(0,70),s:a+'/'+m.s.length+' answered • '+fmt(m.remaining)+' left',f:function(){show(k.indexOf('Chhattisgarh')>-1?'mock-cg-tribes':'cspdcl-deo-maths-pyq')}})}}
  }}catch(e){}
  if(!rows.length){box.innerHTML='';return}
  box.innerHTML='<div class="hp-resume"><h4>⏯ Continue where you left off</h4>'+rows.slice(0,3).map(function(r,i){return '<div class="hp-resume-item" data-i="'+i+'"><div style="flex:1;min-width:0"><strong>'+esc(r.t)+'</strong><small>'+esc(r.s)+'</small><i class="rs-bar"><b style="width:'+Math.round(Math.max(0,Math.min(1,r.p||0))*100)+'%"></b></i></div><button>Resume</button></div>'}).join('')+'</div>';
  [].forEach.call(box.querySelectorAll('.hp-resume-item'),function(el){el.onclick=function(){rows[+el.dataset.i].f()}});
 };
 var _r=renderScreen;
 renderScreen=function(id){_r(id);hpNavActive(id);if(id==='home'){hpRefreshResume();if(window.rvsHeroRefresh)rvsHeroRefresh()}};
 hpRefreshResume();
})();
