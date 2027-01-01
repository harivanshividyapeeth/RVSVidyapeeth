/* ===== RVS Offline mode: sirf chuni hui login ID ke liye =====
   ALLOW me email seedha nahi likha hai: SHA-256('rvs-offline:' + chhote akshar wala email).
   Download: website ki files + saare published mock Cache Storage me (rvs-offline-v1). sw.js internet na hone par wahin se deta hai. */
(function(){
 var ALLOW=['704f2ce9c7821b1a27f1b8c8016c8e1a5c373034fe152af30246182a04ea13df'];
 var OFF='rvs-offline-v1',IK='RVS_OFFLINE_INFO',FB='https://www.gstatic.com/firebasejs/11.6.0/',allowed=false,busy=false,bootOff=navigator.onLine===false;
 var MODS=['cms-loader.js','mock-loader.js','pwa-init.js','rvs-tabs.js','rvs-nav.js','rvs-sync.js','rvs-testi.js','rvs-planner.js','rvs-pause.js','rvs-rank.js'];
 var MORE=['_template.html','resizer.html','manifest.json','favicon.png','icon-192.png','assets/logo.webp','assets/csphcl-deo-answer-key.pdf','privacy.html','terms.html','about.html'];
 var FBM=['firebase-app.js','firebase-app-check.js','firebase-auth.js','firebase-firestore.js'];
 function info(){try{return JSON.parse(localStorage.getItem(IK)||'null')}catch(e){return null}}
 function setInfo(o){try{localStorage.setItem(IK,JSON.stringify(o))}catch(e){}}
 function sid(){try{var r=sessionStorage.getItem('RVS_SESSION')||localStorage.getItem('RVS_SESSION');return r?String((JSON.parse(r)||{}).id||'').toLowerCase():''}catch(e){return ''}}
 function mkey(n){return '/__rvs-offline/'+encodeURIComponent(n)}
 function toast(m){if(window.rvsToast)rvsToast(m)}
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function check(){
  var id=sid();if(!id||!window.crypto||!crypto.subtle||!window.caches)return Promise.resolve(allowed=false);
  return crypto.subtle.digest('SHA-256',new TextEncoder().encode('rvs-offline:'+id)).then(function(b){
   var h=Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('');return allowed=ALLOW.indexOf(h)>-1;
  }).catch(function(){return allowed=false});
 }
 function ready(){return allowed&&!!(info()||{}).done}

 /* admin se upload hue mock: list website ke apne cache (RVS_CMS_CACHE) se aati hai */
 function cmsMocks(){
  var c=null,o={};try{c=JSON.parse(localStorage.getItem('RVS_CMS_CACHE')||'null')}catch(e){}
  if(!c||!Array.isArray(c.I))return null;
  c.I.forEach(function(i){var n=String(i.url||'').split(/[?#]/)[0].split('/').pop();if(i.kind==='test'&&i.published!==false&&/^fb-.*\.json$/i.test(n))o[n]=+i.mv||0});
  return o;
 }
 function pending(){var m=cmsMocks(),h=(info()||{}).mocks||{};if(!m)return[];return Object.keys(m).filter(function(n){return h[n]!==m[n]})}

 function saveUrl(c,u,cors){
  return fetch(u,cors?{mode:'cors'}:{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return c.put(u,r.clone()).then(function(){
   return c.keys(u,{ignoreSearch:true}).then(function(ks){var me=new URL(u,location.href).href;return Promise.all(ks.filter(function(k){return k.url!==me}).map(function(k){return c.delete(k.url)}))})}).then(function(){return r})});
 }
 function appList(){
  var a=['./','index.html'];
  [].forEach.call(document.querySelectorAll('script[src],link[rel="stylesheet"][href]'),function(e){var u=new URL(e.src||e.href);if(u.origin===location.origin)a.push(u.pathname+u.search)});
  return a.concat(MODS.filter(function(m){return !a.some(function(x){return x.indexOf('/'+m)>-1})}));
 }
 function sig(){return appList().join('|')}
 /* ek saath thode-thode kaam; ek bhi file atke to poora download "done" nahi mana jata */
 function pool(list,n,fn){var i=0,bad=[];function go(){if(i>=list.length)return Promise.resolve();var x=list[i++];return fn(x).catch(function(e){console.warn('[RVS offline]',x,e&&(e.code||e.message));bad.push(x)}).then(go)}
  var w=[];while(n-->0)w.push(go());return Promise.all(w).then(function(){return bad})}

 function download(report){
  if(busy)return Promise.reject(new Error('busy'));
  if(navigator.onLine===false)return Promise.reject(new Error('offline'));
  busy=true;var c,files,mocks=cmsMocks(),old=info()||{},have=Object.assign({},old.mocks||{}),done=0,total=0;
  function tick(){done++;report&&report(done,total)}
  return caches.open(OFF).then(function(x){c=x;
   if(!mocks)throw new Error('list');
   return Promise.all([saveUrl(c,'mock-list.json').then(function(r){return r.json()}),saveUrl(c,'data/daily/index.json').then(function(r){return r.json()})]);
  }).then(function(x){
   var extra=[],s=JSON.stringify(x[0]),m=s.match(/[A-Za-z0-9_\-\/]+\.json/g)||[];m.forEach(function(u){u=u.split('/').pop();if(u!=='mock-list.json'&&extra.indexOf(u)<0)extra.push(u)});
   ['gs','maths','english'].forEach(function(k){var d=x[1][k],n=d?Math.ceil(d.n/x[1].chunk):0;for(var i=0;i<n;i++)extra.push('data/daily/'+k+'-'+String(i).padStart(2,'0')+'.json')});
   var T=typeof RVS_TEST_FILES!=='undefined'?Object.keys(RVS_TEST_FILES).map(function(k){return RVS_TEST_FILES[k]}):[];
   files=appList().concat(MORE,extra,T).filter(function(u,i,a){return a.indexOf(u)===i});
   var need=Object.keys(mocks).filter(function(n){return have[n]!==mocks[n]});total=files.length+FBM.length+need.length;
   return Promise.all([
    pool(files,5,function(u){return saveUrl(c,u).then(tick)}),
    pool(FBM,2,function(u){return saveUrl(c,FB+u,true).then(tick)}),
    !need.length?[]:import(FB+'firebase-firestore.js').then(function(F){
     var w=window.rvsFirebase;if(!w||!w.auth||!w.auth.currentUser)throw new Error('login');
     return pool(need,5,function(n){return F.getDoc(F.doc(w.db,'mockfiles',n.slice(0,-5))).then(function(d){
      if(!d.exists()){have[n]=mocks[n];return}           /* admin ne hata diya: chhod do */
      return c.put(mkey(n),new Response(JSON.stringify({mv:mocks[n],j:d.data().j}),{headers:{'Content-Type':'application/json'}})).then(function(){have[n]=mocks[n]});
     }).then(tick)});
    })]);
  }).then(function(b){
   /* jo mock ab list me nahi hain unhe hatao */
   var gone=Object.keys(have).filter(function(n){return !(n in mocks)});gone.forEach(function(n){delete have[n];c.delete(mkey(n))});
   var bad=b[0].concat(b[1],b[2]);
   setInfo({done:!bad.length||!!old.done,t:bad.length?(old.t||0):Date.now(),mocks:have,sig:bad.length?old.sig:sig()});
   /* mock ab Cache me hain: localStorage ki jagah khaali karo taaki result hamesha save ho sake */
   Object.keys(have).forEach(function(n){try{localStorage.removeItem('RVS_MOCK_'+n)}catch(e){}});   /* sirf mock ki copy; RVS_MOCK_SAVE:: (pause kiya test) kabhi nahi */
   if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
   busy=false;return bad;
  }).catch(function(e){busy=false;if(Object.keys(have).length)setInfo(Object.assign({},old,{mocks:have}));throw e});
 }
 function removeAll(){try{localStorage.removeItem(IK)}catch(e){}return caches.delete(OFF)}

 /* ---------- screen ---------- */
 function when(t){try{return new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
 function status(){
  var i=info(),n=i&&i.mocks?Object.keys(i.mocks).length:0,p=pending().length;
  if(!i||!i.done)return 'Save all mock tests, quizzes and practice on this phone. After that they open without internet.<br><small>Keep the internet on and this page open until it finishes.</small>';
  return '<b>'+n+' mock tests</b> are saved on this phone.<br><small>Last updated: '+esc(when(i.t))+'</small>'+(p?'<br><b>'+p+' new or changed mock'+(p>1?'s':'')+' to download.</b>':'<br><small>Everything is up to date.</small>');
 }
 function open(){
  if(!allowed||!window.rvsModal)return;var i=info(),has=i&&i.done;
  rvsModal({icon:'⬇️',title:'Offline mode',msg:'<div id="rvsOffSt">'+(busy?'Downloading…':status())+'</div>',buttons:[
   {t:has?'Update now':'Download for offline',s:'',c:'primary',f:start},
   {t:has?'Remove from this phone':'Not now',s:'',c:'soft',f:has?function(){removeAll().then(function(){rvsCloseModal();toast('Offline data removed.')})}:rvsCloseModal}].concat(has?[{t:'Close',s:'',c:'soft',f:rvsCloseModal}]:[])});
 }
 function say(h){var e=document.getElementById('rvsOffSt');if(e)e.innerHTML=h}
 function start(){
  if(busy)return;
  if(navigator.onLine===false){say('<b>No internet.</b> Turn on the internet to download.');return}
  say('Starting…');
  download(function(d,t){say('<b>Downloading '+d+' of '+t+'</b><div style="height:9px;border-radius:9px;background:#8883;margin-top:10px;overflow:hidden"><div style="height:100%;background:#e8a317;width:'+Math.round(d/t*100)+'%"></div></div><small>Please keep this page open.</small>')})
   .then(function(bad){if(bad.length)say('<b>'+bad.length+' files could not be saved.</b><br>Please tap the button again.');else{var e=document.getElementById('rvsOffSt'),m=document.getElementById('rvsModal');if(e&&m&&m.classList.contains('open')){open();say('<b>✔ Ready for offline use.</b><br>'+status())}toast('Offline download complete ✔')}})
   .catch(function(e){say('<b>Download stopped.</b><br>'+(e&&e.message==='list'?'The mock list is still loading. Wait a moment and try again.':e&&e.message==='login'?'Login is still loading. Wait a moment and try again.':'Check the internet and try again. Finished files are kept.'))});
 }
 function addButtons(){
  var at=document.querySelector('#rvsDrawer [data-a="attempts"]');
  if(at&&!document.getElementById('rvsOffBtn')){var b=document.createElement('button');b.type='button';b.className='dr-i';b.id='rvsOffBtn';b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg><span class="dr-t">Offline mode<small>Use without internet</small></span>';
   b.onclick=function(){var x=document.getElementById('drClose');if(x)x.click();open()};at.parentNode.insertBefore(b,at.nextSibling)}
  var op=window.rvsOpenProfile;
  if(op&&!op._off){var f=function(){op.apply(this,arguments);var s=document.querySelector('#rvsSheet #pfSave');if(!allowed||!s)return;var b=document.createElement('button');b.type='button';b.className='pf-cancel';b.textContent=ready()?'Offline mode: on':'Download for offline';b.onclick=function(){var x=document.querySelector('#rvsSheet [data-x]');if(x)x.click();open()};s.parentNode.insertBefore(b,s.nextSibling)};f._off=1;window.rvsOpenProfile=f;var av=document.getElementById('rvsAvatar');if(av)av.onclick=f}
 }

 window.rvsOffline={
  ready:ready,
  /* page bina internet khula tha: naya login token page dobara khulne par hi milta hai, tab tak queue wale result mat bhejo */
  hold:function(){return allowed&&bootOff},
  /* saved mock: same version ho, ya internet na ho (ya any=true) */
  mock:function(name,mv,any){
   if(!ready())return Promise.resolve(null);
   return caches.open(OFF).then(function(c){return c.match(mkey(name))}).then(function(r){return r?r.json():null}).then(function(x){return x&&x.j&&(any||navigator.onLine===false||x.mv===(+mv||0))?x.j:null}).catch(function(){return null});
  },
  open:open
 };
 /* sirf Home khula ho aur upar koi box/test na ho tabhi page dobara kholo */
 function idle(){
  var h=document.getElementById('home');if(busy||document.visibilityState!=='visible'||!h||h.hidden||window.__rvsMockActive||window.__rvsVocabActive||window.__rvsTypingActive)return false;
  if(document.getElementById('rzf')||document.querySelector('#rvsSheet.open,#rvsDrawer.open'))return false;
  var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return false;
  var m=document.getElementById('rvsModal');return !(m&&m.offsetParent!==null||m&&m.classList.contains('open'));
 }
 function begin(){check().then(function(ok){
  if(!ok)return;addButtons();
  if(bootOff){if(ready())toast('You are offline. Saved tests and practice will work.');return}
  /* website ka naya version aaya ho to app files chupchaap taza karo */
  var i=info();if(i&&i.done&&i.sig!==sig())setTimeout(function(){if(busy||navigator.onLine===false)return;caches.open(OFF).then(function(c){return pool(appList().concat(['_template.html']),4,function(u){return saveUrl(c,u)})}).then(function(bad){if(!bad.length){var j=info();if(j){j.sig=sig();setInfo(j)}}})},6000);
 })}
 begin();
 var un=window.rvsUnlock;if(typeof un==='function')window.rvsUnlock=function(){var r=un.apply(this,arguments);begin();return r};
 window.addEventListener('online',function(){if(!allowed||!bootOff)return;toast('Internet is back. Saving your results…');var iv=setInterval(function(){if(navigator.onLine===false)return;if(idle()){clearInterval(iv);location.reload()}},2500)});
})();
