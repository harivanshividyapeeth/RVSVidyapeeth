/* RVS CMS loader — index.html mein add karein:  <script type="module" src="cms-loader.js"></script>
   Firestore se folders/items padhkar site ke existing design mein dikhata hai. Fail hone par site normal chalti rehti hai. */
import {collection,getDocs,getDoc,setDoc,doc} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

/* Rank/Percentile + online-only tests (rvs-rank.js). File na mile to bhi site normal chalti hai. */
import('./rvs-tabs.js').catch(e=>console.warn('[RVS tabs] load failed:',e&&e.message||e));
import('./rvs-nav.js').catch(e=>console.warn('[RVS nav] load failed:',e&&e.message||e));
import('./rvs-sync.js').catch(e=>console.warn('[RVS sync] load failed:',e&&e.message||e));
import('./rvs-testi.js').catch(e=>console.warn('[RVS reviews] load failed:',e&&e.message||e));
import('./rvs-planner.js').catch(e=>console.warn('[RVS planner] load failed:',e&&e.message||e));
import('./rvs-pause.js').catch(e=>console.warn('[RVS pause] load failed:',e&&e.message||e));
import('./rvs-rank.js').catch(e=>console.warn('[RVS rank] load failed:',e&&e.message||e));

(()=>{const st=document.createElement('style');st.textContent='.rvs-notice{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:8px;border-radius:14px;background:linear-gradient(135deg,#4a1020,#7a1f35);border:1px solid #ffd45c;box-shadow:0 6px 18px rgba(74,16,32,.25);color:#fff4d9;font-weight:700;font-size:14px;text-decoration:none}.rvs-nbadge{flex:none;padding:6px 10px;border-radius:9px;background:linear-gradient(135deg,#ffd45c,#f2ac1d);color:#101b32;font-size:12px;font-weight:800}.rvs-nview{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}.rvs-ntext{display:inline-block;white-space:nowrap;will-change:transform}';document.head.appendChild(st)})();
function rvsScroll(box,view,text){
  let x=null,last=0,hold=false;
  box.addEventListener('pointerdown',()=>{hold=true});['pointerup','pointercancel','pointerleave'].forEach(t=>box.addEventListener(t,()=>{hold=false}));
  const step=t=>{if(!box.isConnected)return;const w=view.clientWidth,dt=Math.max(0,Math.min(t-last,50));last=t;
    if(w){if(x===null)x=w*0.35;else if(!hold)x-=dt*0.05;if(x<-text.offsetWidth)x=w;text.style.transform='translate3d('+x+'px,0,0)'}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
const KEY='RVS_CMS_CACHE',$=id=>document.getElementById(id);
const okUrl=u=>/^https?:\/\//i.test(u)||/^[\w\-./]+\.(html|pdf|json)$/i.test(u);
const ord=(a,b)=>(a.order??0)-(b.order??0)||String(a.title).localeCompare(b.title);
/* Premium look: emoji ki jagah saaf line icons */
const SV=d=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const ICON={
  video:SV('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>'),
  test:SV('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>'),
  pdf:SV('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  link:SV('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  folder:SV('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>')
};
(()=>{const st=document.createElement('style');st.textContent='.panel .ico .ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:#8a5a00}body.dark .panel .ico .ic{color:#f5d27a}';document.head.appendChild(st)})();

/* ===== DAILY WISH / AAJ KA VICHAR (home page) =====
   Firebase read/write bilkul nahi lagta: list isi file me hai. Admin > Notice me "Auto wish" se ON/OFF.
   Format: [tareekh, naam, shubhkamna, priority].  tareekh 'MM-DD' = har saal; 'YYYY-MM-DD' = sirf us saal (tyohaar).
   Ek din me kai hon to sabse zyada priority wala dikhta hai. Tyohaaron ki 'YYYY-MM-DD' dates har saal naye saal ke liye jodni hongi. */
const DAYS=[
 ['01-01','नववर्ष','नववर्ष की हार्दिक शुभकामनाएँ! यह साल आपकी मेहनत को सफलता में बदले।',70],
 ['01-12','राष्ट्रीय युवा दिवस','स्वामी विवेकानंद जयंती पर नमन। लक्ष्य पाने तक डटे रहिए।',70],
 ['01-23','नेताजी सुभाष चंद्र बोस जयंती','नेताजी को शत-शत नमन। उनके साहस से प्रेरणा लें।',70],
 ['01-26','गणतंत्र दिवस','आप सभी को गणतंत्र दिवस की हार्दिक शुभकामनाएँ! जय हिंद।',100],
 ['01-30','शहीद दिवस','देश के लिए प्राण न्योछावर करने वाले शहीदों को विनम्र श्रद्धांजलि।',60],
 ['02-28','राष्ट्रीय विज्ञान दिवस','राष्ट्रीय विज्ञान दिवस की शुभकामनाएँ। जिज्ञासा बनाए रखिए, सवाल पूछते रहिए।',50],
 ['03-08','अंतरराष्ट्रीय महिला दिवस','सभी महिलाओं को महिला दिवस की हार्दिक शुभकामनाएँ।',65],
 ['04-14','डॉ. भीमराव अंबेडकर जयंती','बाबासाहेब को नमन। शिक्षा ही सबसे बड़ी ताकत है।',75],
 ['05-01','श्रमिक दिवस','सभी मेहनतकश साथियों को श्रमिक दिवस की शुभकामनाएँ।',50],
 ['06-05','विश्व पर्यावरण दिवस','आज एक पौधा लगाइए और धरती को हरा-भरा रखने में साथ दीजिए।',50],
 ['06-21','अंतरराष्ट्रीय योग दिवस','योग दिवस की शुभकामनाएँ। स्वस्थ तन में ही स्वस्थ मन रहता है।',60],
 ['08-02','पं. रविशंकर शुक्ल जयंती','छत्तीसगढ़ के निर्माण में योगदान देने वाले पं. रविशंकर शुक्ल जी को नमन।',80],
 ['08-15','स्वतंत्रता दिवस','आप सभी को स्वतंत्रता दिवस की हार्दिक शुभकामनाएँ! जय हिंद, जय भारत।',100],
 ['09-05','शिक्षक दिवस','सभी गुरुजनों को शिक्षक दिवस की हार्दिक शुभकामनाएँ और सादर प्रणाम।',80],
 ['09-14','हिंदी दिवस','हिंदी दिवस की शुभकामनाएँ। अपनी भाषा पर गर्व कीजिए।',60],
 ['10-02','गांधी जयंती','गांधी जयंती पर बापू को नमन। सत्य और सादगी अपनाइए।',75],
 ['10-15','डॉ. ए.पी.जे. अब्दुल कलाम जयंती','कलाम साहब को नमन। बड़े सपने देखिए और उन्हें पूरा करने में जुट जाइए।',55],
 ['10-31','राष्ट्रीय एकता दिवस','सरदार वल्लभभाई पटेल जयंती पर नमन। एकता में ही देश की ताकत है।',70],
 ['11-01','छत्तीसगढ़ स्थापना दिवस','जय जोहार! छत्तीसगढ़ राज्य स्थापना दिवस की आप सभी को हार्दिक बधाई।',98],
 ['11-14','बाल दिवस','बाल दिवस की शुभकामनाएँ। अपने भीतर का बच्चा हमेशा जिंदा रखिए।',60],
 ['11-28','छत्तीसगढ़ी राजभाषा दिवस','जय जोहार! छत्तीसगढ़ी राजभाषा दिवस की बधाई। अपनी बोली-भाषा पर गर्व कीजिए।',82],
 ['12-10','शहीद वीर नारायण सिंह बलिदान दिवस','छत्तीसगढ़ के अमर सपूत शहीद वीर नारायण सिंह जी को शत-शत नमन।',82],
 ['12-18','गुरु घासीदास जयंती','जय सतनाम! गुरु घासीदास जयंती की हार्दिक शुभकामनाएँ।',90],
 ['12-22','राष्ट्रीय गणित दिवस','श्रीनिवास रामानुजन को नमन। गणित का अभ्यास रोज़ कीजिए, डर अपने आप भाग जाएगा।',55],
 ['12-25','क्रिसमस','क्रिसमस की हार्दिक शुभकामनाएँ।',60],
 /* tyohaar 2027 (panchang ke hisaab se; kuch jagah ek din aage-peeche ho sakta hai) */
 ['2027-03-06','महाशिवरात्रि','महाशिवरात्रि की हार्दिक शुभकामनाएँ। हर हर महादेव!',85],
 ['2027-03-22','होलिका दहन','होलिका दहन की शुभकामनाएँ। बुराई पर अच्छाई की जीत हो।',70],
 ['2027-03-23','होली','होली की रंग-बिरंगी हार्दिक शुभकामनाएँ! आपका जीवन खुशियों के रंगों से भरा रहे।',90],
 ['2027-04-15','रामनवमी','रामनवमी की हार्दिक शुभकामनाएँ। जय श्री राम!',80],
 ['2027-08-02','हरेली','जय जोहार! छत्तीसगढ़ के पहले पर्व हरेली की आप सभी को हार्दिक बधाई।',92],
 ['2027-08-17','रक्षाबंधन','भाई-बहन के प्यार के पर्व रक्षाबंधन की हार्दिक शुभकामनाएँ।',88],
 ['2027-08-25','श्रीकृष्ण जन्माष्टमी','जन्माष्टमी की हार्दिक शुभकामनाएँ। जय श्री कृष्ण!',88],
 ['2027-09-03','तीजा','जय जोहार! तीजा पर्व की सभी बहनों-माताओं को हार्दिक शुभकामनाएँ।',92],
 ['2027-09-04','गणेश चतुर्थी','गणेश चतुर्थी की हार्दिक शुभकामनाएँ। गणपति बप्पा मोरया!',85],
 ['2027-10-09','दशहरा','विजयादशमी की हार्दिक शुभकामनाएँ। बुराई पर अच्छाई की जीत का पर्व मंगलमय हो।',90],
 ['2027-10-29','दीपावली','आपको और आपके परिवार को दीपावली की हार्दिक शुभकामनाएँ। आपका जीवन रोशनी से भरा रहे।',95]
];
const THOUGHTS=[
 'रोज़ थोड़ा-थोड़ा पढ़ना, एक दिन बड़ी मंज़िल बन जाता है।',
 'आज का अभ्यास ही कल की सफलता की नींव है।',
 'गलतियाँ सीखने का हिस्सा हैं, उनसे घबराइए नहीं।',
 'जो काम आज कर सकते हैं, उसे कल पर मत छोड़िए।',
 'लगातार मेहनत करने वाले को देर-सबेर रास्ता मिल ही जाता है।',
 'मोबाइल थोड़ी देर दूर रखिए, किताब से दोस्ती कीजिए।',
 'हर मॉक टेस्ट आपको अगली बार बेहतर बनाता है।',
 'कमज़ोर विषय से भागिए मत, उसी पर सबसे ज़्यादा समय दीजिए।',
 'समय की कीमत वही समझता है जिसे मंज़िल पानी हो।',
 'छोटे लक्ष्य बनाइए, रोज़ पूरे कीजिए, बड़ा लक्ष्य अपने आप पूरा होगा।',
 'आत्मविश्वास तैयारी से आता है, तैयारी रोज़ से।',
 'हार मान लेना आसान है, डटे रहना ही असली जीत है।',
 'पहले समझिए, फिर याद कीजिए, तभी पढ़ाई टिकती है।',
 'सुबह का एक घंटा पूरे दिन का रुख बदल देता है।',
 'दूसरों से नहीं, कल के अपने आप से मुकाबला कीजिए।',
 'रिवीजन ही वह चाबी है जो पढ़ा हुआ दिमाग में ताला लगाकर रखती है।',
 'नींद पूरी लीजिए, थका दिमाग कुछ याद नहीं रखता।',
 'सवाल गलत हो जाए तो उसकी वजह ढूँढिए, यही असली पढ़ाई है।',
 'मेहनत का कोई शॉर्टकट नहीं होता, पर सही तरीका ज़रूर होता है।',
 'जिस दिन मन न लगे, उस दिन भी थोड़ा पढ़ लीजिए। यही आदत जिताती है।',
 'भरोसा रखिए, आपकी मेहनत बेकार नहीं जाएगी।',
 'सफलता उन्हीं को मिलती है जो रोज़ बिना रुके चलते हैं।',
 'पिछला रिज़ल्ट आपकी पहचान नहीं, अगला प्रयास आपकी पहचान बनेगा।',
 'टाइम टेबल बनाइए और उस पर टिके रहिए।',
 'थोड़ा-थोड़ा रोज़ करना, कभी-कभी बहुत करने से कहीं बेहतर है।',
 'अपने सपने इतने बड़े रखिए कि नींद उड़ जाए और मेहनत शुरू हो जाए।',
 'शुरुआत करना ही आधी जीत है, आज ही शुरू कीजिए।',
 'आज जो सीखेंगे, वही कल परीक्षा में काम आएगा।',
 'मुश्किल सवाल से डरिए मत, वही आपको मज़बूत बनाता है।',
 'अच्छे नंबर से ज़्यादा ज़रूरी है अच्छी समझ।',
 'एक दिन में नहीं, पर रोज़ के प्रयास से सब कुछ संभव है।'
];
function dailyCard(){
  const ist=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));
  const y=ist.getFullYear(),m=String(ist.getMonth()+1).padStart(2,'0'),d=String(ist.getDate()).padStart(2,'0');
  const hit=DAYS.filter(x=>x[0]===y+'-'+m+'-'+d||x[0]===m+'-'+d).sort((a,b)=>b[3]-a[3])[0];
  if(hit)return{t:hit[1],w:hit[2]};
  const doy=Math.floor((Date.UTC(y,ist.getMonth(),ist.getDate())-Date.UTC(y,0,0))/864e5);
  return{t:'आज का विचार',w:THOUGHTS[doy%THOUGHTS.length]};
}

/* JSON mock: admin panel me Test ka link .json ho to _template.html se test page yahin ban jata hai.
   JSON file aur _template.html dono website ke main (root) folder me honi chahiye. */
const isJson=u=>/\.json([?#]|$)/i.test(u||'');
async function jsonTest(url,mv){
  const name=String(url).split(/[?#]/)[0].split('/').pop();
  const get=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw new Error(p+' '+r.status);return r};
  let html=await (await get('_template.html')).text();
  let j;
  if(name.startsWith('fb-')){                       /* admin se upload hua mock: Firestore se */
    /* COST FIX: mock ki file student ke browser me 24 ghante save; dobara kholne par Firestore read nahi lagta */
    const CK='RVS_MOCK_'+name,TTL=24*3600*1000;let raw=null;
    /* mv = version stamp set by the admin panel whenever the mock changes (it comes with the CMS bundle, so no extra read): a changed stamp refreshes the cache immediately */
    try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.j&&Date.now()-c.t<TTL&&(c.mv||0)===(+mv||0))raw=c.j}catch(e){}
    if(!raw){
      const d=await getDoc(doc(window.rvsFirebase.db,'mockfiles',name.slice(0,-5)));
      if(!d.exists())throw new Error('mock not found');
      raw=d.data().j;
      try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),j:raw,mv:+mv||0}))}catch(e){}   /* storage full ho to bhi chalega */
    }
    j=JSON.parse(raw);
  }else j=await (await get(name)).json();
  const qs=j.questions||[];
  if(!qs.length)throw new Error('no questions');
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const js=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const mins=Math.max(1,Math.round(+j.minutes||20)),title=String(j.title||'Mock Test').slice(0,80),exam=String(j.exam||'Mock Test').slice(0,80);
  let neg=j.neg==null||j.neg===''?0.25:Number(j.neg);if(!(neg>=0&&neg<=1))neg=0.25;
  const near=(a,b)=>Math.abs(a-b)<0.002,negF=neg===0?'0':near(neg,0.25)?'1/4':near(neg,1/3)?'1/3':near(neg,0.5)?'1/2':neg===1?'1':String(+neg.toFixed(3));
  /* Images: sirf data:image (png/jpg/gif/webp) maane jate hain; baaki sab hata diya jata hai */
  const okImg=v=>{v=String(v||'');return /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)?v:''};
  const PH=/^\s*see[\s_]*(the[\s_]*)?(question[\s_]*)?(image|img|figure|diagram)\s*\.?\s*$/i;   /* 'See Question_Image' jaisa placeholder text image ke saath na dikhe */
  const Q=qs.map(q=>{const o=(q.o||[]).slice(0,4).map(String);while(o.length<4)o.push('-');const i=okImg(q.img),oi=[0,1,2,3].map(k=>okImg((q.oi||[])[k])),hh=String(q.h||q.e||''),ee=String(q.e||q.h||'');
    return{h:i&&PH.test(hh)?'':hh,e:i&&PH.test(ee)?'':ee,o,a:Math.max(0,Math.min(3,+q.a||0)),i,...(oi.some(Boolean)?{oi}:{})}});
  const map={TITLE:esc(title),EXAM:esc(exam),TITLE_UP:title.toUpperCase().replace(/[\\"<>\r\n]/g,' '),
    SLUG:title.replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||'Mock',NQ:String(Q.length),NEG:String(neg),NEGF:negF,NEGEN:neg>0?'\u2212'+negF+' mark':'0 mark (no negative marking)',NEGHI:neg>0?'\u2212'+negF+' \u0905\u0902\u0915':'0 \u0905\u0902\u0915 (\u0928\u0947\u0917\u0947\u091f\u093f\u0935 \u092e\u093e\u0930\u094d\u0915\u093f\u0902\u0917 \u0928\u0939\u0940\u0902)',NEGSHORT:neg>0?'\u2212'+negF+' for each wrong answer':'No negative marking',MIN:String(mins),MMSS:mins+':00',SECONDS:String(mins*60),
    QUESTIONS:js(Q),TOPICS:js(qs.map(q=>String(q.topic||'General'))),EXPLS:js(qs.map(q=>[String(q.sol||''),String(q.trick||''),okImg(q.si)]))};
  Object.keys(map).forEach(k=>{html=html.split('{{'+k+'}}').join(map[k])});
  return html;
}

/* Class folder ke 4 tabs: Class | Class PDF | Notes | Mock Test */
const TAB_NAMES=['Class','Class PDF','Notes','Mock Test'];
const TAB_EMPTY=['No classes have been added yet.','No class PDFs have been added yet.','No notes have been added yet.','No mock tests have been added yet.'];
const tabSel={};
const tabOf=k=>k==='pdf'?1:k==='notes'?2:k==='test'?3:0;
(()=>{const st=document.createElement('style');st.textContent='.rvs-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 14px}.rvs-tabs button{min-width:0;padding:10px 2px;border-radius:10px;border:1.5px solid #d5a642;background:#fff;color:#14213d;font-weight:800;font-size:12px;line-height:1.2;cursor:pointer}.rvs-tabs button.on{background:#14213d;color:#fff}body.dark .rvs-tabs button{background:transparent;color:#f5d27a}body.dark .rvs-tabs button.on{background:#d5a642;color:#14213d}';document.head.appendChild(st)})();
function pickTab(sec,n){
  tabSel[sec.id]=n;
  sec.querySelectorAll(':scope > .rvs-tabs button').forEach((b,i)=>b.classList.toggle('on',i===n));
  sec.querySelectorAll(':scope > .rvs-pane').forEach((p,i)=>p.hidden=i!==n);
}
function makeTabs(sec){
  const bar=document.createElement('div');bar.className='rvs-tabs';bar.dataset.cms=1;
  const panes=TAB_NAMES.map((name,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>pickTab(sec,i);bar.appendChild(b);
    const p=document.createElement('div');p.className='rvs-pane';p.dataset.cms=1;return p;
  });
  [...sec.children].forEach(c=>{
    if(!c.classList.contains('panel'))return;
    if(c.dataset.cms)panes[+c.dataset.tab||0].appendChild(c);
    else if(c.style.cursor==='default')c.style.display='none';
  });
  panes.forEach((p,i)=>{if(!p.children.length){const e=document.createElement('p');e.textContent=TAB_EMPTY[i];e.style.cssText='text-align:center;opacity:.7;padding:18px 8px';p.appendChild(e)}});
  const w=sec.querySelector(':scope > .welcome');
  if(w)w.after(bar,...panes);else sec.append(bar,...panes);
  pickTab(sec,tabSel[sec.id]||0);
}

function render({F,I,S}){
  const ALL=F;   /* FIX: filter se pehle ki poori list (kaun se section Firestore se chalte hain, ye jaanne ke liye) */
  /* FIX: jis folder me student abhi khula hai, data refresh hone par wo gayab (blank screen) na ho */
  const _vis=[...document.querySelectorAll('main > section')].find(x=>!x.hidden&&x.dataset.cms),keepId=_vis&&_vis.id;
  document.querySelectorAll('[data-cms]').forEach(e=>e.remove());
  const main=document.querySelector('main'),home=$('home');
  if(!main)return;

  if(S&&S.noticeOn&&S.notice&&home){
    const n=document.createElement(S.link&&okUrl(S.link)?'a':'div');n.dataset.cms=1;
    const nb=document.createElement('span'),nv=document.createElement('span'),nt=document.createElement('span');
    nb.className='rvs-nbadge';nb.textContent='🔔 Notice';nv.className='rvs-nview';nt.className='rvs-ntext';nt.textContent=S.notice;
    nv.appendChild(nt);n.append(nb,nv);
    rvsScroll(n,nv,nt);
    if(n.tagName==='A'){n.href=S.link;n.target='_blank';n.rel='noopener'}
    n.className='rvs-notice';
    home.insertBefore(n,home.firstChild);
  }
  /* Roz ki shubhkamna / aaj ka vichar (admin se Auto wish OFF ho to nahi dikhta). Notice ke upar dikhta hai. */
  if(home&&(!S||S.autoWish!==false)){try{
    const c=dailyCard(),w=document.createElement('div');w.dataset.cms=1;
    w.style.cssText='margin:0 0 14px;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,#4a1020,#7a1f35);border:1px solid #ffd45c;box-shadow:0 6px 18px rgba(74,16,32,.25);text-align:center';
    const a=document.createElement('div');a.textContent=c.t;a.style.cssText='color:#f5d27a;font-weight:800;font-size:13px;margin-bottom:4px';
    const b=document.createElement('div');b.style.cssText='overflow:hidden;white-space:nowrap;text-align:left;color:#fff;font-weight:700;font-size:16px;line-height:1.8';
    const bt=document.createElement('span');bt.textContent=c.w;bt.style.cssText='display:inline-block;will-change:transform';b.appendChild(bt);
    w.append(a,b);home.insertBefore(w,home.firstChild);rvsScroll(w,b,bt);
  }catch(e){console.warn('[daily wish]',e&&e.message||e)}}

  /* Schedule: publishAt / unpublishAt (admin se 'Go live at' / 'Hide at') */
  const isLive=x=>x.published!==false&&(!x.publishAt||Date.now()>=x.publishAt)&&(!x.unpublishAt||Date.now()<x.unpublishAt);
  F=F.filter(isLive);
  const map=Object.fromEntries(F.map(f=>[f.id,f]));
  const live=f=>!f.parentId||(map[f.parentId]&&live(map[f.parentId]));
  F=F.filter(live);
  const secId=f=>(f.slug&&$(f.slug)&&!$(f.slug).dataset.cms)?f.slug:'cms-'+f.id;
  const root=f=>f.section==='free'?'freeclasses':'mock';
  const parentSec=f=>f.parentId?secId(map[f.parentId]):root(f);
  const parentTitle=f=>f.parentId?map[f.parentId].title:(f.section==='free'?'Free Classes':'Mock Test');

  /* FIX: index.html ke purane (hard-coded) folder panels bhi ab Firestore ke hisaab se chalenge:
     - admin se delete/hide kiya hua folder website se bhi hat jayega
     - admin ke order (up/down) ke hisaab se panels lagenge
     Jis section ka koi folder Firestore me nahi hai, uske purane panels jaise the waise rahenge (safe). */
  const managed=new Set(ALL.filter(f=>!f.parentId).map(f=>f.section==='free'?'freeclasses':'mock'));
  const staticPanels={};
  ['freeclasses','mock'].forEach(r=>{const s=$(r);if(!s)return;[...s.children].forEach(p=>{
    if(!p.classList||!p.classList.contains('panel')||p.dataset.cms)return;
    const m=/show\('([\w-]+)'\)/.exec(p.getAttribute('onclick')||'');if(!m||m[1].startsWith('mock-dyn-'))return;
    p.style.display='';staticPanels[m[1]]=p;
    if(managed.has(r)&&!F.some(f=>!f.parentId&&f.slug===m[1]))p.style.display='none';
  })});

  const panel=(ico,title,sub,fn)=>{
    const d=document.createElement('div');d.className='panel';d.dataset.cms=1;
    d.innerHTML='<span class="ico"></span><div><strong></strong><small></small></div><span class="arrow">›</span>';
    if(/^<svg/.test(ico))d.children[0].innerHTML=ico;else d.children[0].textContent=ico;   /* apna icon = SVG, admin ka emoji = text */d.querySelector('strong').textContent=title;d.querySelector('small').textContent=sub||'';
    d.onclick=fn;return d;
  };

  /* Classwise Mock Test folder (bina subfolder wala) alag panel nahi; uske test class ke Mock Test tab me */
  const merged=f=>f.kind==='cwmock'&&f.section==='free'&&!!map[f.parentId]&&!F.some(x=>x.parentId===f.id);
  const itemCount=f=>I.filter(x=>x.folderId===f.id&&isLive(x)).length+F.filter(x=>x.parentId===f.id).reduce((n,x)=>n+(merged(x)?itemCount(x):1),0);

  /* 1) har folder ka section (naya ya existing static) */
  F.sort(ord).forEach(f=>{
    const id=secId(f);let sec=$(id);
    if(!sec){
      sec=document.createElement('section');sec.id=id;sec.hidden=true;sec.dataset.cms=1;
      sec.innerHTML='<button class="back"></button><div class="welcome"><h2></h2><p></p></div>';
      sec.querySelector('.back').textContent='← '+parentTitle(f);
      sec.querySelector('.back').onclick=()=>show(parentSec(f));
      sec.querySelector('h2').textContent=f.title;sec.querySelector('p').textContent=f.desc||'';
      main.appendChild(sec);
    }
    /* parent mein folder ka panel (existing static folder ka panel dobara nahi banta) */
    if(id.startsWith('cms-')){
      const host=$(parentSec(f));
      if(host&&!merged(f)){const n=itemCount(f);
        const pn=panel(f.icon||ICON.folder,f.title,(f.desc||'')+(f.desc?' • ':'')+n+' items',()=>{const s=$(id);if(s&&s.querySelector(':scope > .rvs-tabs'))pickTab(s,0);show(id)});
        if(f.kind==='cwmock')pn.dataset.tab=3;
        host.appendChild(pn);}
    }
    else if(!f.parentId){const p=staticPanels[id];if(p&&p.parentNode){p.parentNode.appendChild(p);   /* purana folder panel: admin ke order me */
      /* FIX: admin me naam/description edit karne par purane folder ka panel, heading aur breadcrumb bhi badlo.
         Naam same ho to HTML ka original text hi rehta hai (kuch nahi badalta). */
      const st=p.querySelector('strong'),sm=p.querySelector('small');
      if(st){if(p.dataset.o1===undefined)p.dataset.o1=st.textContent;st.textContent=f.title||p.dataset.o1}
      if(sm){if(p.dataset.o2===undefined)p.dataset.o2=sm.textContent;sm.textContent=f.desc||p.dataset.o2}
      const changed=!!f.title&&f.title!==p.dataset.o1;
      const h=sec&&sec.querySelector('.welcome h2');
      if(h){if(h.dataset.o3===undefined)h.dataset.o3=h.textContent;h.textContent=changed?f.title:h.dataset.o3}
      const bc=sec&&sec.querySelector('.breadcrumb'),lt=bc&&bc.lastChild;
      if(lt&&lt.nodeType===3){if(bc.dataset.o4===undefined)bc.dataset.o4=lt.nodeValue;lt.nodeValue=changed?' › '+f.title:bc.dataset.o4}
    }}
  });

  /* 2) items */
  const cleared=new Set();
  I.filter(i=>isLive(i)&&map[i.folderId]&&okUrl(i.url||'')).sort(ord).forEach(i=>{
    let f=map[i.folderId];if(merged(f))f=map[f.parentId];
    const id=secId(f),sec=$(id);if(!sec)return;
    if(!cleared.has(id)){cleared.add(id);sec.querySelectorAll('.panel[style*="cursor:default"]').forEach(p=>p.remove())}   // "No classes added yet" hatao
    const ip=panel(ICON[i.kind==='notes'?'pdf':i.kind]||ICON.link,i.title,i.desc||'',()=>{
      if(i.kind==='test'){
        const fr=$('testFrame'),b=$('testBack');if(!fr)return;
        window.__rvsMockActive=false;
        if(b){b.textContent='← '+f.title;b.onclick=()=>{fr.removeAttribute('srcdoc');fr.src='about:blank';show(id)}}
        /* test page ko fetch karke site ke normal test system (name/phone prefill + result save) se chalao */
        const key='CMS_'+i.id;
        window.__rvsCurKey=key;window.__rvsCurTitle=i.title;window.__rvsCfg={key:key,review:null};
        (isJson(i.url)?jsonTest(i.url,i.mv):fetch(i.url).then(r=>{if(!r.ok)throw 0;return r.text()})).then(h=>{
          const base='<base href="'+new URL(isJson(i.url)?location.pathname:i.url,location.href).href+'">';
          h=h.indexOf('<head>')>-1?h.replace('<head>','<head>'+base):base+h;
          fr.removeAttribute('src');fr.srcdoc=window.rvsFrameFx?window.rvsFrameFx(h):h;
        }).catch(e=>{window.__rvsCfg=null;if(isJson(i.url)){console.warn('[RVS CMS] mock failed:',e&&e.message);alert('Unable to load this mock test. Please check your internet connection and try again.');show(id);return}fr.removeAttribute('srcdoc');fr.src=i.url});   /* fetch fail: purana tareeka */
        show('test');
      }else if(i.kind==='video'&&/(youtu\.be|youtube(-nocookie)?\.com)\//i.test(i.url||'')){
        /* Speed: video ki jaankari pehle hi de do, taaki player Firestore ka wait na kare */
        try{const u=window.rvsFirebase&&window.rvsFirebase.auth&&window.rvsFirebase.auth.currentUser;if(u)sessionStorage.setItem('RVS_VID::'+u.uid+'::'+i.id,JSON.stringify({title:i.title||'',url:i.url}))}catch(e){}
        /* FIX: video se back aane par isi folder me wapas laane ke liye raasta (home -> folder -> subfolder) yaad rakho */
        try{const chain=[];let x=f,t=f;while(x){chain.unshift(secId(x));t=x;x=x.parentId?map[x.parentId]:null}chain.unshift(root(t));sessionStorage.setItem('RVS_RET',JSON.stringify({t:Date.now(),c:chain}))}catch(e){}
        location.href='watch.html?i='+encodeURIComponent(i.id);}   /* YouTube video: apne custom player me */
      else window.open(i.url,'_blank','noopener');
    });
    ip.dataset.tab=tabOf(i.kind);sec.appendChild(ip);
  });
  /* 3) Free Classes ke har class folder me tabs */
  F.filter(f=>f.section==='free'&&f.kind!=='cwmock').forEach(f=>{const sec=$(secId(f));if(sec)makeTabs(sec)});
  if(keepId){const n=$(keepId);if(n)n.hidden=false;else if(typeof renderScreen==='function')renderScreen('home')}
}

/* FIX: video (watch.html) se back aane par seedha home ke bajay usi folder me wapas */
let _ret=null;try{_ret=JSON.parse(sessionStorage.getItem('RVS_RET')||'null')}catch(e){}
function dropRet(){_ret=null;try{sessionStorage.removeItem('RVS_RET')}catch(e){}}
function tryRestore(){
  if(!_ret)return;
  if(!Array.isArray(_ret.c)||Date.now()-_ret.t>30*60*1000){dropRet();return}
  if(!_ret.c.every(id=>$(id)))return;                       // sections abhi bane nahi, agla render try karega
  const path=_ret.c;dropRet();
  path.forEach(id=>show(id));
}
window.addEventListener('pageshow',e=>{if(e.persisted)dropRet()});   // page seedha memory se laut aaya, to screen pehle se wahi hai

async function boot(){
  try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c){render(c);tryRestore()}}catch(e){}      // offline/fast: purana cache
  let w=0;while(!window.rvsFirebase&&w++<100)await new Promise(r=>setTimeout(r,100));
  if(!window.rvsFirebase){dropRet();return}
  try{
    const db=window.rvsFirebase.db;
    let data=null;                                   /* pehle bundle: poora CMS 1 read me */
    try{const b=await getDoc(doc(db,'cms_bundle','site'));if(b.exists()){const x=JSON.parse(b.data().j);if(Array.isArray(x.F)&&Array.isArray(x.I))data=x}}catch(e){}
    if(!data){
      const [f,i,s]=await Promise.all([getDocs(collection(db,'cms_folders')),getDocs(collection(db,'cms_items')),getDoc(doc(db,'cms_settings','site'))]);
      data={F:f.docs.map(d=>({id:d.id,...d.data()})),I:i.docs.map(d=>({id:d.id,...d.data()})),S:s.exists()?s.data():null};
    }
    render(data);tryRestore();dropRet();
    try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}
  }catch(e){console.warn('[RVS CMS] load failed:',e&&e.code||e)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

/* Question report: the test page (iframe) sends a report; it is saved as qreports/{testKey}__{q}__{uid}.
   Cost: 1 write per report; a student can report a given question only once (rules block a second write). */
window.addEventListener('message',async ev=>{
  const d=ev.data&&ev.data.rvsReport;if(!d)return;
  const fr=$('testFrame');if(!fr||ev.source!==fr.contentWindow)return;
  const reply=r=>{try{ev.source.postMessage({rvsReportAck:r,q:d.q},'*')}catch(e){}};
  try{
    const fb=window.rvsFirebase,u=fb&&fb.auth&&fb.auth.currentUser,key=window.__rvsCurKey;
    if(!u||!key)return reply('login');
    const q=Math.max(0,Math.min(499,parseInt(d.q,10)||0));
    await setDoc(doc(fb.db,'qreports',key+'__'+q+'__'+u.uid),{uid:u.uid,testKey:String(key).slice(0,100),testTitle:String(window.__rvsCurTitle||'').slice(0,120),q,qt:String(d.qt||'').slice(0,200),reason:String(d.reason||'Other').slice(0,60),ts:Date.now()});
    reply('ok');
  }catch(e){reply(e&&e.code==='permission-denied'?'dup':'fail')}
});
