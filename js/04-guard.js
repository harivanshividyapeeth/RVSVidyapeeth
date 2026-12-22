function rvsUid(){try{var x=sessionStorage.getItem('RVS_SESSION')||localStorage.getItem('RVS_SESSION');if(x)return JSON.parse(x).id||''}catch(e){}return ''}
function rvsShim(getUid){
 if(window.__rvsShimOn)return;window.__rvsShimOn=true;
 var P=['RVS_MOCK_SAVE::','RVS_VOCAB_SAVE::','RVS_UNIVERSAL_','RVS_ATT::','RVS_PROFILE'];
 var g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem,k=Storage.prototype.key;
 function pre(){return 'U:'+(getUid()||'guest')+'::'}
 function ns(x){x=String(x);for(var i=0;i<P.length;i++)if(x.indexOf(P[i])===0)return pre()+x;return x}
 Storage.prototype.getItem=function(x){return g.call(this,ns(x))};
 Storage.prototype.setItem=function(x,v){return s.call(this,ns(x),v)};
 Storage.prototype.removeItem=function(x){return r.call(this,ns(x))};
 window.rvsUserKeys=function(){var u=pre(),o=[];try{for(var i=0;i<localStorage.length;i++){var q=k.call(localStorage,i);if(q&&q.indexOf(u)===0)o.push(q.slice(u.length))}}catch(e){}return o};
}

