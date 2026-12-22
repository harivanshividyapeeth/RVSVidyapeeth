/* ===== RVS Step 10: login (no backend) ===== */
/* To add/change users, use RVS_Credential_Maker.html and paste its output between the markers. */
const RVS_SALT='RVS-VIDYAPEETH-2026';
/* Set to false to disable old local ID/password login (RVS001...) and allow only Firebase login */
const RVS_LEGACY_LOGIN=false;
/*USERS_START*/const RVS_USERS=[];/*USERS_END*/
(function(){
 function sha256(str){
  var enc=unescape(encodeURIComponent(str)),b=[],i;for(i=0;i<enc.length;i++)b.push(enc.charCodeAt(i));
  var K=[],P=[],j,c=0,isP=function(n){for(var k=2;k*k<=n;k++)if(n%k===0)return false;return true},fr=function(x){return((x-Math.floor(x))*4294967296)|0};
  for(var n=2;c<64;n++)if(isP(n)){if(c<8)P[c]=fr(Math.pow(n,.5));K[c++]=fr(Math.pow(n,1/3))}
  var l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);
  for(i=7;i>=0;i--)b.push(i>3?0:(l>>>(i*8))&255);
  var H=P.slice(0),ro=function(x,n){return(x>>>n)|(x<<(32-n))};
  for(var o=0;o<b.length;o+=64){var w=[];for(i=0;i<16;i++)w[i]=(b[o+i*4]<<24)|(b[o+i*4+1]<<16)|(b[o+i*4+2]<<8)|b[o+i*4+3];
   for(i=16;i<64;i++){var s0=ro(w[i-15],7)^ro(w[i-15],18)^(w[i-15]>>>3),s1=ro(w[i-2],17)^ro(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
   var a=H.slice(0);
   for(i=0;i<64;i++){var S1=ro(a[4],6)^ro(a[4],11)^ro(a[4],25),ch=(a[4]&a[5])^(~a[4]&a[6]),t1=(a[7]+S1+ch+K[i]+w[i])|0,S0=ro(a[0],2)^ro(a[0],13)^ro(a[0],22),mj=(a[0]&a[1])^(a[0]&a[2])^(a[1]&a[2]),t2=(S0+mj)|0;
    a=[(t1+t2)|0,a[0],a[1],a[2],(a[3]+t1)|0,a[4],a[5],a[6]]}
   for(i=0;i<8;i++)H[i]=(H[i]+a[i])|0}
  return H.map(function(x){return('00000000'+(x>>>0).toString(16)).slice(-8)}).join('');
 }
 var $=function(i){return document.getElementById(i)},SK='RVS_SESSION',DAYS=30;
 function hashOf(id,pw){return sha256(RVS_SALT+id.trim().toLowerCase()+':'+pw)}
 function valid(id,h){return RVS_USERS.some(function(u){return u[0].toLowerCase()===id.toLowerCase()&&u[1]===h})}
 function readSess(){
  try{var r=sessionStorage.getItem(SK)||localStorage.getItem(SK);if(!r)return null;var d=JSON.parse(r);
   if(d.exp&&d.exp<Date.now()){localStorage.removeItem(SK);return null}
   if(d.fb)return d;return(RVS_LEGACY_LOGIN&&valid(d.id,d.h))?d:null}catch(e){return null}
 }
 function unlock(id){
  document.body.classList.remove('rvs-locked');window.RVS_USER=id;var _sp=document.getElementById('rvsSplash');if(_sp&&_sp.parentNode)_sp.parentNode.removeChild(_sp);
  var g=$('hpGreet');if(g&&!/•/.test(g.textContent))g.textContent=g.textContent+' • '+id;
 }
 var logo=document.querySelector('header .logo');if(logo&&$('lgLogo'))$('lgLogo').src=logo.src;
 var s=readSess();if(s)unlock(s.id);else document.body.classList.add('rvs-locked');
 window.rvsUnlock=unlock;
 var fails=0,lockUntil=0;
 function submit(){
  var id=$('lgId').value.trim(),pw=$('lgPw').value,err=$('lgErr');
  if(Date.now()<lockUntil){err.textContent='Too many attempts. Try again in '+Math.ceil((lockUntil-Date.now())/1000)+'s.';return}
  if(!id||!pw){err.textContent='Please enter your email and password.';return}
  /* Firebase login: any email (or every ID when legacy login is off) */
  if(id.indexOf('@')>-1||!RVS_LEGACY_LOGIN){if(window.rvsFbEmailLogin)window.rvsFbEmailLogin(id,pw);else err.textContent='Online login is still loading. Please try again in a moment.';return}
  var h=hashOf(id,pw);
  if(valid(id,h)){
   var canon=RVS_USERS.filter(function(u){return u[0].toLowerCase()===id.toLowerCase()})[0][0];
   var d=JSON.stringify({id:canon,h:h,exp:Date.now()+DAYS*864e5});
   try{if($('lgKeep').checked)localStorage.setItem(SK,d);else sessionStorage.setItem(SK,d)}catch(e){}
   err.textContent='';$('lgPw').value='';unlock(canon);if(window.hpRefreshResume)hpRefreshResume();
  }else{
   fails++;err.textContent='Incorrect ID or password.';
   if(fails>=5){lockUntil=Date.now()+30000;fails=0;err.textContent='Too many attempts. Please wait 30 seconds.'}
  }
 }
 $('lgBtn').addEventListener('click',submit);
 ['lgId','lgPw'].forEach(function(i){$(i).addEventListener('keydown',function(e){if(e.key==='Enter')submit()})});
 $('lgEye').addEventListener('click',function(){var p=$('lgPw');p.type=p.type==='password'?'text':'password'});
 /* logout button in header */
 var box=document.querySelector('body>header>div:last-child');
 function doLogout(){try{sessionStorage.removeItem(SK);localStorage.removeItem(SK)}catch(e){}location.reload()}
 if(box){var b=document.createElement('button');b.className='rvs-logout';b.title='Log out';b.setAttribute('aria-label','Log out');
  b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 3v8"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0"/></svg><span>Logout</span>';
  b.onclick=function(){
   if(window.__rvsVocabActive||window.__rvsMockActive){
    rvsModal({icon:'⏸',title:'Test in progress',msg:'Please pause or exit your running test before logging out, so your progress is not lost.',buttons:[{t:'OK, got it',s:'',c:'primary',f:rvsCloseModal}]});return}
   rvsModal({icon:'🚪',title:'Log out?',msg:'You are signed in as <b>'+(window.RVS_USER||'')+'</b>.<br>You can sign in again anytime with your email or Google.',buttons:[{t:'Yes, Log out',s:'',c:'solid',f:doLogout},{t:'Stay signed in',s:'',c:'soft',f:rvsCloseModal}]});
  };box.appendChild(b)}
})();
