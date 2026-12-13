/* RVS CMS loader — index.html mein add karein:  <script type="module" src="cms-loader.js"></script>
   Firestore se folders/items padhkar site ke existing design mein dikhata hai. Fail hone par site normal chalti rehti hai. */
import {collection,getDocs,getDoc,doc} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

/* Rank/Percentile + online-only tests (rvs-rank.js). File na mile to bhi site normal chalti hai. */
import('./rvs-nav.js').catch(e=>console.warn('[RVS nav] load failed:',e&&e.message||e));
import('./rvs-sync.js').catch(e=>console.warn('[RVS sync] load failed:',e&&e.message||e));
import('./rvs-testi.js').catch(e=>console.warn('[RVS reviews] load failed:',e&&e.message||e));
import('./rvs-planner.js').catch(e=>console.warn('[RVS planner] load failed:',e&&e.message||e));
import('./rvs-pause.js').catch(e=>console.warn('[RVS pause] load failed:',e&&e.message||e));
import('./rvs-rank.js').catch(e=>console.warn('[RVS rank] load failed:',e&&e.message||e));

const KEY='RVS_CMS_CACHE',$=id=>document.getElementById(id);
const okUrl=u=>/^https?:\/\//i.test(u)||/^[\w\-./]+\.(html|pdf)$/i.test(u);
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
/* PREMIUM FOLDER ICONS: har folder ka icon ek jaisa gold tile + navy folder. Gradient nahi (hidden section me gradient kabhi kabhi gayab ho jata hai), isliye solid colours */
const PF_SVG='<svg class="pfi" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 9a3 3 0 0 1 3-3h6.2a3 3 0 0 1 2.2 1l1.4 1.6H26a3 3 0 0 1 3 3V13H3z" fill="#0d1b3a"/><path d="M3 12h26v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#1c3568"/><path d="M3.6 12.3h24.8" stroke="#f8e08e" stroke-width="1.4" stroke-linecap="round"/><path d="M16 15.4l1.25 2.5 2.75.4-2 1.95.5 2.75-2.5-1.3-2.5 1.3.5-2.75-2-1.95 2.75-.4z" fill="#f8e08e"/></svg>';
const CW_SVG='<svg class="pfi" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 9a3 3 0 0 1 3-3h6.2a3 3 0 0 1 2.2 1l1.4 1.6H26a3 3 0 0 1 3 3V13H3z" fill="#f8e08e"/><path d="M3 12h26v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#d5a642"/><path d="M3.6 12.3h24.8" stroke="#fff4c7" stroke-width="1.4" stroke-linecap="round"/><path d="M10.5 19.6l3.5 3.3 7.5-7.6" stroke="#0d1b3a" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
(()=>{const st=document.createElement('style');st.textContent='.panel .ico.pf{background:linear-gradient(145deg,#fff1bf,#f0c75e 55%,#c98f17);box-shadow:0 5px 12px rgba(180,130,20,.38),inset 0 1px 0 rgba(255,255,255,.65);transition:transform .18s}.panel .ico.pf.cw{background:linear-gradient(145deg,#2b4c8f,#0d1b3a);box-shadow:0 5px 12px rgba(13,27,58,.45),inset 0 1px 0 rgba(255,255,255,.2)}.panel:hover .ico.pf{transform:translateY(-1px) scale(1.04)}.panel .ico .pfi{width:30px;height:30px;display:block}';document.head.appendChild(st)})();
/* website ke purane (hard-coded) folders ka emoji 📁 bhi isi premium icon se badal do */
function premiumize(){document.querySelectorAll('.panel > .ico').forEach(e=>{if(e.querySelector('svg')||e.textContent.trim()!=='📁')return;e.classList.add('pf');e.innerHTML=PF_SVG})}
(()=>{const st=document.createElement('style');st.textContent='.panel .ico .ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:#8a5a00}body.dark .panel .ico .ic{color:#f5d27a}';document.head.appendChild(st)})();

