import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, sendEmailVerification, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, deleteUser } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js";
import { getFirestore, doc, onSnapshot, runTransaction, deleteDoc, enableIndexedDbPersistence, terminate, clearIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

// These placeholders are replaced at build time by build.js, using
// environment variables you set in Vercel. Never put real values in this file.
const firebaseConfig = {
  apiKey: "__FIREBASE_API_KEY__",
  authDomain: "__FIREBASE_AUTH_DOMAIN__",
  projectId: "__FIREBASE_PROJECT_ID__",
  storageBucket: "__FIREBASE_STORAGE_BUCKET__",
  messagingSenderId: "__FIREBASE_MESSAGING_SENDER_ID__",
  appId: "__FIREBASE_APP_ID__",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const dbFs = getFirestore(app);

// Stay logged in until the user taps Sign out, even after closing the browser or app.
setPersistence(auth, browserLocalPersistence).catch(() => {});

// The app keeps its own offline copy and list of unsent changes, so Firestore's cache is no longer needed.
// Versions before 4.0 may still have unsent changes queued in it: open it once more so they get sent, then delete it.
try {
  const upgrading = localStorage.getItem("pennylog-db-v1") && !localStorage.getItem("pennylog-sync-v1");
  if (upgrading) await enableIndexedDbPersistence(dbFs); else await clearIndexedDbPersistence(dbFs);
} catch (e) { /* another tab is using it, or unsupported: fine */ }

// Google sign-in: a popup normally; falls back to a full-page redirect where popups are blocked.
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
async function signInWithGoogle() {
  try { return await signInWithPopup(auth, googleProvider); }
  catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return signInWithRedirect(auth, googleProvider);
    throw e;
  }
}
// Finishes a redirect sign-in; onAuthStateChanged does the rest
getRedirectResult(auth).catch((e) => { if (window.authMessage) window.authMessage(window.friendlyAuthError(e && e.code)); });

// Used by "Reset this device": stop Firestore, then delete its offline copy.
async function wipeFirestoreCache() {
  try { await terminate(dbFs); await clearIndexedDbPersistence(dbFs); } catch (e) { /* best effort */ }
}

window.__fb = { auth, dbFs, doc, onSnapshot, runTransaction, deleteDoc, deleteUser, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, sendEmailVerification, signInWithGoogle, wipeFirestoreCache };

onAuthStateChanged(auth, (user) => {
  if (window.onAuthChange) window.onAuthChange(user);
});
