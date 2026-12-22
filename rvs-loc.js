/* RVS login location — sirf student ki permission se.
   Login ke baad pehle apna popup aata hai (Allow / Not now). Allow karne par hi browser GPS permission maangta hai.
   Mana karne par 7 din tak dobara nahi poochta, aur site waise hi chalti hai. Data Firestore 'login_logs' me jata hai. */
import {collection,addDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const GAP=12*60*60*1000,SNOOZE=7*24*60*60*1000,RETRY=60*60*1000;
const ls={get:k=>{try{return +localStorage.getItem(k)||0}catch(e){return 0}},set:(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}}};

(async()=>{
  let w=0;while(!window.rvsFirebase&&w++<100)await new Promise(r=>setTimeout(r,100));
  const FB=window.rvsFirebase;
  if(!FB||!FB.auth||!FB.onAuthStateChanged||!navigator.geolocation)return;
  let busy=false;

  FB.onAuthStateChanged(FB.auth,u=>{if(u)setTimeout(()=>start(u),2500)});

  async function start(u){
    if(busy||FB.auth.currentUser!==u)return;
    const kLast='RVS_LOC_LAST::'+u.uid,kNo='RVS_LOC_NO::'+u.uid;
    if(Date.now()-ls.get(kLast)<GAP||Date.now()<ls.get(kNo))return;
    if(window.__rvsMockActive)return;                       // test chal raha ho to disturb nahi
    busy=true;
    try{
      let st='prompt';
      try{st=(await navigator.permissions.query({name:'geolocation'})).state}catch(e){}
      if(st==='denied'){ls.set(kNo,Date.now()+SNOOZE);return}       // browser me pehle se blocked
      if(st==='granted'){await capture(u,kLast,kNo);return}         // pehle allow kar chuka hai
      const ok=await ask();                                          // apna popup
      if(!ok){ls.set(kNo,Date.now()+SNOOZE);return}
      await capture(u,kLast,kNo);
    }finally{busy=false}
  }

  function capture(u,kLast,kNo){
    return new Promise(res=>{
      navigator.geolocation.getCurrentPosition(async p=>{
        try{
          await addDoc(collection(FB.db,'login_logs'),{
            uid:u.uid,email:u.email||'',name:u.displayName||'',
            lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5),acc:Math.round(p.coords.accuracy||0),
            at:serverTimestamp(),ua:(navigator.userAgent||'').slice(0,120)});
          ls.set(kLast,Date.now());
        }catch(e){console.warn('[RVS loc] save failed:',e&&e.code||e);ls.set(kNo,Date.now()+RETRY)}
        res();
      },err=>{
        ls.set(kNo,Date.now()+(err&&err.code===1?SNOOZE:RETRY));    // 1 = user ne mana kiya
        res();
      },{enableHighAccuracy:false,timeout:15000,maximumAge:600000});
    });
  }

  function ask(){
    return new Promise(res=>{
      const o=document.createElement('div');
      o.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(10,18,40,.6);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Arial,"Noto Sans Devanagari",sans-serif';
      o.innerHTML='<div style="background:#fff;color:#14213d;border-radius:16px;padding:20px;max-width:380px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.35);border-top:4px solid #d5a642">'+
        '<h3 style="margin:0 0 8px;font-size:18px">📍 Allow location access?</h3>'+
        '<p style="margin:0 0 12px;font-size:14px;line-height:1.5">We use your location only to keep your RVS VIDYAPEETH account secure and to support you better.</p>'+
        '<ul style="list-style:none;margin:0 0 14px;padding:0;font-size:13px;line-height:1.55;color:#33405a">'+
        '<li>✔ Recorded only when you log in, with no continuous tracking</li>'+
        '<li>✔ Never sold, shared with third parties or used for ads</li>'+
        '<li>✔ Completely optional, the app works fully without it</li>'+
        '<li>✔ You can turn it off anytime in your browser settings</li></ul>'+
        '<p style="margin:0 0 12px;font-size:12px"><a href="privacy.html" target="_blank" rel="noopener" style="color:#244b87;font-weight:700">Read our Privacy Policy</a></p>'+
        '<div style="display:flex;gap:10px"><button id="rl-no" style="flex:1;padding:11px;border-radius:10px;border:1px solid #cfd6e4;background:#eef1f7;color:#14213d;font-weight:700">Not now</button>'+
        '<button id="rl-ok" style="flex:1;padding:11px;border-radius:10px;border:0;background:#d5a642;color:#14213d;font-weight:700">Allow</button></div></div>';
      const done=v=>{o.remove();res(v)};
      o.querySelector('#rl-no').onclick=()=>done(false);
      o.querySelector('#rl-ok').onclick=()=>done(true);
      document.body.appendChild(o);
    });
  }
})();
