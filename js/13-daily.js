/* ===== RVS Daily Quiz: roz 5 Maths + 5 English + 5 GS, apne aap badalta hai (IST date se) =====
   Data: data/daily/*.json (sirf quiz kholne par load, homepage par koi load nahi). Firebase read nahi lagta.
   Sab students ko ek din me same sawal milte hain, taaki group me discuss kar sakein. Result: phone + Firestore "results" (source: daily). */
(function(){
 var $=function(i){return document.getElementById(i)};
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 var V='20261228a',KEY='RVS_ATT::DAILY',META=null;
 var SUBJ=[
  {k:'maths',n:'Maths',hi:'गणित',d:'Mixed topics • Exam level',ic:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 18h2M14 18h2"/></svg>'},
  {k:'english',n:'English',hi:'अंग्रेज़ी',d:'Grammar rules + vocabulary',ic:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19l5-14h2l5 14M6.5 13h7"/><path d="M17 8h4M19 6v4"/></svg>'},
  {k:'gs',n:'General Studies',hi:'सामान्य अध्ययन',d:'History, Polity, Geography, Economy, Science, CG GK',ic:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>'}
 ];
 function ist(){var d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));d.setHours(0,0,0,0);return d}
 function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function today(){return ymd(ist())}
 function dayNo(start){var a=new Date(start+'T00:00:00'),b=ist();return Math.round((b-a)/864e5)}
 function nice(s){try{return new Date(s+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}catch(e){return s}}
 function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null')||{days:{}}}catch(e){return{days:{}}}}
 function save(o){o.ts=Date.now();var ks=Object.keys(o.days).sort();while(ks.length>60)delete o.days[ks.shift()];try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
 function streak(o){var n=0,d=ist();if(!o.days[ymd(d)])d.setDate(d.getDate()-1);while(o.days[ymd(d)]&&Object.keys(o.days[ymd(d)]).length){n++;d.setDate(d.getDate()-1)}return n}
 function getJSON(u){return fetch(u+'?v='+V).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
 function meta(){return META?Promise.resolve(META):getJSON('data/daily/index.json').then(function(m){META=m;return m})}
 var cache={};
 /* ---------- Kaun sa set aaj chalega: Firestore 'daily_state/current' (sab students ke liye ek) ----------
    Naya din aane par har subject ka set sirf tab aage badhta hai jab pichhla set kisi ne diya ho.
    Jo set kisi ne nahi diya, wahi dobara aata hai (quiz waste nahi hota). Ek student ka din me sirf 1 read. */
 var FS='https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js',SKEY='RVS_DQ_STATE',stP=null;
 function istDay(){return Math.floor((Date.now()+19800000)/864e5)}
 function lget(){try{return JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){return null}}
 function lset(o){try{localStorage.setItem(SKEY,JSON.stringify(o))}catch(e){}}
 function fbReady(){return new Promise(function(res){var n=0;(function w(){var f=window.rvsFirebase;if(f&&f.auth&&f.auth.currentUser)return res(f);if(++n>50)return res(null);setTimeout(w,100)})()})}
 function state(){
  var c=lget(),d=istDay();
  if(c&&c.day===d&&c.s)return Promise.resolve(c);
  if(navigator.onLine===false&&c&&c.s){var N={day:d,s:{},u:{}};['gs','maths','english'].forEach(function(k){N.s[k]=(c.s[k]|0)+(c.u&&c.u[k]?1:0)});lset(N);return Promise.resolve(N)}   /* offline: phone me hi agla set */
  if(stP)return stP;
  stP=fbReady().then(function(F0){
   if(!F0)throw new Error('no login');
   return import(FS).then(function(F){
    var ref=F.doc(F0.db,'daily_state','current');
    return F.runTransaction(F0.db,function(tx){return tx.get(ref).then(function(sn){
     var K=['gs','maths','english'],z={gs:false,maths:false,english:false};
     if(!sn.exists()){var n0={day:d,s:{gs:0,maths:0,english:0},u:z};tx.set(ref,n0);return n0}
     var o=sn.data();if(o.day>=d)return o;
     var n={day:d,s:{},u:z};K.forEach(function(k){n.s[k]=(o.s[k]|0)+(o.u&&o.u[k]?1:0)});tx.set(ref,n);return n;
    })}).catch(function(e){console.warn('[RVS daily] state write',e&&e.code);return F.getDoc(ref).then(function(sn){if(!sn.exists())throw e;return sn.data()})});
   });
  }).then(function(st){st={day:st.day,s:st.s,u:st.u||{}};lset(st);return st})
   .catch(function(e){console.warn('[RVS daily] state',e&&e.message);stP=null;return c&&c.s?c:{day:d,s:null,u:{}}});
  return stP;
 }
 function markUsed(k){
  var c=lget();if(!c||!c.s||c.day!==istDay()||(c.u&&c.u[k]))return;
  c.u=c.u||{};c.u[k]=true;lset(c);if(navigator.onLine===false)return;
  fbReady().then(function(F0){if(!F0)return;return import(FS).then(function(F){var up={};up['u.'+k]=true;return F.updateDoc(F.doc(F0.db,'daily_state','current'),up)})}).catch(function(e){console.warn('[RVS daily] mark',e&&e.code)});
 }
 function todays(k){
  return Promise.all([meta(),state()]).then(function(x){
   var m=x[0],S=x[1],L=m[k].n,per=m.per,ch=m.chunk,d=S.s?S.s[k]:dayNo(m.start),st=(((d*per)%L)+L)%L,pos=[];
   for(var i=0;i<per;i++)pos.push((st+i)%L);
   var files=[];pos.forEach(function(p){var f=Math.floor(p/ch);if(files.indexOf(f)<0)files.push(f)});
   return Promise.all(files.map(function(f){var u='data/daily/'+k+'-'+String(f).padStart(2,'0')+'.json';return cache[u]?Promise.resolve(cache[u]):getJSON(u).then(function(x){cache[u]=x;return x})}))
    .then(function(arr){var by={};files.forEach(function(f,i){by[f]=arr[i]});return pos.map(function(p){return by[Math.floor(p/ch)][p%ch]})});
  });
 }
 /* ---------- section ---------- */
 var sec=document.createElement('section');sec.id='daily-quiz';sec.hidden=true;
 document.querySelector('main').appendChild(sec);
 var lang='hi';try{lang=localStorage.getItem('RVS_QLANG')==='en'?'en':'hi'}catch(e){}
 function hub(){
  var o=load(),t=today(),day=o.days[t]||{},s=streak(o),done=SUBJ.filter(function(x){return day[x.k]}).length;
  sec.innerHTML='<div class="breadcrumb"><button onclick="show(\'home\')">Home</button> › Daily Quiz</div><button class="back" onclick="show(\'home\')">← Home</button>'
   +'<div class="dq-head"><div><small>'+esc(nice(t))+'</small><h2>Daily Quiz</h2><p>15 fresh questions every day: 5 Maths, 5 English and 5 GS. New set every morning.</p></div><div class="dq-streak"><b>🔥 '+s+'</b><span>day streak</span></div></div>'
   +'<div class="dq-prog"><i style="width:'+Math.round(done/3*100)+'%"></i></div><div class="dq-pl">'+done+' of 3 done today</div>'
   +SUBJ.map(function(x){var r=day[x.k];return '<button type="button" class="dq-card'+(r?' done':'')+'" data-k="'+x.k+'"><span class="ico">'+x.ic+'</span><span class="dq-t"><b>'+x.n+' <em>'+x.hi+'</em></b><small>5 questions • '+x.d+'</small></span>'+(r?'<span class="dq-sc">'+r.s+'/5<small>Review</small></span>':'<span class="dq-go">Start</span>')+'</button>'}).join('')
   +'<p class="dq-note">'+(done===3?'🎉 Great job! You finished today\'s quiz. Come back tomorrow for a new set.':'Tip: do the Daily Quiz every day to keep your streak going.')+'</p>';
  [].forEach.call(sec.querySelectorAll('.dq-card'),function(b){b.onclick=function(){start(b.dataset.k)}});
 }
 var P=null;
 function start(k){
  var o=load(),r=(o.days[today()]||{})[k];
  sec.innerHTML='<div class="dq-load">Loading today\'s questions…</div>';
  todays(k).then(function(qs){P={k:k,qs:qs,i:0,ans:r?r.ans.slice():[],review:!!r};if(r)return result();q()})
   .catch(function(e){console.warn('[RVS daily]',e);sec.innerHTML='<div class="dq-load">Could not load the quiz. Please check your internet and try again.<br><button class="primary" onclick="show(\'daily-quiz\')">Try again</button></div>'});
 }
 function subj(){return SUBJ.filter(function(x){return x.k===P.k})[0]}
 /* RVS option language: "Hindi / English" or "English | Hindi" option text -> only the chosen language. If the text cannot be separated safely, it is returned unchanged. */
 function rvsOptLang(s,en){
  s=String(s==null?'':s);if(s.length>4000)return s;
  var H=/[\u0900-\u097f]/,m,best=null,seps=[' | ',' / '],z,k,p,l,r;
  if(!H.test(s))return s;
  if(m=/^(.*\S)\s+(\u0914\u0930|\u090f\u0935\u0902)\s*\/\s*and\s+(\S.*)$/.exec(s))if(!H.test(m[1])&&!H.test(m[3]))return m[1]+(en?' and ':' '+m[2]+' ')+m[3];
  var dg=function(t){return(t.replace(/<[^>]*>/g,'').match(/\d+/g)||[]).sort().join()};
  for(z=0;z<2&&!best;z++){
   p=s.split(seps[z]);
   for(k=1;k<p.length;k++){
    l=p.slice(0,k).join(seps[z]).trim();r=p.slice(k).join(seps[z]).trim();if(!l||!r)continue;
    var hi=l,e=r,w=Math.abs(2*k-p.length);
    if(H.test(l)&&!H.test(r)&&/[A-Za-z0-9]/.test(r)){
     if(z===1){
      var pre=l.slice(0,l.search(H)),pt=pre.trim();
      if(/[0-9A-Za-z]/.test(pt)&&(/\d/.test(pt)?dg(r)!==dg(hi)&&dg(pre+r)===dg(hi):/^[a-z]/.test(r)&&r.indexOf(pt)<0))e=pre+r;
      if(dg(hi)!==dg(e))continue;
     }
    }else if(z===0&&H.test(r)&&!H.test(l)){hi=r;e=l}
    else continue;
    if(!best||w<best[0])best=[w,hi,e];
   }
  }
  return best?(en?best[2]:best[1]):s;
 }
 function rich(s){return esc(s).replace(/&lt;(\/?(?:br|b|i|u|sup|sub))\s*\/?&gt;/gi,'<$1>')}
 function opt(q,s){var en=q.h&&q.e&&q.h!==q.e?lang==='en':!/[\u0900-\u097f]/.test(q.h||q.e);return rich(rvsOptLang(s,en))}
 function txt(q){var bi=q.h&&q.e&&q.h!==q.e;return {t:bi?(lang==='en'?q.e:q.h):(q.e||q.h),bi:bi}}
 function q(){
  var x=P.qs[P.i],T=txt(x),a=P.ans[P.i],shown=a!=null,S=subj();
  var dots=P.qs.map(function(_,i){var c=P.ans[i]==null?'':(P.ans[i]===P.qs[i].a?' ok':' no');return '<i class="'+(i===P.i?'cur':'')+c+'"></i>'}).join('');
  sec.innerHTML='<div class="dq-top"><button class="back" type="button" data-a="hub">← Daily Quiz</button><b>'+S.n+'</b>'+(T.bi?'<button type="button" class="dq-lang" data-a="lang">'+(lang==='en'?'हिंदी':'English')+'</button>':'')+'</div>'
   +'<div class="dq-dots">'+dots+'</div>'
   +'<div class="dq-q"><div class="dq-meta"><span>Q '+(P.i+1)+' / '+P.qs.length+'</span><span class="dq-src">'+esc(x.c)+'</span></div><div class="dq-qt">'+rich(T.t)+'</div>'
   +'<div class="dq-opts">'+x.o.map(function(op,i){var c='';if(shown){if(i===x.a)c=' ok';else if(i===a)c=' no'}return '<button type="button" class="dq-op'+c+'" data-o="'+i+'"'+(shown?' disabled':'')+'><b>'+'ABCD'[i]+'</b><span>'+opt(x,op)+'</span></button>'}).join('')+'</div>'
   +(shown?'<div class="dq-ex '+(a===x.a?'ok':'no')+'"><b>'+(a===x.a?'✔ Correct!':'✘ Correct answer: '+'ABCD'[x.a])+'</b>'+(x.x?'<p>'+esc(x.x)+'</p>':'')+(x.t?'<p class="dq-trick">💡 '+esc(x.t)+'</p>':'')+'</div>'
     +'<button type="button" class="primary dq-next" data-a="next">'+(P.i<P.qs.length-1?'Next question →':'See result')+'</button>':'')
   +'</div>';
 }
 function result(){
  var S=subj(),c=0;P.qs.forEach(function(x,i){if(P.ans[i]===x.a)c++});
  if(!P.review){
   var o=load(),t=today();o.days[t]=o.days[t]||{};o.days[t][P.k]={s:c,ans:P.ans,ts:Date.now()};save(o);
   try{if(window.rvsSaveResult)rvsSaveResult({testTitle:'Daily Quiz – '+S.n+' – '+t,testKey:'DAILY_'+P.k,source:'daily',score:c,total:P.qs.length,correct:c,wrong:P.qs.length-c,unattempted:0,attempted:P.qs.length,accuracy:(c/P.qs.length*100).toFixed(2),percentage:c/P.qs.length*100,english:lang==='en'})}catch(e){}
   try{if(window.rvsToast)rvsToast('Daily Quiz saved ✔')}catch(e){}
   P.review=true;refreshTile();markUsed(P.k);
  }
  var next=SUBJ.filter(function(x){return !(load().days[today()]||{})[x.k]})[0];
  sec.innerHTML='<div class="dq-top"><button class="back" type="button" data-a="hub">← Daily Quiz</button><b>'+S.n+' • Result</b></div>'
   +'<div class="dq-res"><div class="dq-ring" style="--p:'+(c/P.qs.length*100)+'"><b>'+c+'/'+P.qs.length+'</b></div><h3>'+(c===5?'Perfect score! 🏆':c>=3?'Well done! 👏':'Keep practising 💪')+'</h3><p>'+(c===5?'All answers correct.':'Read the explanations below and try again tomorrow.')+'</p>'
   +(next?'<button type="button" class="primary" data-n="'+next.k+'">Next: '+next.n+' →</button>':'<button type="button" class="primary" data-a="hub">Back to Daily Quiz</button>')+'</div>'
   +'<div class="dq-rev">'+P.qs.map(function(x,i){var T=txt(x),ok=P.ans[i]===x.a;return '<div class="dq-ri '+(ok?'ok':'no')+'"><b>Q'+(i+1)+'. '+rich(T.t)+'</b><p>'+(ok?'✔ ':'✘ Your answer: '+(P.ans[i]==null?'-':opt(x,x.o[P.ans[i]]))+' • ')+'Correct: '+opt(x,x.o[x.a])+'</p>'+(x.x?'<small>'+esc(x.x)+'</small>':'')+'</div>'}).join('')+'</div>';
 }
 sec.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||!P&&!b.dataset.k)return;
  if(b.dataset.o!=null&&!b.disabled){P.ans[P.i]=+b.dataset.o;q();var ex=sec.querySelector('.dq-ex');if(ex)ex.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  var a=b.dataset.a;
  if(a==='next'){if(P.i<P.qs.length-1){P.i++;q();window.scrollTo(0,0)}else{result();window.scrollTo(0,0)}}
  else if(a==='lang'){lang=lang==='en'?'hi':'en';try{localStorage.setItem('RVS_QLANG',lang)}catch(x){}q()}
  else if(a==='hub'){P=null;hub();window.scrollTo(0,0)}
  else if(b.dataset.n){start(b.dataset.n);window.scrollTo(0,0)}
 });
 /* home tile status */
 function refreshTile(){
  var el=$('hpDailyStat');if(!el)return;var o=load(),day=o.days[today()]||{},n=Object.keys(day).length,s=streak(o);
  el.textContent=n===3?'✔ Done today':n?n+'/3 done':'15 new questions';
  var st=$('hpDailyStreak');if(st)st.textContent=s?'🔥 '+s+' day streak':'Start your streak';
 }
 window.rvsDailyRefresh=refreshTile;window.rvsDailyDone=function(){var d=load().days[today()]||{};return Object.keys(d).length===3};
 var _rs=renderScreen;renderScreen=function(id){_rs(id);if(id==='daily-quiz'&&!P)hub();if(id==='home')refreshTile()};
 refreshTile();
})();
