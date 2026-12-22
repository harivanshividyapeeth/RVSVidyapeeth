  import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
  import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app-check.js";
  import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence, browserSessionPersistence, sendEmailVerification, sendPasswordResetEmail, initializeAuth, indexedDBLocalPersistence, browserPopupRedirectResolver } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
  import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

  /* Agar window.rvsFirebase pehle se bana hua hai to dobara initialize nahi hota */
  if (!window.rvsFirebase) {
    const firebaseConfig = {
      apiKey: "AIzaSyBHLhAhSG3anWGDSwuO9HneZNbCvvP3ddg",
      authDomain: "rvsvidyapeeth.firebaseapp.com",
      projectId: "rvsvidyapeeth",
      storageBucket: "rvsvidyapeeth.firebasestorage.app",
      messagingSenderId: "1047753716503",
      appId: "1:1047753716503:web:db57298127b64d1ba8fd52"
    };
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    /* App Check: sirf asli website ki requests maani jayengi */
    try { initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider("6LdKc0QuAAAAABAiW-ypHXUq09yalaTw30KJ5Y_f"), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn("App Check:", e); }
    /* FIX: har page (index/watch/history) ab EK HI persistence rule se Firebase auth chalu karta hai.
       Pehle har page getAuth() ke default (IndexedDB) se khulta tha aur index setPersistence se localStorage me wapas le jata tha,
       isse user ek storage se doosre me move hota rehta tha; video se turant back karne par user "gayab" dikhta tha => logout. */
    function rvsMakeAuth(a) {
      let keep = true;
      try { if (localStorage.getItem("RVS_SESSION")) keep = true; else if (sessionStorage.getItem("RVS_SESSION")) keep = false; } catch (e) {}
      try { return initializeAuth(a, { persistence: keep ? [browserLocalPersistence, indexedDBLocalPersistence] : [browserSessionPersistence], popupRedirectResolver: browserPopupRedirectResolver /* Google popup/redirect ke liye zaroori */ }); }
      catch (e) { return getAuth(a); }
    }
    window.rvsFirebase = {
      auth: rvsMakeAuth(app), db: getFirestore(app), googleProvider: new GoogleAuthProvider(),
      signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut, onAuthStateChanged,
      setPersistence, browserLocalPersistence, browserSessionPersistence, sendEmailVerification,
      collection, addDoc, serverTimestamp
    };
    console.log("RVS Firebase Ready:", app.name);
  }
