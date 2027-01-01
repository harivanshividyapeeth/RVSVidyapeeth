/* ===== RVS Firebase: Login/Logout (Email+Google) + Firestore "results" ===== */
const FB = window.rvsFirebase;
const $ = (id) => document.getElementById(id);
const SK = 'RVS_SESSION', DAYS = 30, PEND = 'RVS_FB_PENDING';

if (!FB) {
  console.error('[RVS] window.rvsFirebase not found - Firebase login/results disabled');
} else {
  const { auth, db, googleProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signInWithPopup, signOut,
          onAuthStateChanged, collection, addDoc, serverTimestamp,
          setPersistence, browserLocalPersistence, browserSessionPersistence, sendEmailVerification } = FB;
  let busy = false;               // true while an interactive login is in progress

  /* ---------- Remember me -> Firebase Auth persistence ----------
     Checked   = browserLocalPersistence  (stays signed in after the browser is closed)
     Unchecked = browserSessionPersistence (signed out when the tab/browser is closed)
     Set BEFORE the click (on load + on toggle) so the Google popup still opens straight from the click. */
  const keepBox = () => $('lgKeep');
  function wantKeep() {
    try { if (localStorage.getItem(SK)) return true; if (sessionStorage.getItem(SK)) return false; } catch (e) {}
    return !!(keepBox() && keepBox().checked);
  }
  function applyPersistence(keep) {
    try {
      if (!setPersistence) return;
      setPersistence(auth, keep ? browserLocalPersistence : browserSessionPersistence).catch((e) => console.warn('[RVS] persistence:', e && e.code));
    } catch (e) {}
  }
  applyPersistence(wantKeep());
  if (keepBox()) keepBox().addEventListener('change', () => applyPersistence(!!keepBox().checked));
  function renewSess(s) {                 // keep-logged-in sessions slide forward while the app is used
    try {
      if (!localStorage.getItem(SK) || !s.exp || s.exp - Date.now() > (DAYS - 1) * 864e5) return;
      localStorage.setItem(SK, JSON.stringify(Object.assign({}, s, { exp: Date.now() + DAYS * 864e5 })));
    } catch (e) {}
  }

  /* ---------- session record (same RVS_SESSION key the app already uses) ---------- */
  function readSess() { try { const r = sessionStorage.getItem(SK) || localStorage.getItem(SK); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function clearSess() { try { sessionStorage.removeItem(SK); localStorage.removeItem(SK); } catch (e) {} }
  function writeSess(user, keep) {
    const email = (user.email || '').toLowerCase();
    const rec = { id: email || user.uid, fb: 1, uid: user.uid, email: email, name: user.displayName || '', exp: Date.now() + DAYS * 864e5 };
    clearSess();
    try { (keep ? localStorage : sessionStorage).setItem(SK, JSON.stringify(rec)); } catch (e) {}
    return rec;
  }

  /* ---------- login ---------- */
  const ERR = {
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/wrong-password': 'Incorrect email or password.',
    'auth/user-not-found': 'Incorrect email or password.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'auth/network-request-failed': 'No internet connection. Please check your network.',
    'auth/popup-blocked': 'Popup was blocked. Allow popups for this site and try again.',
    'auth/unauthorized-domain': 'This website domain is not authorised for Google login.',
    'auth/operation-not-allowed': 'This login method is not enabled in Firebase Console (Authentication > Sign-in method).',
    'auth/email-already-in-use': 'This email already has an account. Please tap Login.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/operation-not-supported-in-this-environment': 'Open the website from its https:// link (or localhost), not as a saved file.',
    'auth/configuration-not-found': 'Firebase Authentication is not set up for this project yet.',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Firebase API key is invalid.'
  };
  if (location.protocol === 'file:') console.warn('[RVS] Page is opened as file:// - Firebase login/signup/Firestore will NOT work reliably. Use https hosting or localhost.');
  function errText(e) {
    const c = e && e.code;
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return '';
    if (c) console.error('[RVS] auth error code:', c);
    return ERR[c] || ('Login failed' + (c ? ' (' + c + ')' : '') + '. Please try again.');
  }
  function setBusy(on) { ['lgBtn', 'lgGoogle', 'lgSwBtn'].forEach((i) => { const b = $(i); if (b) b.disabled = on; }); }

  /* ---------- NEW: save account details to Firestore "users/{uid}" ---------- */
  const FS_URL = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
  async function saveProfile(user, isNew) {
    try {
      const fs = await import(FS_URL);
      const prov = (user.providerData && user.providerData[0] && user.providerData[0].providerId) || 'password';
      const d = { uid: user.uid, name: str(user.displayName || '', 80), email: str((user.email || '').toLowerCase(), 120),
                  provider: prov, lastLoginAt: fs.serverTimestamp() };
      if (isNew) d.createdAt = fs.serverTimestamp();
      else { try { const ct = user.metadata && user.metadata.creationTime; if (ct) d.createdAt = fs.Timestamp.fromDate(new Date(ct)); } catch (e) {} }
      await fs.setDoc(fs.doc(db, 'users', user.uid), d, { merge: true });
      console.info('[RVS] User saved to Firestore users/' + user.uid);
    } catch (e) {
      console.error('[RVS] users save FAILED:', e && e.code, e && e.message);
      banner('Account details not saved: ' + why(e), false);
    }
  }
  function ensureProfile(user) {            // pre-fill name/email once (stored per user by the app's storage shim)
    try {
      if (!localStorage.getItem('RVS_PROFILE'))
        localStorage.setItem('RVS_PROFILE', JSON.stringify({ name: user.displayName || '', phone: '', email: user.email || '', city: '', exam: '', ts: Date.now() }));
    } catch (e) {}
  }
  function afterLogin(user, keep, isNew) {
    const rec = writeSess(user, keep);
    saveProfile(user, isNew);      // session must exist BEFORE unlocking (app reads the user id from it)
    ensureProfile(user);
    if (window.rvsUnlock) window.rvsUnlock(rec.id); else document.body.classList.remove('rvs-locked');
    if (window.hpRefreshResume) { try { window.hpRefreshResume(); } catch (e) {} }
    flushPending();
  }
  /* ---------- EMAIL VERIFICATION GATE ----------
     Email+password account tab tak andar nahi aa sakta jab tak email verify na ho.
     Google (aur future me phone) login me provider khud verify karta hai, unpar yeh rok nahi lagti. */
  function needsVerify(user) {
    if (!user || user.emailVerified) return false;
    return (user.providerData || []).some((p) => p && p.providerId === 'password');
  }
  function say(msg, ok) {
    const e = $('lgErr'); if (!e) return;
    e.textContent = msg; e.style.color = ok ? '#15803d' : '';
  }
  async function blockUnverified(user, justCreated) {
    const email = user.email || '';
    let sent = true, tooMany = false;
    try {
      let sv = sendEmailVerification;
      if (!sv) { const m = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'); sv = m.sendEmailVerification; }
      await sv(user);
    } catch (e) { sent = false; tooMany = !!(e && e.code === 'auth/too-many-requests'); console.warn('[RVS] verification mail:', e && e.code); }
    try { await signOut(auth); } catch (e) {}
    clearSess();
    if (justCreated) setMode(false);                       // signup ke baad Login screen par wapas
    if (sent) say((justCreated ? 'Account created! ' : 'Your email is not verified yet. ') + 'A verification link has been sent to ' + email + '. Open the link to verify (check your Spam folder too), then log in.', true);
    else if (tooMany) say('A verification link has already been sent. Check your Inbox and Spam folder, or try logging in again after some time.', false);
    else say('We could not send the verification email. Please try logging in again after some time.', false);
  }
  async function doLogin(signIn) {
    const err = $('lgErr'); if (err) { err.textContent = ''; err.style.color = ''; }
    const wasSignup = signup;
    busy = true; setBusy(true);
    try {
      const cred = await signIn();
      if (needsVerify(cred.user)) { await blockUnverified(cred.user, wasSignup); return; }          // signIn() runs synchronously inside the click, so the Google popup is not blocked
      const mt = (cred.user && cred.user.metadata) || {};
      const isNew = !!(signup || (mt.creationTime && mt.creationTime === mt.lastSignInTime));
      afterLogin(cred.user, !!($('lgKeep') && $('lgKeep').checked), isNew);
      if ($('lgPw')) $('lgPw').value = '';
    } catch (e) {
      if (err) err.textContent = errText(e);
      console.warn('[RVS] login error:', e && e.code);
    } finally { busy = false; setBusy(false); }
  }
  if ($('lgForgot')) $('lgForgot').addEventListener('click', () => {
    let d = $('fpBox');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'fpBox';
      d.style.cssText = 'border:0;border-radius:18px;padding:20px;width:min(340px,88vw);background:#fff;color:#15233d';
      d.innerHTML = '<h3 style="margin:0 0 6px;color:#15233d">Reset Password</h3><p style="margin:0 0 12px;font-size:13px">Enter your registered email address. A password reset link will be sent to it.</p>'
        + '<input id="fpEmail" type="email" autocomplete="email" autocapitalize="none" placeholder="Email address" aria-label="Email address" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #c9cfdb;border-radius:10px;font-size:16px;background:#fff;color:#15233d">'
        + '<p id="fpMsg" role="status" style="margin:8px 0;font-size:13px;min-height:18px"></p>'
        + '<button type="button" id="fpSend" style="width:100%;padding:12px;border:0;border-radius:10px;background:#244b87;color:#fff;font-weight:700">Send Reset Link</button>'
        + '<p style="margin:12px 0 6px;font-size:13px;text-align:center">Signed up with Google? No password is needed.</p>'
        + '<button type="button" id="fpGoogle" style="width:100%;padding:11px;border:1px solid #244b87;border-radius:10px;background:#fff;color:#244b87;font-weight:700">Continue with Google</button>'
        + '<button type="button" id="fpClose" style="width:100%;padding:10px;margin-top:6px;border:0;background:none;color:#244b87;font-weight:700">Close</button>';
      ($('rvsLogin') || document.body).appendChild(d);
      const note = (t, ok) => { $('fpMsg').textContent = t; $('fpMsg').style.color = ok ? '#15803d' : '#b91c1c'; };
      const send = async () => {
        const email = $('fpEmail').value.trim(), b = $('fpSend');
        if (b.disabled) return;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { note('Please enter a valid email address.'); return; }
        b.disabled = true;
        try {
          await sendPasswordResetEmail(auth, email);
          note('If an account exists for this email, a reset link has been sent. Please check your inbox and spam folder.', true);
          setTimeout(() => { b.disabled = false; }, 30000);
        } catch (e) {
          note(e && e.code === 'auth/too-many-requests' ? 'Too many requests. Please try again later.' : 'The reset link could not be sent. Please try again, or use Continue with Google. (' + ((e && e.code) || 'unknown') + ')');
          console.warn('[RVS] password reset:', e && e.code);
          b.disabled = false;
        }
      };
      $('fpSend').addEventListener('click', send);
      $('fpEmail').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); send(); } });
      $('fpClose').addEventListener('click', () => d.close());
      $('fpGoogle').addEventListener('click', () => { d.close(); $('lgGoogle').click(); });
    }
    $('fpEmail').value = $('lgId').value.trim(); $('fpMsg').textContent = '';
    d.showModal();
  });
  window.rvsFbEmailLogin = (email, pw) => doLogin(() => signInWithEmailAndPassword(auth, email.trim(), pw));
  const gBtn = $('lgGoogle');
  /* FIX: Google login pehle popup se; mobile/PWA/in-app browser me popup block ya unsupported ho to redirect se (pehle seedha error aata tha) */
  const AUTH_URL = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
  async function googleSignIn() {
    try { return await signInWithPopup(auth, googleProvider); }
    catch (e) {
      const c = e && e.code;
      if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') {
        try { sessionStorage.setItem('RVS_G_REDIR', ($('lgKeep') && $('lgKeep').checked) ? 'keep' : 'tab'); } catch (x) {}
        const m = await import(AUTH_URL);
        await m.signInWithRedirect(auth, googleProvider);
        return new Promise(() => {});          // page redirect ho raha hai
      }
      throw e;
    }
  }
  if (gBtn) gBtn.addEventListener('click', () => doLogin(() => googleSignIn()));

  /* ---------- Create Account (email + password) ---------- */
  let signup = false;
  async function mkAccount(email, pw, name) {
    let mk = createUserWithEmailAndPassword, up = updateProfile;
    if (!mk || !up) { const m = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'); mk = m.createUserWithEmailAndPassword; up = m.updateProfile; }
    const cred = await mk(auth, email, pw);
    if (name) { try { await up(cred.user, { displayName: name }); } catch (e) {} }
    return cred;
  }
  function signupSubmit() {
    const err = $('lgErr');
    const name = (($('lgName') || {}).value || '').trim();
    const email = (($('lgId') || {}).value || '').trim();
    const pw = ($('lgPw') || {}).value || '', pw2 = ($('lgPw2') || {}).value || '';
    if (!name) { err.textContent = 'Please enter your full name.'; return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; return; }
    if (pw.length < 6) { err.textContent = 'Password must be at least 6 characters.'; return; }
    if (pw !== pw2) { err.textContent = 'Passwords do not match.'; return; }
    doLogin(() => mkAccount(email, pw, name));
  }
  function setMode(on) {
    signup = !!on;
    const box = $('rvsLogin'); if (box) box.classList.toggle('signup', signup);
    const q = (s) => document.querySelector(s);
    if ($('lgBtn')) $('lgBtn').textContent = signup ? 'Create Account' : 'Login';
    if (q('#rvsLogin .lg-sub')) q('#rvsLogin .lg-sub').textContent = signup ? 'Create your free account to start learning' : 'Sign in to access your mock tests and classes';
    if (q('label[for="lgId"]')) q('label[for="lgId"]').textContent = signup ? 'Email' : 'Email';
    if ($('lgId')) $('lgId').placeholder = signup ? 'Your email address' : 'Email';
    if ($('lgPw')) { $('lgPw').autocomplete = signup ? 'new-password' : 'current-password'; $('lgPw').placeholder = signup ? 'Create a password (min 6 characters)' : 'Enter password'; }
    if ($('lgSwTxt')) $('lgSwTxt').textContent = signup ? 'Already have an account?' : 'New student?';
    if ($('lgSwBtn')) $('lgSwBtn').textContent = signup ? 'Login' : 'Create Account';
    if ($('lgErr')) $('lgErr').textContent = '';
  }
  if ($('lgSwBtn')) $('lgSwBtn').addEventListener('click', () => setMode(!signup));
  /* capture on the card so signup mode runs BEFORE the old login handler */
  const lgBox = $('rvsLogin');
  if (lgBox) {
    lgBox.addEventListener('click', (e) => {
      if (signup && e.target && e.target.closest && e.target.closest('#lgBtn')) { e.stopPropagation(); e.preventDefault(); signupSubmit(); }
    }, true);
    lgBox.addEventListener('keydown', (e) => {
      if (signup && e.key === 'Enter' && e.target && /^(lgName|lgId|lgPw|lgPw2)$/.test(e.target.id)) { e.stopPropagation(); e.preventDefault(); signupSubmit(); }
    }, true);
  }

  /* ---------- Google redirect se wapas aane par login poora karo ---------- */
  let redirFlag = null; try { redirFlag = sessionStorage.getItem('RVS_G_REDIR'); } catch (e) {}
  if (redirFlag) {
    busy = true; setBusy(true);               // session record banne tak onAuthStateChanged user ko sign-out na kare
    (async () => {
      try {
        const m = await import(AUTH_URL);
        const cred = await m.getRedirectResult(auth);
        if (cred && cred.user) {
          if (needsVerify(cred.user)) { await blockUnverified(cred.user, false); }
          else {
            const mt = cred.user.metadata || {};
            afterLogin(cred.user, redirFlag === 'keep', !!(mt.creationTime && mt.creationTime === mt.lastSignInTime));
          }
        }
      } catch (e) { const t = errText(e); if (t && $('lgErr')) $('lgErr').textContent = t; }
      finally { try { sessionStorage.removeItem('RVS_G_REDIR'); } catch (e) {} busy = false; setBusy(false); }
    })();
  }

  /* ---------- keep Firebase and the app's session in sync ----------
     The RVS_SESSION record decides "logged in". The app's existing logout buttons just delete it and reload;
     on that reload Firebase still has the user, finds no record, and signs out - so no logout code had to change. */
  onAuthStateChanged(auth, (user) => {
    const who = document.getElementById('rvsWho');
    if (who) { who.textContent = user ? [user.displayName, user.email].filter(Boolean).join(' • ') : ''; who.hidden = !who.textContent; }
    if (busy) return;
    const s = readSess();
    if (user && needsVerify(user)) {                                       // purane unverified / fake-email session ko bahar karo
      signOut(auth).catch(() => {}); clearSess(); if (s && s.fb) location.reload(); return;
    }
    if (user) {
      if (s && s.fb && s.uid === user.uid) { renewSess(s); flushPending(); return; }   // valid, already unlocked by the app
      signOut(auth).catch(() => {});                                      // no record / other user / legacy-ID session
      if (s && s.fb) { clearSess(); location.reload(); }
    } else if (s && s.fb) {                                               // Firebase session ended (revoked, disabled, cleared)
      /* FIX: storage ek pal ke liye khali dikh sakta hai (doosra page user ko move kar raha ho) - turant logout na karo, 2.5s baad dobara check karo */
      setTimeout(() => { if (busy || auth.currentUser || !readSess()) return; clearSess(); location.reload(); }, 2500);
    }
  });

  /* ---------- results -> Firestore "results" collection ----------
     Firestore rule allows ONLY these keys (hasOnly): name, phone, testTitle, score, total, correct, wrong,
     unattempted, accuracy, createdAt.  name/phone/testTitle = string, score = number. Nothing else is sent. */
  const num = (v) => { const n = parseFloat(v); return isFinite(n) ? Math.round(n * 100) / 100 : 0; };
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const LEGACY = ['name','phone','testTitle','score','total','correct','wrong','unattempted','accuracy'];
  const send = async (d) => {
    try { return await addDoc(collection(db, 'results'), Object.assign({}, d, { createdAt: serverTimestamp() })); }
    catch (e) {
      /* old Firestore rules only allow the legacy keys - retry with those so the result is never lost */
      if (e && e.code === 'permission-denied' && Object.keys(d).some((k) => LEGACY.indexOf(k) < 0)) {
        console.warn('[RVS] results rule rejected the full record - saving short format. Publish the new firestore.rules to store full details.');
        const legacy = {}; LEGACY.forEach((k) => { if (k in d) legacy[k] = d[k]; });
        return addDoc(collection(db, 'results'), Object.assign({}, legacy, { createdAt: serverTimestamp() }));
      }
      throw e;
    }
  };
  const pend = () => { try { return JSON.parse(localStorage.getItem(PEND) || '[]'); } catch (e) { return []; } };
  const setPend = (a) => { try { localStorage.setItem(PEND, JSON.stringify(a.slice(-50))); } catch (e) {} };
  const RETRY = ['unavailable', 'deadline-exceeded', 'aborted', 'internal', 'resource-exhausted', 'cancelled', 'network-request-failed'];
  const retryable = (e) => RETRY.indexOf(String((e && e.code) || '').replace('firestore/', '')) > -1 || (typeof navigator !== 'undefined' && navigator.onLine === false);
  function why(e) {
    const c = String((e && e.code) || '').replace('firestore/', '');
    if (c === 'permission-denied') return 'rejected by Firestore rules (permission denied).';
    if (c === 'invalid-argument') return 'invalid data was sent.';
    if (retryable(e)) return 'no connection - will retry automatically.';
    return (c || (e && e.message) || 'unknown error') + '.';
  }
  /* on-screen status bar (stays ~25s, tap to close) so the exact Firebase result/error is visible on a phone */
  const DEBUG = (() => { try { return /[?&]fbdebug=1/.test(location.search) || localStorage.getItem('RVS_FBDEBUG') === '1'; } catch (e) { return false; } })();
  function banner(msg, ok) {
    if (!DEBUG) return;          // students never see Firestore save messages
    try {
      let b = document.getElementById('rvsFbBanner');
      if (!b) { b = document.createElement('div'); b.id = 'rvsFbBanner';
        b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;padding:12px 14px;border-radius:12px;font:700 13px/1.4 Arial,sans-serif;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);word-break:break-word';
        b.onclick = () => { b.style.display = 'none'; }; document.body.appendChild(b); }
      b.style.background = ok ? '#0a7a3d' : '#b42318'; b.textContent = msg; b.style.display = 'block';
      clearTimeout(b._t); b._t = setTimeout(() => { b.style.display = 'none'; }, 25000);
    } catch (x) {}
  }
  window.rvsBanner = banner;
  function reportError(e) {                 // never silent: console + on-screen toast
    console.error('[RVS] Firestore save FAILED:', e && e.code, e && e.message, e);
    banner('Firestore save FAILED -> ' + (e && e.code ? e.code : 'error') + ' | ' + ((e && e.message) || '') + '  (tap to close)', false);
    window.rvsLastSaveError = { code: e && e.code, message: e && e.message, ts: Date.now() };
    /* silent for students (see banner() / ?fbdebug=1) */
  }
  let flushing = false;
  async function flushPending() {           // retry results that failed earlier because of no internet
    if (flushing || navigator.onLine === false || (window.rvsOffline && window.rvsOffline.hold())) return;
    flushing = true;
    try {
      const items = pend().filter((x) => x && x.data);          // old-format queue entries are dropped
      if (!items.length) { setPend([]); return; }
      const done = new Set();
      for (const it of items) {
        try { await send(it.data); done.add(it.clientId); console.info('[RVS] Queued result saved:', it.data.testTitle); }
        catch (e) { if (retryable(e)) break; reportError(e); done.add(it.clientId); }   // non-retryable: report once and drop
      }
      setPend(pend().filter((x) => x && x.data && !done.has(x.clientId)));
    } finally { flushing = false; }
  }
  window.addEventListener('online', flushPending);

  async function saveResult(r) {
    const u = auth.currentUser;
    let prof = {}; try { prof = JSON.parse(localStorage.getItem('RVS_PROFILE') || '{}'); } catch (e) {}
    const name = str(r.name || prof.name || (u && u.displayName) || (u && u.email ? u.email.split('@')[0] : '') || window.RVS_USER, 80) || 'Student';
    const phone = str(r.phone || prof.phone, 40).replace(/[^\d+]/g, '').slice(0, 15);
    const email = str(r.email || prof.email || (u && u.email) || '', 120).toLowerCase();
    const data = {
      name: name, phone: phone, email: email,
      uid: u ? u.uid : str((readSess() || {}).uid, 128),
      loginId: str(window.RVS_USER || '', 80),
      testTitle: str(r.testTitle, 120) || 'Untitled test',
      testKey: str(r.testKey, 60),
      source: str(r.source || 'mock', 20),
      attemptNo: num(r.attemptNo),
      score: num(r.score), total: num(r.total), correct: num(r.correct),
      wrong: num(r.wrong), unattempted: num(r.unattempted), attempted: num(r.attempted),
      accuracy: num(r.accuracy), percentage: num(r.percentage),
      language: r.english ? 'English' : 'Hindi',
      autoSubmitted: !!r.auto,
      answers: str(r.answers, 8000),
      marked: str(r.marked, 4000),
      submittedAt: new Date().toISOString()
    };
    const O = window.rvsOffline;
    try { if (navigator.onLine === false || (O && O.hold()) || (O && O.ready() && window.rvsOnline && !(await window.rvsOnline()))) throw { code: 'unavailable', message: 'offline' };   // addDoc offline me atka rehta hai: seedha queue me
      const ref = await send(data); banner('Result saved in Firestore ✔  results/' + (ref && ref.id) + '  (tap to close)', true); console.info('[RVS] Result saved to Firestore:', data); return true; }
    catch (e) {
      reportError(e);
      if (retryable(e)) setPend(pend().concat([{ clientId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), data: data }]));
      return false;
    }
  }
  window.rvsSaveResult = saveResult;        // called by the mock-test handler (step 13)
  flushPending();

  /* ---------- vocabulary quiz: app sets window.lastVocabResult on submit; hook it without touching that code ---------- */
  let _vr = window.lastVocabResult, _sig = '', _at = 0;
  Object.defineProperty(window, 'lastVocabResult', {
    configurable: true, enumerable: true,
    get() { return _vr; },
    set(v) {
      _vr = v;
      try {
        if (!v || typeof v !== 'object') return;
        const sig = JSON.stringify(v), now = Date.now();
        if (sig === _sig && now - _at < 5000) return;     // ignore accidental double submit
        _sig = sig; _at = now;
        saveResult({ testTitle: (v.topic || 'Vocabulary') + ' – ' + (v.label || 'Mock Test'),
          source: 'vocab', testKey: String(v.topic || ''), score: v.correct, total: v.total, correct: v.correct, wrong: v.wrong, unattempted: v.unattempted, attempted: v.attempted, accuracy: v.accuracy, percentage: v.percentage, english: true });
      } catch (e) { console.warn('[RVS] vocab save hook:', e); }
    }
  });
}
