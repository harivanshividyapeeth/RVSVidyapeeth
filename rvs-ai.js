/* RVS Ai widget: apni site mein  <script src="/rvs-ai.js" defer></script>  laga dein */
(() => {
  const API = window.RVS_AI_API || "/api/ask";

  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600&display=swap";
  document.head.appendChild(font);

  const st = document.createElement("style");
  st.textContent = `
#rvs-ai{--ink:#14232B;--teal:#0F4C5C;--chalk:#F7F9F8;--gold:#F2B134;--mist:#E3ECEA;font-family:Hind,system-ui,sans-serif;color:var(--ink)}
#rvs-ai *{box-sizing:border-box}
#rvs-fab{position:fixed;right:16px;bottom:16px;z-index:99998;display:flex;align-items:center;gap:8px;background:var(--teal);color:#fff;border:0;border-radius:28px;padding:12px 18px;font:600 16px Hind,sans-serif;box-shadow:0 6px 20px rgba(15,76,92,.35);cursor:pointer}
#rvs-fab i{width:10px;height:10px;border-radius:50%;background:var(--gold);display:block}
#rvs-panel{position:fixed;right:16px;bottom:16px;z-index:99999;width:min(390px,calc(100vw - 32px));height:min(620px,calc(100dvh - 32px));background:var(--chalk);border-radius:16px;box-shadow:0 12px 40px rgba(20,35,43,.3);display:none;flex-direction:column;overflow:hidden}
#rvs-panel.open{display:flex}
#rvs-ai header{background:var(--teal);color:#fff;padding:12px 14px;display:flex;align-items:center;gap:8px}
#rvs-ai header b{font-size:18px;flex:1}
#rvs-ai header small{display:block;font-weight:400;font-size:12px;opacity:.8}
#rvs-ai header select,#rvs-ai header button{background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:8px;padding:6px 8px;font:500 13px Hind,sans-serif;cursor:pointer}
#rvs-ai header select option{color:#000}
#rvs-ai header button.off{opacity:.5}
#rvs-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.rvs-m{max-width:88%;padding:10px 12px;border-radius:12px;font-size:15px;line-height:1.5;word-wrap:break-word}
.rvs-m.bot{background:var(--mist);align-self:flex-start;border-bottom-left-radius:4px}
.rvs-m.user{background:var(--teal);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
.rvs-m img{max-width:100%;border-radius:8px;display:block;margin-bottom:6px}
#rvs-prev{display:none;padding:6px 12px 0;align-items:center;gap:8px;font-size:13px}
#rvs-prev img{height:44px;border-radius:6px}
#rvs-prev button{border:0;background:none;color:var(--teal);font-weight:600;cursor:pointer}
#rvs-form{display:flex;align-items:flex-end;gap:6px;padding:10px 12px 12px}
#rvs-in{flex:1;resize:none;max-height:90px;border:1.5px solid var(--mist);background:#fff;border-radius:12px;padding:9px 10px;font:15px Hind,sans-serif;color:var(--ink)}
#rvs-in:focus{outline:2px solid var(--gold);border-color:transparent}
#rvs-form button{width:40px;height:40px;flex:none;border:0;border-radius:50%;background:var(--mist);color:var(--teal);cursor:pointer;display:grid;place-items:center}
#rvs-form button.go{background:var(--gold);color:var(--ink)}
#rvs-form button.on{background:#d33;color:#fff;animation:rvsp 1s infinite}
#rvs-form svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#rvs-ai button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
@keyframes rvsp{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){#rvs-form button.on{animation:none}}
`;
  document.head.appendChild(st);

  const ic = {
    cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-3-7z"/></svg>',
  };

  const root = document.createElement("div");
  root.id = "rvs-ai";
  root.innerHTML = `
<button id="rvs-fab" aria-label="RVS Ai kholein"><i></i>RVS Ai</button>
<section id="rvs-panel" aria-label="RVS Ai doubt solver">
  <header>
    <b>RVS Ai<small>Apna doubt puchho</small></b>
    <select id="rvs-lang" aria-label="Bolne ki bhasha"><option value="hi-IN">हिंदी / छत्तीसगढ़ी</option><option value="en-IN">English</option></select>
    <button id="rvs-spk" title="Jawab bolkar sunao" aria-label="Jawab bolkar sunao">Sunao</button>
    <button id="rvs-x" aria-label="Band karein">✕</button>
  </header>
  <div id="rvs-log" aria-live="polite"></div>
  <div id="rvs-prev"><img alt=""><span>Photo judi hai</span><button type="button">Hatao</button></div>
  <div id="rvs-form">
    <input id="rvs-file" type="file" accept="image/*" hidden>
    <button type="button" id="rvs-cam" aria-label="Question ki photo bhejein">${ic.cam}</button>
    <textarea id="rvs-in" rows="1" placeholder="Sawal likhein, bolein ya photo bhejein"></textarea>
    <button type="button" id="rvs-mic" aria-label="Bolkar puchhein">${ic.mic}</button>
    <button type="button" id="rvs-go" class="go" aria-label="Bhejein">${ic.send}</button>
  </div>
</section>`;
  document.body.appendChild(root);

  const $ = (id) => root.querySelector("#" + id);
  const fab = $("rvs-fab"), panel = $("rvs-panel"), log = $("rvs-log"), input = $("rvs-in");
  const lang = $("rvs-lang"), spk = $("rvs-spk"), mic = $("rvs-mic"), prev = $("rvs-prev"), file = $("rvs-file");
  let img = null, hist = [], busy = false, rec = null, speakOn = true;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

  function add(role, text, imgUrl) {
    const d = document.createElement("div");
    d.className = "rvs-m " + role;
    d.innerHTML = (imgUrl ? `<img src="${imgUrl}" alt="Bheji gayi photo">` : "") + fmt(text);
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function open() {
    fab.style.display = "none";
    panel.classList.add("open");
    if (!log.children.length) add("bot", "Namaste! Main RVS Ai hoon. Maths, Reasoning ya kisi bhi subject ka doubt likhkar, bolkar ya photo bhejkar puchh sakte hain. Chhattisgarhi mein bhi baat kar sakte hain.");
    input.focus();
  }
  fab.onclick = open;
  $("rvs-x").onclick = () => { panel.classList.remove("open"); fab.style.display = "flex"; speechSynthesis.cancel(); };

  spk.onclick = () => { speakOn = !speakOn; spk.classList.toggle("off", !speakOn); if (!speakOn) speechSynthesis.cancel(); };

  function speak(t) {
    if (!speakOn || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/[*_#`]/g, "").slice(0, 700));
    u.lang = lang.value;
    speechSynthesis.speak(u);
  }

  // photo: chhoti karke bhejte hain
  $("rvs-cam").onclick = () => file.click();
  file.onchange = () => {
    const f = file.files[0];
    file.value = "";
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, 1280 / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.82);
        img = { url, data: url.split(",")[1] };
        prev.querySelector("img").src = url;
        prev.style.display = "flex";
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  };
  const clearImg = () => { img = null; prev.style.display = "none"; };
  prev.querySelector("button").onclick = clearImg;

  // voice input
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) mic.style.display = "none";
  mic.onclick = () => {
    if (rec) { rec.stop(); return; }
    speechSynthesis && speechSynthesis.cancel();
    rec = new SR();
    rec.lang = lang.value;
    rec.interimResults = true;
    rec.onresult = (e) => { input.value = [...e.results].map((r) => r[0].transcript).join(" "); };
    rec.onerror = () => {};
    rec.onend = () => { mic.classList.remove("on"); rec = null; if (input.value.trim()) send(); };
    rec.start();
    mic.classList.add("on");
  };

  async function send() {
    const text = input.value.trim();
    if ((!text && !img) || busy) return;
    busy = true;
    const payload = { message: text, image: img ? { data: img.data } : null, history: hist.slice(-6), lang: lang.value };
    add("user", text || "(photo)", img && img.url);
    hist.push({ role: "user", text: text || "(photo bheji)" });
    input.value = "";
    clearImg();
    const wait = add("bot", "Soch raha hoon…");
    let reply;
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      reply = (await r.json()).reply || "Jawab nahi mil paya, dobara try karein.";
    } catch (e) {
      reply = "Network ki dikkat hai, internet check karke dobara try karein.";
    }
    wait.innerHTML = fmt(reply);
    log.scrollTop = log.scrollHeight;
    hist.push({ role: "assistant", text: reply });
    busy = false;
    speak(reply);
  }
  $("rvs-go").onclick = send;
  input.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
})();
