
import { getApp, getApps } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

(() => {
  const ADMIN_EMAIL = "sagarbose99@gmail.com";
  const app = getApps().length ? getApp() : null;
  const auth = app ? getAuth(app) : null;
  const db = app ? getFirestore(app) : null;
  const $ = (id) => document.getElementById(id);
  const root = $("rvs-upgrade");
  if (!root || !db || !auth) { console.warn("[RVS] Feature extension: Firebase not initialized."); return; }

  const tabs = [
    ["overview","Overview"],["affairs","Current Affairs"],["jobs","Job Alerts"],
    ["cg","CG Special"],["exams","Exam Countdown"],["planner","Study Planner"],
    ["typing","Typing Practice"],["audio","Audio Learning"],["mistakes","Mistake Notebook"],
    ["admin","Admin Panel"]
  ];
  const state = { tab:"overview", admin:false, timer:null, typing:null, affairs:[], jobs:[], cg:[], exams:[] };
  const esc = (s="") => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const local = (k,v) => { try { if(v===undefined) return JSON.parse(localStorage.getItem("RVSX_"+k)||"null"); localStorage.setItem("RVSX_"+k,JSON.stringify(v)); } catch(e){} };
  const toast = m => window.rvsToast ? window.rvsToast(m) : alert(m);
  const field = (id,label,placeholder="",type="text") => `<label>${label}<input id="${id}" type="${type}" placeholder="${placeholder}"></label>`;
  const area = (id,label,placeholder="") => `<label>${label}<textarea id="${id}" placeholder="${placeholder}"></textarea></label>`;
  const collectionNames = {affairs:"affairs",jobs:"jobs",cg:"cgSpecial",exams:"exams",materials:"materials",notifications:"notifications",typingPassages:"typingPassages"};
  const col = name => collection(db,name);
  async function getItems(name) {
    try { const snap=await getDocs(query(col(name),orderBy("createdAt","desc"),limit(100))); return snap.docs.map(d=>({id:d.id,...d.data()})); }
    catch(e) { try { const snap=await getDocs(col(name)); return snap.docs.map(d=>({id:d.id,...d.data()})); } catch(err){ console.warn("RVS read",name,err); return []; } }
  }
  function setTab(t){state.tab=t;render();}
  function itemList(items,kind) {
    if(!items.length) return `<p class="rv-muted">अभी कोई सामग्री प्रकाशित नहीं है। Admin Panel से जोड़ सकते हैं।</p>`;
    return items.map(x=>`<article class="rv-item"><div class="rv-row"><b>${esc(x.title||x.name||"Untitled")}</b>${x.category?`<span class="rv-tag">${esc(x.category)}</span>`:""}</div><p>${esc(x.description||x.content||"")}</p>${x.date?`<small class="rv-muted">${esc(x.date)}</small>`:""}${x.url?`<p><a href="${esc(x.url)}" target="_blank" rel="noopener">Open / Download ↗</a></p>`:""}${x.pdfUrl?`<p><a href="${esc(x.pdfUrl)}" target="_blank" rel="noopener">PDF ↗</a></p>`:""}</article>`).join("");
  }
  async function refreshData(){
    [state.affairs,state.jobs,state.cg,state.exams]=await Promise.all([
      getItems("affairs"),getItems("jobs"),getItems("cgSpecial"),getItems("exams")
    ]);
  }
  function shell(){
    return `<div class="rv-head"><div><span class="rv-tag">RVS VIDYAPEETH • LEARNING HUB</span><h2>Study & Resources Centre</h2><div class="rv-muted">आपकी पढ़ाई की सभी नई सुविधाएँ एक जगह</div></div><button class="secondary" onclick="show('home')">← Home</button></div>
      <div class="rv-tabs">${tabs.map(([k,n])=>`<button class="${state.tab===k?'gold':'secondary'}" data-tab="${k}">${n}</button>`).join("")}</div><div id="rv-content"></div>`;
  }
  function render(){
    root.innerHTML=shell();
    root.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
    const c=$("rv-content");
    const pages={
      overview:()=>`<div class="rv-grid">
        ${[["affairs","📰","Current Affairs","National + Chhattisgarh"],["jobs","📢","Job Alerts","Vacancy, Admit Card, Result"],["cg","छत्तीसगढ़","CG Special","District GK, PYQ, Notes"],["exams","⏳","Exam Countdown","Upcoming exam dates"],["planner","📅","Study Planner","Daily targets & reminders"],["typing","⌨️","Typing Practice","Hindi + English speed test"],["audio","🔊","Audio Learning","Text to speech"],["mistakes","📒","Mistake Notebook","Save and revise errors"]].map(([k,i,t,d])=>`<button class="rv-card secondary" data-go="${k}" style="text-align:left"><div style="font-size:26px">${i}</div><b>${t}</b><div class="rv-muted">${d}</div></button>`).join("")}
        </div><div class="rv-wrap"><h3>आपका Study Planner</h3><div id="rv-mini-plan"></div></div>`,
      affairs:()=>`<div class="rv-wrap"><h3>Daily Current Affairs</h3><p class="rv-muted">National और Chhattisgarh की प्रकाशित अपडेट व PDF</p>${itemList(state.affairs,"affairs")}</div>`,
      jobs:()=>`<div class="rv-wrap"><h3>Government Job Alerts</h3><p class="rv-muted">Vacancy, Admit Card, Result और Official Notification</p>${itemList(state.jobs,"jobs")}</div>`,
      cg:()=>`<div class="rv-wrap"><h3>CG Special Preparation Zone</h3><p class="rv-muted">छत्तीसगढ़ सामान्य ज्ञान, जिला-वार जानकारी, PYQ, नोट्स और अभ्यास</p>${itemList(state.cg,"cg")}</div>`,
      exams:()=>`<div class="rv-wrap"><h3>Exam Countdown</h3>${state.exams.map(x=>{let days=Math.ceil((new Date(x.date+"T00:00:00")-new Date())/86400000);return `<div class="rv-item"><b>${esc(x.title)}</b><div class="rv-stat">${days>=0?days+" दिन बाकी":"परीक्षा की तारीख बीत चुकी है"}</div><small>${esc(x.date||"")}</small></div>`}).join("")||'<p class="rv-muted">अभी परीक्षा तिथियाँ उपलब्ध नहीं हैं।</p>'}</div>`,
      planner:()=>plannerPage(),
      typing:()=>typingPage(),
      audio:()=>audioPage(),
      mistakes:()=>mistakesPage(),
      admin:()=>adminPage()
    };
    c.innerHTML=(pages[state.tab]||pages.overview)();
    c.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.go)));
    if(state.tab==="planner") bindPlanner();
    if(state.tab==="typing") bindTyping();
    if(state.tab==="audio") bindAudio();
    if(state.tab==="mistakes") bindMistakes();
    if(state.tab==="admin") bindAdmin();
    if(state.tab==="overview") renderMiniPlan();
  }
  function plannerPage(){
    const p=local("plan")||[];
    return `<div class="rv-wrap"><h3>Daily Study Planner</h3><div class="rv-row">${field("pl-date","Date","","date")}${field("pl-time","Reminder time","","time")}</div>${field("pl-task","Study target","जैसे: Percentage के 30 प्रश्न") }<div class="rv-row"><button id="pl-add">Add Target</button><button class="secondary" id="pl-notify">Enable Notifications</button></div><div id="pl-list">${p.map((x,i)=>`<div class="rv-item"><label><input type="checkbox" data-done="${i}" ${x.done?"checked":""}> ${esc(x.task)} <small>${esc(x.date||"")} ${esc(x.time||"")}</small></label></div>`).join("")}</div><p class="rv-muted">Reminder तभी बजेगा जब वेबसाइट खुली हो। Browser notification permission आवश्यक है। कुछ मोबाइल ब्राउज़र में vibration समर्थित नहीं हो सकता।</p></div>`;
  }
  function bindPlanner(){
    $("pl-add").onclick=()=>{let p=local("plan")||[];let task=$("pl-task").value.trim();if(!task)return toast("पहले Study Target लिखें।");p.push({task,date:$("pl-date").value,time:$("pl-time").value,done:false});local("plan",p);render();};
    $("pl-notify").onclick=async()=>{if(!("Notification" in window))return toast("इस ब्राउज़र में Notification उपलब्ध नहीं है।");let r=await Notification.requestPermission();toast(r==="granted"?"Notification enabled":"Notification permission नहीं मिली।");};
    root.querySelectorAll("[data-done]").forEach(x=>x.onchange=()=>{let p=local("plan")||[];p[+x.dataset.done].done=x.checked;local("plan",p);});
  }
  function renderMiniPlan(){let p=local("plan")||[];let el=$("rv-mini-plan");if(el)el.innerHTML=p.filter(x=>!x.done).slice(0,4).map(x=>`<div class="rv-item">${esc(x.task)} <small class="rv-muted">${esc(x.date||"")}</small></div>`).join("")||'<p class="rv-muted">अभी कोई pending target नहीं है।</p>';}
  function startReminderLoop(){
    if(state.timer)return;
    state.timer=setInterval(()=>{
      const now=new Date(), date=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0"), time=now.toTimeString().slice(0,5);
      (local("plan")||[]).forEach((x,i)=>{let key=date+"_"+time+"_"+i;if(!x.done&&x.date===date&&x.time===time&&!sessionStorage.getItem("RVSX_ALARM_"+key)){
        sessionStorage.setItem("RVSX_ALARM_"+key,"1");try{if(Notification.permission==="granted")new Notification("RVS Vidyapeeth Study Reminder",{body:x.task});if(navigator.vibrate)navigator.vibrate([250,100,250]);}catch(e){} toast("Study Reminder: "+x.task);
      }});
    },15000);
  }
  function typingPage(){return `<div class="rv-wrap"><h3>Typing Practice</h3><div class="rv-row"><select id="ty-lang"><option value="en">English</option><option value="hi">Hindi</option></select><select id="ty-time"><option value="1">1 Minute</option><option value="3">3 Minutes</option><option value="5">5 Minutes</option></select></div><div class="rv-passage" id="ty-passage"></div><textarea id="ty-input" placeholder="यहाँ टाइप करना शुरू करें..." disabled></textarea><div class="rv-row"><div><div class="rv-stat" id="ty-clock">01:00</div><small>Time left</small></div><div><div class="rv-stat" id="ty-wpm">0</div><small>WPM</small></div><div><div class="rv-stat" id="ty-acc">100%</div><small>Accuracy</small></div></div><button id="ty-start">Start Practice</button><div id="ty-report"></div></div>`;}
  const passages={en:"Education is the most powerful tool for building a better future. Regular practice, patience and discipline help students achieve their goals.",hi:"शिक्षा जीवन में सफलता प्राप्त करने का एक महत्वपूर्ण साधन है। नियमित अभ्यास, धैर्य और अनुशासन से विद्यार्थी अपने लक्ष्य को प्राप्त कर सकते हैं।"};
  function bindTyping(){
    const $p=$("ty-passage"),$in=$("ty-input");$p.textContent=passages.en;
    $("ty-lang").onchange=()=>{$p.textContent=passages[$("ty-lang").value];};
    $("ty-start").onclick=()=>{let duration=+$("ty-time").value*60,start=Date.now(),finished=false;$in.value="";$in.disabled=false;$in.focus();$("ty-report").textContent="";$("ty-start").disabled=true;
      const update=()=>{let elapsed=Math.max(1,(Date.now()-start)/60000),typed=$in.value,correct=0;for(let i=0;i<typed.length;i++)if(typed[i]===$p.textContent[i])correct++;let acc=typed.length?Math.round(correct/typed.length*100):100,wpm=Math.round((typed.trim().split(/\s+/).filter(Boolean).length)/elapsed);$("ty-wpm").textContent=wpm;$("ty-acc").textContent=acc+"%";return {wpm,acc};};
      let tick=()=>{let left=Math.max(0,duration-Math.floor((Date.now()-start)/1000));$("ty-clock").textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");if(!left)finish();};
      let interval=setInterval(tick,250);$in.oninput=update;
      function finish(){if(finished)return;finished=true;clearInterval(interval);let r=update();$in.disabled=true;$("ty-start").disabled=false;let report={date:new Date().toISOString(),language:$("ty-lang").value,wpm:r.wpm,accuracy:r.acc};let hist=local("typingHistory")||[];hist.unshift(report);local("typingHistory",hist.slice(0,30));$("ty-report").innerHTML=`<div class="rv-wrap"><h3>Performance Report</h3><p>Speed: <b>${r.wpm} WPM</b> • Accuracy: <b>${r.acc}%</b></p><p class="rv-muted">Practice result आपके इस device पर सेव हुआ।</p></div>`;}
    };
  }
  function audioPage(){return `<div class="rv-wrap"><h3>Audio Learning • Text to Speech</h3><textarea id="au-text" placeholder="यहाँ नोट्स या टेक्स्ट डालें..."></textarea><div class="rv-row"><select id="au-voice"></select><select id="au-speed"><option value=".75">0.75x</option><option value="1" selected>1x</option><option value="1.25">1.25x</option><option value="1.5">1.5x</option><option value="2">2x</option></select></div><div class="rv-row"><button id="au-play">▶ Play</button><button class="secondary" id="au-pause">Pause</button><button class="secondary" id="au-stop">Stop</button></div><p class="rv-muted">यह सुविधा आपके डिवाइस के उपलब्ध Text-to-Speech voices का उपयोग करती है।</p></div>`;}
  function bindAudio(){let v=window.speechSynthesis,sel=$("au-voice");function fill(){sel.innerHTML=v.getVoices().map((x,i)=>`<option value="${i}">${esc(x.name)} (${esc(x.lang)})</option>`).join("");}fill();v.onvoiceschanged=fill;$("au-play").onclick=()=>{let t=$("au-text").value.trim();if(!t)return toast("पहले टेक्स्ट लिखें।");v.cancel();let u=new SpeechSynthesisUtterance(t),voice=v.getVoices()[+sel.value];if(voice)u.voice=voice;u.rate=+$("au-speed").value;v.speak(u);};$("au-pause").onclick=()=>v.paused?v.resume():v.pause();$("au-stop").onclick=()=>v.cancel();}
  function mistakesPage(){let m=local("mistakes")||[];return `<div class="rv-wrap"><h3>Automatic Mistake Notebook</h3><p class="rv-muted">गलत प्रश्न यहाँ सेव करके दोबारा अभ्यास करें। Mock-test से automatic capture जोड़ने के लिए test engine के answer-review data से integration अगला चरण है; अभी मौजूदा टेस्ट को छेड़े बिना manual save उपलब्ध है।</p>${field("mi-topic","Subject / Topic","Maths - Percentage")}${area("mi-q","Question","गलत हुआ प्रश्न लिखें")}${field("mi-answer","Correct Answer","सही उत्तर") }<button id="mi-save">Save Mistake</button><div id="mi-list">${m.map((x,i)=>`<div class="rv-item"><b>${esc(x.topic)}</b><p>${esc(x.q)}</p><small>सही उत्तर: ${esc(x.answer)}</small> <button class="secondary" data-midel="${i}">Delete</button></div>`).join("")||'<p class="rv-muted">अभी कोई प्रश्न सेव नहीं है।</p>'}</div></div>`;}
  function bindMistakes(){$("mi-save").onclick=()=>{let q=$("mi-q").value.trim();if(!q)return toast("Question लिखें।");let m=local("mistakes")||[];m.unshift({topic:$("mi-topic").value,q,answer:$("mi-answer").value,date:new Date().toISOString()});local("mistakes",m);render();};root.querySelectorAll("[data-midel]").forEach(b=>b.onclick=()=>{let m=local("mistakes")||[];m.splice(+b.dataset.midel,1);local("mistakes",m);render();});}
  function adminPage(){
    if(!state.admin)return `<div class="rv-wrap"><h3>Admin Login</h3><p class="rv-muted">केवल अधिकृत Firebase Admin account से प्रवेश करें।</p>${field("ad-email","Admin Email","admin@example.com","email")}${field("ad-pass","Password","Firebase account password","password")}<button id="ad-login">Secure Admin Login</button><p id="ad-msg" class="rv-muted"></p></div>`;
    return `<div class="rv-wrap"><div class="rv-head"><h3>Admin Dashboard</h3><button class="secondary" id="ad-out">Logout</button></div><div class="rv-grid">${Object.entries({affairs:"Current Affairs",jobs:"Job Alerts",cgSpecial:"CG Special",exams:"Exam Countdown",materials:"Study Materials",notifications:"Notifications",typingPassages:"Typing Passages"}).map(([k,v])=>`<button class="secondary" data-admin-col="${k}">${v}</button>`).join("")}</div><div id="ad-editor" class="rv-wrap"><p class="rv-muted">जिस सेक्शन में सामग्री जोड़नी है, उसे चुनें।</p></div></div>`;
  }
  let adminCollection="affairs";
  function bindAdmin(){
    if(!state.admin){$("ad-login").onclick=async()=>{let email=$("ad-email").value.trim(),pass=$("ad-pass").value;if(email.toLowerCase()!==ADMIN_EMAIL){$("ad-msg").textContent="यह Admin email अधिकृत नहीं है।";return;}try{await signInWithEmailAndPassword(auth,email,pass);state.admin=true;render();}catch(e){$("ad-msg").textContent="Login असफल: "+e.message;}};return;}
    $("ad-out").onclick=async()=>{await signOut(auth);state.admin=false;render();};
    root.querySelectorAll("[data-admin-col]").forEach(b=>b.onclick=()=>{adminCollection=b.dataset.adminCol;editor();});
  }
  async function editor(){
    let el=$("ad-editor");el.innerHTML=`<h3>${esc(adminCollection)} Manage Content</h3>${field("ed-title","Title","Title")}${field("ed-category","Category","National / CG / Vacancy")}${field("ed-date","Date","YYYY-MM-DD","date")}${field("ed-url","Link / PDF URL","https://...","url")}${area("ed-desc","Description / Content","Details") }<button id="ed-save">Publish</button><div id="ed-list"><p class="rv-muted">Loading...</p></div>`;
    $("ed-save").onclick=async()=>{try{await addDoc(col(adminCollection),{title:$("ed-title").value.trim(),category:$("ed-category").value.trim(),date:$("ed-date").value, url:$("ed-url").value.trim(),description:$("ed-desc").value.trim(),createdAt:serverTimestamp(),createdBy:auth.currentUser.uid});toast("Content published.");editor();}catch(e){toast("Publish failed: "+e.message);}};
    const rows=await getItems(adminCollection);$("ed-list").innerHTML=rows.map(x=>`<div class="rv-item"><b>${esc(x.title||"Untitled")}</b><p>${esc(x.description||"")}</p><button class="secondary" data-del="${x.id}">Delete</button></div>`).join("")||'<p class="rv-muted">No content yet.</p>';
    el.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this item?"))return;try{await deleteDoc(doc(db,adminCollection,b.dataset.del));editor();}catch(e){toast("Delete failed: "+e.message);}});
  }
  onAuthStateChanged(auth,user=>{state.admin=!!user&&user.email?.toLowerCase()===ADMIN_EMAIL;if(state.tab==="admin")render();});
  const originalShow=window.show;
  window.rvsOpenUpgrade=async()=>{await refreshData();setTab("overview");if(typeof originalShow==="function")originalShow("rvs-upgrade");else root.hidden=false;};
  // Attach one new entry point to the existing dashboard; do not replace existing tiles.
  const grid=document.querySelector("#home .hp-grid");
  if(grid&&!document.getElementById("rvs-upgrade-tile")){let b=document.createElement("button");b.id="rvs-upgrade-tile";b.className="tile";b.innerHTML='<span class="ico">✨</span><strong>Study Hub</strong><p>Planner, CG Special, Jobs & More</p>';b.onclick=()=>window.rvsOpenUpgrade();grid.appendChild(b);}
  startReminderLoop();
  if(typeof originalShow==="function"){
    window.show=function(id){if(id==="rvs-upgrade"){window.rvsOpenUpgrade();return;}return originalShow.apply(this,arguments);};
  }
})();