function render({F,I,S}){
  const ALL=F;   /* FIX: filter se pehle ki poori list (kaun se section Firestore se chalte hain, ye jaanne ke liye) */
  /* FIX: jis folder me student abhi khula hai, data refresh hone par wo gayab (blank screen) na ho */
  const _vis=[...document.querySelectorAll('main > section')].find(x=>!x.hidden&&x.dataset.cms),keepId=_vis&&_vis.id;
  document.querySelectorAll('[data-cms]').forEach(e=>e.remove());
  const main=document.querySelector('main'),home=$('home');
  if(!main)return;

  if(S&&S.noticeOn&&S.notice&&home){
    const n=document.createElement(S.link&&okUrl(S.link)?'a':'div');n.dataset.cms=1;n.textContent=S.notice;
    if(n.tagName==='A'){n.href=S.link;n.target='_blank';n.rel='noopener'}
    n.style.cssText='display:block;margin:0 0 14px;padding:12px 15px;border-radius:12px;background:#fff4d9;border:1px solid #d5a642;color:#14213d;font-weight:700;font-size:14px;text-decoration:none';
    home.insertBefore(n,home.firstChild);
  }

  F=F.filter(f=>f.published!==false);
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
    const m=/show\('([\w-]+)'\)/.exec(p.getAttribute('onclick')||'');if(!m)return;
    p.style.display='';staticPanels[m[1]]=p;
    if(managed.has(r)&&!F.some(f=>!f.parentId&&f.slug===m[1]))p.style.display='none';
  })});

  const panel=(ico,title,sub,fn)=>{
    const d=document.createElement('div');d.className='panel';d.dataset.cms=1;
    d.innerHTML='<span class="ico"></span><div><strong></strong><small></small></div><span class="arrow">›</span>';
    if(ico==='PF'||ico==='CW'){d.children[0].className='ico pf'+(ico==='CW'?' cw':'');d.children[0].innerHTML=ico==='CW'?CW_SVG:PF_SVG}
    else if(/^<svg/.test(ico))d.children[0].innerHTML=ico;else d.children[0].textContent=ico;   /* apna icon = SVG, admin ka emoji = text */d.querySelector('strong').textContent=title;d.querySelector('small').textContent=sub||'';
    d.onclick=fn;return d;
  };

  /* 1) har folder ka section (naya ya existing static) */
  F.sort((a,b)=>((b.kind==='cwmock')-(a.kind==='cwmock'))||ord(a,b)).forEach(f=>{   /* Classwise Mock Test folder hamesha sabse pehle */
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
      if(host){const n=F.filter(x=>x.parentId===f.id).length+I.filter(x=>x.folderId===f.id&&x.published!==false).length;
        const cw=f.kind==='cwmock',dsc=f.desc||(cw?'Mock tests for this class':'');
        const p=panel(cw?'CW':(!f.icon||f.icon==='📁')?'PF':f.icon,f.title,dsc+(dsc?' • ':'')+n+' items',()=>show(id));
        const wel=cw&&host.querySelector(':scope > .welcome');
        if(wel)wel.after(p);else host.appendChild(p);}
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
  I.filter(i=>i.published!==false&&map[i.folderId]&&okUrl(i.url||'')).sort(ord).forEach(i=>{
    const f=map[i.folderId],id=secId(f),sec=$(id);if(!sec)return;
    if(!cleared.has(id)){cleared.add(id);sec.querySelectorAll('.panel[style*="cursor:default"]').forEach(p=>p.remove())}   // "No classes added yet" hatao
    sec.appendChild(panel(ICON[i.kind]||ICON.link,i.title,i.desc||'',()=>{
      if(i.kind==='test'){
        const fr=$('testFrame'),b=$('testBack');if(!fr)return;
        window.__rvsMockActive=false;
        if(b){b.textContent='← '+f.title;b.onclick=()=>{fr.removeAttribute('srcdoc');fr.src='about:blank';show(id)}}
        /* test page ko fetch karke site ke normal test system (name/phone prefill + result save) se chalao */
        const key='CMS_'+i.id;
        window.__rvsCurKey=key;window.__rvsCurTitle=i.title;window.__rvsCfg={key:key,review:null};
        fetch(i.url).then(r=>{if(!r.ok)throw 0;return r.text()}).then(h=>{
          const base='<base href="'+new URL(i.url,location.href).href+'">';
          h=h.indexOf('<head>')>-1?h.replace('<head>','<head>'+base):base+h;
          fr.removeAttribute('src');fr.srcdoc=window.rvsFrameFx?window.rvsFrameFx(h):h;
        }).catch(()=>{window.__rvsCfg=null;fr.removeAttribute('srcdoc');fr.src=i.url});   /* fetch fail: purana tareeka */
        show('test');
      }else if(i.kind==='video'&&/(youtu\.be|youtube(-nocookie)?\.com)\//i.test(i.url||'')){
        /* Speed: video ki jaankari pehle hi de do, taaki player Firestore ka wait na kare */
        try{const u=window.rvsFirebase&&window.rvsFirebase.auth&&window.rvsFirebase.auth.currentUser;if(u)sessionStorage.setItem('RVS_VID::'+u.uid+'::'+i.id,JSON.stringify({title:i.title||'',url:i.url}))}catch(e){}
        /* FIX: video se back aane par isi folder me wapas laane ke liye raasta (home -> folder -> subfolder) yaad rakho */
        try{const chain=[];let x=f,t=f;while(x){chain.unshift(secId(x));t=x;x=x.parentId?map[x.parentId]:null}chain.unshift(root(t));sessionStorage.setItem('RVS_RET',JSON.stringify({t:Date.now(),c:chain}))}catch(e){}
        location.href='watch.html?i='+encodeURIComponent(i.id);}   /* YouTube video: apne custom player me */
      else window.open(i.url,'_blank','noopener');
    }));
  });
  premiumize();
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
  premiumize();
  try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c){render(c);tryRestore()}}catch(e){}      // offline/fast: purana cache
  let w=0;while(!window.rvsFirebase&&w++<100)await new Promise(r=>setTimeout(r,100));
  if(!window.rvsFirebase){dropRet();return}
  try{
    const db=window.rvsFirebase.db;
    /* COST FIX: admin har badlav par poora CMS ek hi document (cms_bundle/site) me bhi rakhta hai => student ke liye 1 read.
       Bundle na mile (ya padha na jaye) to purana tareeka (teeno collection) chalta hai. */
    let data=null;
    try{const b=await getDoc(doc(db,'cms_bundle','site'));if(b.exists()&&b.data().j){const p=JSON.parse(b.data().j);if(p&&Array.isArray(p.F)&&Array.isArray(p.I))data=p}}catch(e){}
    if(!data){
      const [f,i,s]=await Promise.all([getDocs(collection(db,'cms_folders')),getDocs(collection(db,'cms_items')),getDoc(doc(db,'cms_settings','site'))]);
      data={F:f.docs.map(d=>({id:d.id,...d.data()})),I:i.docs.map(d=>({id:d.id,...d.data()})),S:s.exists()?s.data():null};
    }
    render(data);tryRestore();dropRet();
    try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}
  }catch(e){console.warn('[RVS CMS] load failed:',e&&e.code||e)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
