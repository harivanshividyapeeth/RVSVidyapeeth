(function(){
 var $=function(i){return document.getElementById(i)};
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 var FMT={day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true};
 function fdate(ts){try{return new Date(ts).toLocaleString('en-IN',FMT)}catch(e){return ''}}
 function uid(){return rvsUid()||'guest'}
 var TESTS={
  T0:{name:'CSPDCL DEO • 22 Aug 2019 • Shift 2',total:30},
  SHIFT1:{name:'CSPHCL DEO • 22 Aug 2019 • Shift 1',total:30},
  SHIFT24:{name:'CSPHCL DEO • 24 Aug 2019 • Shift 2',total:30},
  TRIBE1:{name:'Chhattisgarh Tribe - 1',total:16},
  TRIBE2:{name:'Chhattisgarh Tribe - 2',total:12}
 };
 window.RVS_TESTS=TESTS;
 /* ---------- per-user storage helpers (keys are namespaced per login ID by the storage shim) ---------- */
 function jget(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
 function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
 function getAtt(k){return jget('RVS_ATT::'+k)}
 function profile(){return jget('RVS_PROFILE')||{}}
 function dispName(){var p=profile();return (p.name&&p.name.trim())||uid()}
 function initials(n){var w=String(n).trim().split(/\s+/).filter(Boolean);if(!w.length)return '?';return (w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase()}
 /* ---------- UI refresh: greeting, avatar, drawer, progress, badges ---------- */
 function refreshProfileUI(){
  var n=dispName(),id=uid();
  var h=$('hpName');if(h)h.textContent=n;
  var g=$('hpGreet');if(g){var hr=new Date().getHours();g.textContent=(hr<5?'Good night 🌙':hr<12?'Good morning ☀️':hr<17?'Good afternoon 🌤️':'Good evening 🌆')}
  var a=$('rvsAvatar');if(a)a.textContent=initials(n);
  var da=$('drAv');if(da)da.textContent=initials(n);
  var dn=$('drName');if(dn)dn.textContent=n;
  var di=$('drId');if(di)di.textContent='Login ID: '+id;
  if(window.rvsGuardRefresh)rvsGuardRefresh();
  if(window.rvsHeroRefresh)rvsHeroRefresh();
 }
 function attemptStats(){
  var keys=Object.keys(TESTS),tests=0,total=0,best=0,accSum=0,accN=0,last=null,lastKey='';
  keys.forEach(function(k){var a=getAtt(k);if(!a||!a.last)return;tests++;total+=a.n||1;
   (a.hist||[a.last]).forEach(function(h){var p=h.total?h.score/h.total*100:0;if(p>best)best=p});
   accSum+=parseFloat(a.last.accuracy)||0;accN++;
   if(!last||a.last.ts>last.ts){last=a.last;lastKey=k}});
  return {tests:tests,total:total,best:best,avgAcc:accN?accSum/accN:0,last:last,lastKey:lastKey};
 }
 function refreshProgress(){
  var box=$('hpProgress');if(!box)return;var s=attemptStats();
  if(!s.tests){box.innerHTML='';return}
  box.innerHTML='<div class="hp-prog"><div class="pg-h"><b>My Progress</b><button onclick="rvsOpenAttempts()">All attempts ›</button></div>'
   +'<div class="pg-grid"><div><b>'+s.tests+'</b><span>Tests attempted</span></div><div><b>'+s.best.toFixed(0)+'%</b><span>Best score</span></div><div><b>'+s.avgAcc.toFixed(0)+'%</b><span>Avg. accuracy</span></div></div>'
   +'<div class="pg-last">Last: <b>'+esc(TESTS[s.lastKey].name)+'</b><br>'+s.last.score+'/'+s.last.total+' • '+fdate(s.last.ts)+'</div></div>';
 }
 function refreshBadges(){
  [].forEach.call(document.querySelectorAll('[onclick^="openTest"],[onclick^="openExtraTest"]'),function(el){
   var oc=el.getAttribute('onclick')||'',m=oc.match(/openExtraTest\('(\w+)'\)/),key=m?m[1]:'T0';
   var a=getAtt(key),sm=el.querySelector('small');if(!sm)return;
   [].forEach.call(el.querySelectorAll('.rvs-att'),function(n){n.remove()});
   var btn=el.querySelector('.hp-start');
   if(a&&a.last){
    var t=document.createElement('div');t.className='rvs-att';
    t.innerHTML='✔ Attempted • <b>'+a.last.score+'/'+a.last.total+'</b> • '+fdate(a.last.ts);
    sm.parentNode.appendChild(t);el.classList.add('rvs-done');if(btn)btn.textContent='Review';
   }else{el.classList.remove('rvs-done');if(btn)btn.textContent='Start'}
  });
 }
 function refreshAll(){refreshProfileUI();refreshProgress();refreshBadges();if(window.hpRefreshResume)try{hpRefreshResume()}catch(e){}}
 window.rvsRefreshAll=refreshAll;
 /* ---------- launch / gate ---------- */
 var _ot=openTest,_oe=openExtraTest;
 function launch(key,mode){
  var a=getAtt(key);window.__rvsCurKey=key;
  window.__rvsCfg={key:key,review:(mode==='review'&&a&&a.last)?a.last:null};
  if(key==='T0')_ot();else _oe(key);
 }
 function gate(key){
  var a=getAtt(key);
  if(!a||!a.last){launch(key,'fresh');return}
  var L=a.last;
  rvsModal({icon:'📊',title:TESTS[key].name,
   msg:'<b>Attempted</b> • Attempt #'+(a.n||1)+'<br>Last attempt: <b>'+fdate(L.ts)+'</b>',
   stats:[[L.score+'/'+L.total,'Score'],[L.right,'Correct'],[L.wrong,'Wrong']],
   note:'Accuracy '+L.accuracy+'% • Unattempted '+L.unattempted,
   buttons:[
    {t:'📊 View My Attempt',s:'See the answers you marked, score and analysis',c:'primary',f:function(){rvsCloseModal();launch(key,'review')}},
    {t:'🔁 Reattempt',s:'Start the test again from the beginning',c:'gold',f:function(){rvsCloseModal();launch(key,'fresh')}},
    {t:'Cancel',s:'',c:'soft',f:rvsCloseModal}]});
 }
 openTest=function(){gate('T0')};
 openExtraTest=function(k){gate(k)};
 window.rvsGate=gate;
 /* ---------- results coming back from the test frame ---------- */
 window.addEventListener('message',function(e){
  var f=$('testFrame');if(!f||e.source!==f.contentWindow||!e.data)return;
  var key=window.__rvsCurKey;
  if(e.data.rvsReattempt&&key){launch(key,'fresh');return}
  var d=e.data.rvsAttempt;if(!d||!d.res||!key)return;
  var r=d.res,old=getAtt(key)||{n:0,hist:[]};
  var rec={ts:Date.now(),score:r.score,total:r.total,right:r.right,wrong:r.wrong,unattempted:r.unattempted,accuracy:r.accuracy,attempted:r.attempted,review:r.review,auto:!!r.auto,ans:d.ans,rev:d.rev,name:d.name,phone:d.phone,english:!!d.english};
  var hist=(old.hist||[]).concat([{ts:rec.ts,score:rec.score,total:rec.total,acc:rec.accuracy}]).slice(-15);
  if(jset('RVS_ATT::'+key,{n:(old.n||0)+1,last:rec,hist:hist})){rvsToast('Attempt saved to your profile ✔')}
  if(!window.rvsSaveResult){if(window.rvsBanner)rvsBanner('Online save NOT ready: Firebase script did not load (check internet / ad-blocker). Result not sent.',false)}
  if(window.rvsSaveResult){try{rvsSaveResult({testTitle:(TESTS[key]||{}).name||window.__rvsCurTitle||key,testKey:key,source:'mock',attemptNo:(old.n||0)+1,name:d.name,phone:d.phone,score:r.score,total:r.total,correct:r.right,wrong:r.wrong,unattempted:r.unattempted,attempted:r.attempted,accuracy:r.accuracy,percentage:(r.total?(r.right/r.total*100):0),auto:!!r.auto,english:!!d.english,answers:JSON.stringify(d.ans||[]),marked:JSON.stringify(d.rev||[])})}catch(x){console.error('[RVS] rvsSaveResult error',x)}}
  refreshAll();
 });
 var _rs=renderScreen;renderScreen=function(id){_rs(id);refreshBadges();if(id==='home'){refreshProgress();refreshProfileUI()}};
 /* ---------- attempts list ---------- */
 var sheet;
 function openSheet(html){
  if(!sheet){sheet=document.createElement('div');sheet.id='rvsSheet';document.body.appendChild(sheet);
   sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('[data-x]'))closeSheet()})}
  sheet.innerHTML='<div class="sh-card" role="dialog" aria-modal="true">'+html+'</div>';sheet.classList.add('open');
 }
 function closeSheet(){if(sheet)sheet.classList.remove('open')}
 window.rvsOpenAttempts=function(){
  closeDrawer();var rows='';
  Object.keys(TESTS).forEach(function(k){var a=getAtt(k);if(!a||!a.last)return;
   rows+='<div class="at-row" data-k="'+k+'"><div><strong>'+esc(TESTS[k].name)+'</strong><small>'+a.last.score+'/'+a.last.total+' • Accuracy '+a.last.accuracy+'% • '+fdate(a.last.ts)+'</small><small>'+(a.n||1)+' attempt'+((a.n||1)>1?'s':'')+'</small></div><span>›</span></div>'});
  openSheet('<div class="sh-h"><b>My Attempts</b><button data-x type="button">✕</button></div>'+(rows||'<p class="sh-empty">No attempts yet. Your attempted tests will be listed here with score, date and time.</p>'));
  [].forEach.call(sheet.querySelectorAll('.at-row'),function(r){r.onclick=function(){closeSheet();gate(r.dataset.k)}});
 };
 /* ---------- profile editor ---------- */
 window.rvsOpenProfile=function(){
  closeDrawer();var p=profile(),id=uid();
  openSheet('<div class="sh-h"><b>My Profile</b><button data-x type="button">✕</button></div>'
   +'<div class="pf-av">'+esc(initials(dispName()))+'</div>'
   +'<label>Login ID</label><div class="pf-ro">🔒 '+esc(id)+'</div>'
   +'<label for="pfName">Full name *</label><input id="pfName" maxlength="40" value="'+esc(p.name||'')+'" placeholder="Your name">'
   +'<label for="pfPhone">Mobile number</label><input id="pfPhone" inputmode="numeric" maxlength="10" value="'+esc(p.phone||'')+'" placeholder="10-digit number">'
   +'<label for="pfEmail">Email</label><input id="pfEmail" type="email" maxlength="60" value="'+esc(p.email||'')+'" placeholder="you@example.com">'
   +'<label for="pfCity">City</label><input id="pfCity" maxlength="30" value="'+esc(p.city||'')+'" placeholder="e.g. Raipur">'
   +'<label for="pfExam">Preparing for</label><select id="pfExam">'+['','Chhattisgarh Vyapam','CGPSC','Other One Day Exam'].map(function(o){return '<option'+(o===(p.exam||'')?' selected':'')+' value="'+esc(o)+'">'+(o||'Select exam')+'</option>'}).join('')+'</select>'
   +'<div class="pf-err" id="pfErr"></div>'
   +'<button class="pf-save" id="pfSave" type="button">Save profile</button><button class="pf-cancel" data-x type="button">Cancel</button>');
  $('pfSave').onclick=function(){
   var n=$('pfName').value.trim().replace(/\s+/g,' '),ph=$('pfPhone').value.replace(/\D/g,''),em=$('pfEmail').value.trim(),err=$('pfErr');
   if(n.length<2){err.textContent='Please enter your full name.';return}
   if(ph&&!/^\d{10}$/.test(ph)){err.textContent='Mobile number must be 10 digits.';return}
   if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){err.textContent='Please enter a valid email.';return}
   if(jset('RVS_PROFILE',{name:n,phone:ph,email:em,city:$('pfCity').value.trim(),exam:$('pfExam').value,ts:Date.now()})){closeSheet();refreshAll();rvsToast('Profile updated ✔')}
   else err.textContent='Could not save on this device (browser storage unavailable).';
  };
 };
 /* ---------- drawer (three-bar menu) ---------- */
 var shade=document.createElement('div');shade.id='rvsDrawerShade';
 var dr=document.createElement('aside');dr.id='rvsDrawer';dr.setAttribute('aria-label','Menu');
 dr.innerHTML='<div class="dr-head"><div class="dr-av" id="drAv">?</div><div class="dr-who"><strong id="drName"></strong><small id="drId"></small></div><button type="button" class="dr-x" id="drClose" aria-label="Close menu"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
  +'<div class="dr-list"><div class="dr-g">Account</div><button type="button" class="dr-i" data-a="profile"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg><span class="dr-t">My Profile<small>Name &amp; details</small></span></button><button type="button" class="dr-i" data-a="attempts"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-7"/></svg><span class="dr-t">My Attempts<small>Scores &amp; history</small></span></button><div class="dr-g">Study</div><button type="button" class="dr-i" data-a="classes"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg><span class="dr-t">Free Classes</span></button><button type="button" class="dr-i" data-a="typing"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7.5 14h9"/></svg><span class="dr-t">Typing Practice</span></button><div class="dr-g">Preferences</div><button type="button" class="dr-i" data-a="theme"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><span class="dr-t">Dark mode</span><span class="dr-sw"></span></button><div class="dr-g">Support</div><button type="button" class="dr-i" data-a="about"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span class="dr-t">About RVS Vidyapeeth</span></button><button type="button" class="dr-i" data-a="share"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 13.3l7.2 4.3M15.6 6.4l-7.2 4.3"/></svg><span class="dr-t">Share app</span></button><button type="button" class="dr-i" data-a="review"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg><span class="dr-t">Write a review</span></button><a class="dr-i" href="terms.html"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span class="dr-t">Terms &amp; Privacy</span></a><a class="dr-i" href="https://youtube.com/@rvsvidyapeeth?si=Enhd4PPuKKHUurPW" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/></svg><span class="dr-t">YouTube channel</span></a><a class="dr-i" href="https://t.me/RvsVidyapeeth" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.5 3.5L2.5 11l6.5 2.5 2.5 6.5 3.5-4.5 5 3.5z"/><path d="M9 13.5l12.5-10"/></svg><span class="dr-t">Telegram group</span></a><div class="dr-sep"></div><button type="button" class="dr-i dr-out" data-a="logout"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg><span class="dr-t">Log out</span></button></div>'
  +'<div class="dr-foot">© '+new Date().getFullYear()+' RVS Vidyapeeth. All rights reserved. · <a href="privacy.html" style="color:inherit">Privacy</a> · <a href="terms.html" style="color:inherit">Terms</a> · <a href="about.html" style="color:inherit">About</a></div>';
 document.body.appendChild(shade);document.body.appendChild(dr);
 function openDrawer(){refreshProfileUI();dr.classList.add('open');shade.classList.add('open')}
 function closeDrawer(){dr.classList.remove('open');shade.classList.remove('open')}
 shade.onclick=closeDrawer;$('drClose').onclick=closeDrawer;
 dr.addEventListener('click',function(e){
  var b=e.target.closest('button[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='profile')rvsOpenProfile();
  else if(a==='attempts')rvsOpenAttempts();
  else if(a==='classes'){closeDrawer();show('freeclasses')}
  else if(a==='typing'){closeDrawer();show('typing-lab')}
  else if(a==='soon-sm'){closeDrawer();rvsToast('Study Material is coming soon.')}
  else if(a==='soon-ca'){closeDrawer();rvsToast('Current Affairs is coming soon.')}
  else if(a==='theme'){$('mode').click()}
  else if(a==='review'){closeDrawer();if(window.rvsWriteReview)rvsWriteReview();else rvsToast('Please try again in a moment.')}
  else if(a==='share'){closeDrawer();var su=location.origin+'/';
   if(navigator.share){navigator.share({title:'RVS Vidyapeeth',text:'Mock tests, vocabulary and free classes for CG state and central government exams',url:su}).catch(function(){})}
   else{try{navigator.clipboard.writeText(su);rvsToast('Link copied!')}catch(x){rvsToast(su)}}}
  else if(a==='about'){closeDrawer();rvsModal({icon:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',title:'About RVS Vidyapeeth',msg:'Your digital learning platform for Chhattisgarh state and central government exams.<br><small style="color:var(--muted)">Founded by <b>Sagar Bose</b></small><div class="rm-about"><div><b>Real exam feel</b><span>Timer, question palette and mark-for-review, just like the actual exam.</span></div><div><b>Pause &amp; resume</b><span>Leave anytime and continue from the same question and time.</span></div><div><b>Instant scorecard</b><span>Score, accuracy and full answer review after submission.</span></div><div><b>Made for mobile</b><span>Phone-first design with dark mode for comfortable study.</span></div></div><p style="margin:12px 0 0;font-size:13px"><a href="about.html" style="color:#244b87;font-weight:700">Read more about us</a> · <a href="terms.html" style="color:#244b87;font-weight:700">Terms</a> · <a href="privacy.html" style="color:#244b87;font-weight:700">Privacy</a></p>',buttons:[{t:'Close',s:'',c:'primary',f:rvsCloseModal}]})}
  else if(a==='logout'){
   closeDrawer();
   if(window.__rvsVocabActive||window.__rvsMockActive){rvsModal({icon:'⏸',title:'Test in progress',msg:'Please pause or exit your running test before logging out, so your progress is not lost.',buttons:[{t:'OK, got it',s:'',c:'primary',f:rvsCloseModal}]});return}
   rvsModal({icon:'🚪',title:'Log out?',msg:'You are signed in as <b>'+esc(uid())+'</b>.<br>You can sign in again anytime with your email or Google.',buttons:[{t:'Yes, Log out',s:'',c:'solid',f:function(){try{sessionStorage.removeItem('RVS_SESSION');localStorage.removeItem('RVS_SESSION')}catch(x){}location.reload()}},{t:'Stay signed in',s:'',c:'soft',f:rvsCloseModal}]});
  }
 });
 $('rvsMenuBtn').onclick=openDrawer;$('rvsAvatar').onclick=rvsOpenProfile;
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeDrawer();closeSheet()}});
 /* ---------- NEW: test se pehle ka professional instructions screen (har test me apne aap lagta hai) ----------
    Naam/number ka form nahi dikhta (account se aata hai). Summary tiles, bhasha chunna, "maine nirdesh padh liye" checkbox. */
 function rvsStartUI(){
  var C=window.__RVS||{},d=document,$=function(i){return d.getElementById(i)};
  var intro=$('intro'),btn=$('startBtn');if(!intro||!btn||C.review)return;
  var nm=$('candidateName'),ph=$('candidatePhone'),form=intro.querySelector('.candidate-form');
  var name=String(C.name||'').trim()||'Student';
  if(nm&&!nm.value)nm.value=name;if(ph&&!ph.value&&C.phone)ph.value=C.phone;
  var phOk=!ph||/^\d{10}$/.test(String(ph.value).replace(/\D/g,''));
  if(form&&(window.RVS_LENIENT_START||phOk))form.style.display='none';
  var st=d.createElement('style');
  st.textContent='#intro .rvs-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0 6px}'
   +'#intro .rvs-sum span{display:flex;align-items:center;gap:8px;padding:12px;border-radius:14px;background:#f6f8fc;border:1px solid #e3e8f1;color:#14213d;font-weight:700;font-size:13.5px;line-height:1.3}'
   +'@media(min-width:640px){#intro .rvs-sum{grid-template-columns:repeat(4,minmax(0,1fr))}}'
   +'.rvs-cand{display:flex;align-items:center;gap:12px;margin:12px 0 4px;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,#101b32,#244b87);color:#fff}'
   +'.rvs-cand .av{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#e8a317,#f5d27a);color:#14213d;font-weight:800}'
   +'.rvs-cand small{display:block;font-size:11px;opacity:.8}.rvs-cand b{display:block;font-size:15px;color:#f5d27a;word-break:break-word}'
   +'.rvs-lang{margin:16px 0 4px;padding:14px;border-radius:14px;border:1px solid #e3e8f1;background:#fff}.rvs-lang b{display:block;font-size:14px;color:#14213d;margin-bottom:8px}'
   +'.rvs-lang div{display:flex;gap:8px}.rvs-lang button{flex:1;padding:11px;border-radius:11px;border:1.5px solid #d5a642;background:#fff;color:#14213d;font-weight:800;font-size:15px}'
   +'.rvs-lang button.on{background:#14213d;color:#f5d27a;border-color:#14213d}.rvs-lang small{display:block;margin-top:8px;font-size:12px;color:#667085}'
   +'.rvs-dec{display:flex;gap:10px;align-items:flex-start;margin:16px auto 12px;max-width:560px;padding:12px 14px;border-radius:12px;background:#fff8e6;border:1px solid #f1d58a;text-align:left;font-size:13.5px;line-height:1.5;color:#172033;cursor:pointer}'
   +'.rvs-dec input{width:20px;height:20px;flex:none;margin-top:1px;accent-color:#244b87}.rvs-dec.shake{animation:rvsShake .35s;border-color:#c83c3c;background:#fdeeee}'
   +'@keyframes rvsShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'
   +'body>footer{display:none!important}#startBtn{width:100%;max-width:560px;padding:15px;font-size:16px;border-radius:12px}#startBtn.rvs-wait{opacity:.55}#startHelp{font-size:12.5px;color:#667085}';
  (d.head||d.documentElement).appendChild(st);
  var meta=intro.querySelector('.meta');if(meta)meta.classList.add('rvs-sum');
  var h2=intro.querySelector('h2'),chip=d.createElement('div');chip.className='rvs-cand';
  var ini=name.split(/\s+/).filter(Boolean).map(function(w){return w[0]}).join('').slice(0,2).toUpperCase()||'S';
  chip.innerHTML='<span class="av"></span><div><small>Attempting as / परीक्षार्थी</small><b></b></div>';
  chip.querySelector('.av').textContent=ini;chip.querySelector('b').textContent=name;
  if(h2)h2.insertAdjacentElement('afterend',chip);
  var bi=false;try{bi=questions.some(function(q){return q.e&&q.h&&q.e!==q.h})}catch(e){}
  var pick='hi';try{pick=localStorage.getItem('RVS_QLANG')==='en'?'en':'hi'}catch(e){}
  var box=btn.closest('.startbox')||btn.parentNode;
  if(bi){
   var lg=d.createElement('div');lg.className='rvs-lang';
   lg.innerHTML='<b>Question language / प्रश्न की भाषा</b><div><button type="button" data-l="hi">हिंदी</button><button type="button" data-l="en">English</button></div><small>You can switch the language anytime during the test. / टेस्ट के दौरान भी भाषा बदल सकते हैं।</small>';
   var paint=function(){[].forEach.call(lg.querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.l===pick)})};
   lg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;pick=b.dataset.l;try{localStorage.setItem('RVS_QLANG',pick)}catch(x){}paint()});
   paint();box.insertBefore(lg,box.firstChild);
  }
  var dec=d.createElement('label');dec.className='rvs-dec';
  dec.innerHTML='<input type="checkbox" id="rvsAgree"><span>I have read and understood all the instructions. The timer starts as soon as I begin.<br>मैंने सभी निर्देश पढ़ और समझ लिए हैं। शुरू करते ही टाइमर चालू हो जाएगा।</span>';
  btn.parentNode.insertBefore(dec,btn);
  var ag=dec.querySelector('input');
  btn.textContent='I am ready to begin / मैं शुरू करने के लिए तैयार हूँ';
  var hp=$('startHelp'),tm=$('timer');if(hp)hp.textContent='⏱ '+((tm&&tm.textContent)||'')+' timer starts when you tap the button below. Your answers are saved on this device during the test. / नीचे बटन दबाते ही टाइमर शुरू होगा।';
  var sync=function(){btn.classList.toggle('rvs-wait',!ag.checked)};ag.addEventListener('change',function(){dec.classList.remove('shake');sync()});sync();
  btn.addEventListener('click',function(e){
   if(!e.isTrusted)return;                         /* saved attempt ka "Resume" seedha chalta hai */
   if(!ag.checked){e.preventDefault();e.stopImmediatePropagation();dec.classList.remove('shake');void dec.offsetWidth;dec.classList.add('shake');dec.scrollIntoView({block:'center',behavior:'smooth'});return}
   if(bi){try{english=(pick==='en')}catch(x){}}
   if(nm&&!nm.value)nm.value=name;
  },true);
 }
 /* ---------- test frame: inject per-user storage, profile prefill, review mode and guard ---------- */
 var _fx=window.rvsFrameFx;
 window.rvsFrameFx=function(html){
  var c=window.__rvsCfg||{};window.__rvsCfg=null;var p=profile(),id=uid();
  var cfg={uid:id,name:p.name||'',phone:p.phone||'',review:c.review||null,key:c.key||'',label:id+' • '+(p.name||'')};
  html=_fx?_fx(html):html;
  var cj=JSON.stringify(cfg).replace(/</g,'\\u003c');
  var head='<script>window.__RVS='+cj+';('+rvsShim.toString()+')(function(){return window.__RVS.uid||"guest"});<\/script><style>'+OPT_CSS+'</style>';
  var tail='<script>'+FRAME_MAIN+';('+rvsGuard.toString()+')({label:window.__RVS.label});try{('+rvsStartUI.toString()+')()}catch(e){console.warn("[RVS start]",e)}<\/script>';
  var h=html.indexOf('<head>');html=h>-1?html.slice(0,h+6)+head+html.slice(h+6):head+html;
  var i=html.lastIndexOf('</body>');return i>-1?html.slice(0,i)+tail+html.slice(i):html+tail;
 };
 /* ---------- start ---------- */
 rvsGuard({label:function(){return uid()+' • '+dispName()}});
 var lk=document.body.classList.contains('rvs-locked');new MutationObserver(function(){var n=document.body.classList.contains('rvs-locked');if(lk&&!n)refreshAll();lk=n}).observe(document.body,{attributes:true,attributeFilter:['class']});
  refreshAll();
 /* purana history.html ab yahan aata hai: login ke baad 'My Attempts' khol do */
 if(location.hash==='#attempts'){var tA=0,iA=setInterval(function(){if(!document.body.classList.contains('rvs-locked')){clearInterval(iA);rvsOpenAttempts()}else if(++tA>40)clearInterval(iA)},500)}
})();
