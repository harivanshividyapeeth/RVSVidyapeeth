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

/* JSON mock: admin panel me Test ka link .json ho to _template.html se test page yahin ban jata hai.
   JSON file aur _template.html dono website ke main (root) folder me honi chahiye. */
const isJson=u=>/\.json([?#]|$)/i.test(u||'');
async function jsonTest(url){
  const name=String(url).split(/[?#]/)[0].split('/').pop();
  const get=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw new Error(p+' '+r.status);return r};
  let html=await (await get('_template.html')).text();
  let j;
  if(name.startsWith('fb-')){                       /* admin se upload hua mock: Firestore se */
    /* COST FIX: mock ki file student ke browser me 24 ghante save; dobara kholne par Firestore read nahi lagta */
    const CK='RVS_MOCK_'+name,TTL=24*3600*1000;let raw=null;
    try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.j&&Date.now()-c.t<TTL)raw=c.j}catch(e){}
    if(!raw){
      const d=await getDoc(doc(window.rvsFirebase.db,'mockfiles',name.slice(0,-5)));
      if(!d.exists())throw new Error('mock not found');
      raw=d.data().j;
      try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),j:raw}))}catch(e){}   /* storage full ho to bhi chalega */
    }
    j=JSON.parse(raw);
  }else j=await (await get(name)).json();
  const qs=j.questions||[];
  if(!qs.length)throw new Error('no questions');
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const js=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const mins=Math.max(1,Math.round(+j.minutes||20)),title=String(j.title||'Mock Test').slice(0,80),exam=String(j.exam||'Mock Test').slice(0,80);
  const Q=qs.map(q=>{const o=(q.o||[]).slice(0,4).map(String);while(o.length<4)o.push('-');return{h:String(q.h||q.e||''),e:String(q.e||q.h||''),o,a:Math.max(0,Math.min(3,+q.a||0))}});
  const map={TITLE:esc(title),EXAM:esc(exam),TITLE_UP:title.toUpperCase().replace(/[\\"<>\r\n]/g,' '),
    SLUG:title.replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||'Mock',NQ:String(Q.length),MIN:String(mins),MMSS:mins+':00',SECONDS:String(mins*60),
    QUESTIONS:js(Q),TOPICS:js(qs.map(q=>String(q.topic||'General'))),EXPLS:js(qs.map(q=>[String(q.sol||''),String(q.trick||'')]))};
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
    if(/^<svg/.test(ico))d.children[0].innerHTML=ico;else d.children[0].textContent=ico;   /* apna icon = SVG, admin ka emoji = text */d.querySelector('strong').textContent=title;d.querySelector('small').textContent=sub||'';
    d.onclick=fn;return d;
  };

  /* Classwise Mock Test folder (bina subfolder wala) alag panel nahi; uske test class ke Mock Test tab me */
  const merged=f=>f.kind==='cwmock'&&f.section==='free'&&!!map[f.parentId]&&!F.some(x=>x.parentId===f.id);
  const itemCount=f=>I.filter(x=>x.folderId===f.id&&x.published!==false).length+F.filter(x=>x.parentId===f.id).reduce((n,x)=>n+(merged(x)?itemCount(x):1),0);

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
  I.filter(i=>i.published!==false&&map[i.folderId]&&okUrl(i.url||'')).sort(ord).forEach(i=>{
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
        (isJson(i.url)?jsonTest(i.url):fetch(i.url).then(r=>{if(!r.ok)throw 0;return r.text()})).then(h=>{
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