function rvsGuard(cfg){
 if(window.__rvsGuardOn)return;window.__rvsGuardOn=true;
 function adm(){try{var f=window.rvsFirebase||window.parent.rvsFirebase,u=f&&f.auth&&f.auth.currentUser;return !!(u&&['sagarbose99@gmail.com','surendra22d@gmail.com'].includes(String(u.email||'').toLowerCase()))}catch(e){return false}}
 var d=document,st=d.createElement('style');st.id='rvs-guard-css';
 st.textContent='@media print{body *{display:none!important}body::before{content:"Printing is disabled - RVS VIDYAPEETH";display:block!important;font:700 20px Arial;padding:40px}}'
 +'*{-webkit-touch-callout:none}body *{-webkit-user-select:none;user-select:none}input,textarea,select{-webkit-user-select:text!important;user-select:text!important}'
 +'#rvsWM{display:none!important}body.rvs-locked #rvsWM{display:none}'
 +'#rvsShield{position:fixed;inset:0;z-index:2147483200;display:none;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:#101b32;color:#f5d27a;text-align:center;padding:24px;font:700 18px Arial,sans-serif}'
 +'#rvsShield.on{display:flex}#rvsShield small{color:#cfd8ea;font-weight:400;font-size:13px}'
 +'#rvsShot{position:fixed;inset:0;z-index:2147483300;display:none;align-items:center;justify-content:center;padding:18px;background:#101b32d9;font-family:Arial,sans-serif}'
 +'#rvsShot.on{display:flex}#rvsShot .sc{width:min(380px,100%);background:#fff;color:#172033;border-radius:20px;padding:24px 20px 18px;text-align:center;border-top:5px solid #b92f37;box-shadow:0 20px 56px #0008}'
 +'#rvsShot .si{width:56px;height:56px;margin:0 auto 10px;border-radius:50%;background:#fde8e8;display:grid;place-items:center;font-size:28px}'
 +'#rvsShot h3{margin:0;font-size:20px;color:#7a1f25}#rvsShot p{margin:10px 0 0;font-size:14px;line-height:1.6;color:#475467}'
 +'#rvsShot button{margin-top:16px;width:100%;padding:13px;border:0;border-radius:12px;background:#14213d;color:#fff;font-weight:800;font-size:15px;cursor:pointer}';
 (d.head||d.documentElement).appendChild(st);
 var wm=d.createElement('div');wm.id='rvsWM';
 function lab(){var t=typeof cfg.label==='function'?cfg.label():cfg.label;return String(t||'RVS VIDYAPEETH').replace(/[<>&"']/g,'')}
 function paint(){var svg="<svg xmlns='http://www.w3.org/2000/svg' width='300' height='170'><text x='18' y='100' transform='rotate(-24 150 85)' font-family='Arial' font-size='15' font-weight='700' fill='#7d8aa3' fill-opacity='.16'>"+lab()+"</text></svg>";wm.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'}
 paint();window.rvsGuardRefresh=paint;
 var sh=d.createElement('div');sh.id='rvsShield';sh.innerHTML='RVS VIDYAPEETH<small>Protected content</small>';
 var pop=d.createElement('div');pop.id='rvsShot';
 pop.innerHTML='<div class="sc" role="alertdialog" aria-modal="true"><div class="si">\u26A0\uFE0F</div><h3>Screenshot / Screen Recording Not Allowed</h3><p class="wp"></p><button type="button">OK, I understand</button></div>';
 function mount(){d.body.appendChild(sh);d.body.appendChild(pop)}
 if(d.body)mount();else d.addEventListener('DOMContentLoaded',mount);
 pop.querySelector('button').addEventListener('click',function(){pop.classList.remove('on')});
 var lastW=0;
 function logoutNow(){try{sessionStorage.removeItem('RVS_SESSION');localStorage.removeItem('RVS_SESSION');localStorage.removeItem('RVS_SECWARN');localStorage.removeItem('RVS_SECWARN_TS')}catch(e){}try{if(window.parent&&window.parent!==window)window.parent.location.reload()}catch(e){}location.reload()}
 function warn(){if(adm())return;var now=Date.now();if(now-lastW<2500)return;lastW=now;
  var n=0;try{var lt=parseInt(localStorage.getItem('RVS_SECWARN_TS'),10)||0;n=(now-lt>7*864e5?0:(parseInt(localStorage.getItem('RVS_SECWARN'),10)||0))+1;localStorage.setItem('RVS_SECWARN',String(n));localStorage.setItem('RVS_SECWARN_TS',String(now))}catch(e){n=1}
  try{hide();setTimeout(function(){show()},1800)}catch(e){}
  try{if(navigator.clipboard)navigator.clipboard.writeText('RVS VIDYAPEETH - protected content').catch(function(){})}catch(e){}
  var p=pop.querySelector('.wp'),b=pop.querySelector('button');
  if(n>=3){p.textContent='Warning 3 of 3. Taking screenshots or recording the screen is strictly prohibited. You have used all your warnings, so you are being logged out now.';b.style.display='none';pop.classList.add('on');setTimeout(logoutNow,2500)}
  else{p.textContent='Warning '+n+' of 3. This content is protected. Taking screenshots or recording the screen is not allowed. If you continue, you will be logged out automatically on the 3rd warning.';b.style.display='';pop.classList.add('on')}}
 function combo(e){
  if(adm())return false;
  var k=(e.key||'').toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(e.key==='PrintScreen'||e.code==='PrintScreen'){warn();return true}
  if(e.metaKey&&e.shiftKey&&(k==='3'||k==='4'||k==='5'||k==='s')){warn();return true}
  if(e.shiftKey&&e.metaKey&&k==='s'){warn();return true}
  if(c&&(k==='p'||k==='s'||k==='u')){e.preventDefault();warn();return true}
  if(e.key==='F12'||(c&&e.shiftKey&&(k==='i'||k==='j'||k==='c'))){e.preventDefault();return true}
  return false;
 }
 d.addEventListener('keydown',combo,true);d.addEventListener('keyup',function(e){if(e.key==='PrintScreen'||e.code==='PrintScreen')warn()},true);
 d.addEventListener('contextmenu',function(e){if(adm())return;e.preventDefault()},true);
 d.addEventListener('copy',function(e){if(adm())return;if(!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))e.preventDefault()},true);
 d.addEventListener('dragstart',function(e){if(adm())return;e.preventDefault()},true);
 function hide(){if(adm())return;sh.classList.add('on')}function show(){sh.classList.remove('on')}
 d.addEventListener('visibilitychange',function(){d.hidden?hide():show()});
 window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);
 var fine=false;try{fine=matchMedia('(pointer:fine)').matches}catch(e){}
 window.addEventListener('blur',function(){if(!fine)return;var a=d.activeElement;if(a&&a.tagName==='IFRAME')return;hide()});
 window.addEventListener('focus',show);
 d.addEventListener('touchstart',function(e){if(e.touches&&e.touches.length>=3){warn()}},{passive:true,capture:true});
 /* FIX: volume-down key ko screenshot nahi maana jata (laptop/phone par volume kam karne se galat warning aati thi) */
 try{var md=navigator.mediaDevices;if(md&&md.getDisplayMedia){var og=md.getDisplayMedia;md.getDisplayMedia=function(){if(adm())return og.apply(md,arguments);warn();return Promise.reject(new DOMException('Blocked','NotAllowedError'))}}}catch(e){}
 try{d.addEventListener('keydown',function(e){var k=(e.key||'').toLowerCase();if((e.metaKey||e.ctrlKey)&&e.shiftKey&&(k==='s'||k==='4'||k==='3'||k==='5'))warn()},true)}catch(e){}
}

var FRAME_MAIN="(function(){\n var C=window.__RVS||{},$=function(i){return document.getElementById(i)};\n var FMT={day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true};\n try{if(C.name&&$('candidateName')&&!$('candidateName').value)$('candidateName').value=C.name;if(C.phone&&$('candidatePhone')&&!$('candidatePhone').value)$('candidatePhone').value=C.phone}catch(e){}\n var f0=finish;\n finish=function(){var was=finished;f0.apply(this,arguments);try{document.body.classList.add('rvs-done')}catch(x){}\n  if(!was&&finished&&!C.review){try{parent.postMessage({rvsAttempt:{res:finalResult,ans:state.map(function(x){return x.answer}),rev:state.map(function(x){return !!x.review}),name:candidateName,phone:candidatePhone,english:!!english}},'*')}catch(e){}}};\n if(C.review){\n  var R=C.review;\n  candidateName=R.name||'';candidatePhone=R.phone||'';english=!!R.english;\n  (R.ans||[]).forEach(function(a,i){if(state[i]){state[i].answer=a;state[i].review=!!(R.rev&&R.rev[i]);state[i].saved=a!==null}});\n  var it=$('intro');if(it)it.classList.add('hidden');\n  finish(!!R.auto);\n  var when='';try{when=new Date(R.ts).toLocaleString('en-IN',FMT)}catch(e){}\n  var rs=$('resultSummary');if(rs)rs.textContent='Last attempt: '+when+'. '+rs.textContent.replace(/^(Test submitted\\.|Time is over\\. Your test was submitted automatically\\.)\\s*/,'');\n  var ln=$('lockNotice');if(ln)ln.innerHTML='<b>Viewing your last attempt</b> ('+when+'). The answers you marked are shown below. Tap <b>Reattempt</b> to take this test again.';\n  var rb=$('retakeBtn');if(rb){rb.textContent='\\uD83D\\uDD01 Reattempt this Test';rb.onclick=function(){try{parent.postMessage({rvsReattempt:true},'*')}catch(e){}}}\n  var rp=rb&&rb.nextElementSibling;if(rp)rp.textContent='A fresh attempt starts the timer again. Your previous attempt stays in your history until you submit the new one.';\n }\n})();\n";
var OPT_CSS=".optrev{margin:8px 0}.or{padding:8px 10px;border:1px solid #e0e5ed;border-radius:8px;margin:5px 0;font-size:14px;line-height:1.45}.or-c{border-color:#16834a;background:#eaf7ef}.or-n{border-color:#c83c3c;background:#fdeeee}.or-y{border-width:2px}.or-tag{font-size:11.5px;font-weight:800;padding:2px 7px;border-radius:20px;background:#244b87;color:#fff;margin-left:6px;white-space:nowrap}.or-tag.g{background:#16834a}.or-n .or-tag{background:#c83c3c}body.rvs-done::after{content:'';position:fixed;inset:0;z-index:5;pointer-events:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27250%27 height=%27140%27%3E%3Ctext x=%2722%27 y=%2790%27 transform=%27rotate(-20 125 70)%27 font-family=%27Arial%27 font-size=%2710%27 font-weight=%27700%27 fill=%27%23244b87%27 fill-opacity=%27.09%27%3E%C2%A9 RVS VIDYAPEETH%3C/text%3E%3C/svg%3E');background-size:250px 140px}";
rvsShim(rvsUid);
