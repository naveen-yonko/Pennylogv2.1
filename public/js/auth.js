// Login screen, sign out, delete account.

/* ==================== auth screen ==================== */
function viewAuth() {
  const isLogin = AUTH.mode === "login";
  const pwType = UI.pwVisible ? "text" : "password";
  const pwIcon = UI.pwVisible ? "eyeOff" : "eye";
  return `<div class="auth-wrap"><div class="auth-shell">
    <div class="auth-brand-panel">
      <div class="rule"></div>
      <div>
        <img src="icons/icon-192.png" class="auth-brand-logo" alt="PennyLog"/>
        <p class="auth-brand-title">PennyLog</p>
        <p class="auth-brand-sub">Track what you earn, spend, save and owe — your accounts, SIPs, goals and loans, all in one ledger.</p>
      </div>
      <div>
        <div class="auth-brand-feature">${icon('repeat',16)} Recurring bills logged automatically</div>
        <div class="auth-brand-feature">${icon('shield',16)} 80C tax-saving progress built in</div>
        <div class="auth-brand-feature">${icon('download',16)} Take money from savings anytime</div>
      </div>
    </div>
    <div class="auth-card">
      <div class="auth-mobile-logo"><img src="icons/icon-192.png" alt="PennyLog"/><span>PennyLog</span></div>
      <p class="auth-about">Track what you earn, spend, save and owe. Free, on phone and computer.</p>
      <p class="auth-eyebrow">${isLogin?"Welcome back":"Get started"}</p>
      <p class="auth-title">${isLogin?"Log in":"Create your account"}</p>
      <button type="button" class="btn-google" data-click="doGoogleSignIn()"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg> Continue with Google</button>
      <div class="auth-divider"><div class="line"></div><span>or use email</span><div class="line"></div></div>
      <form data-submit="submitAuth()" novalidate>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div><label class="fl" for="authEmail">Email</label><input id="authEmail" type="email" value="${esc(AUTH.email || "")}" placeholder="you@example.com" autocomplete="email"/></div>
        <div><label class="fl" for="authPassword">Password</label>
          <div class="auth-field-wrap">
            <input id="authPassword" type="${pwType}" placeholder="${isLogin ? "Your password" : "At least 8 characters"}" autocomplete="${isLogin?'current-password':'new-password'}" style="padding-right:40px"/>
            <button type="button" class="auth-toggle-pw" data-click="togglePwVisible()" aria-label="Toggle password visibility">${icon(pwIcon,17)}</button>
          </div>
        </div>
        <p id="authMsg" role="status" style="font-size:13px;color:var(--danger);margin:0;${AUTH.error ? "" : "display:none"}">${esc(AUTH.error)}</p>
      </div>
      <button type="submit" class="btn-primary" style="margin-top:18px">${isLogin?"Log in":"Sign up"}</button>
      </form>
      <div class="auth-divider"><div class="line"></div></div>
      <div style="display:flex;justify-content:space-between;margin-top:6px">
        <button data-click="toggleAuthMode()" style="background:none;border:none;color:var(--ink-soft);font-size:13.5px;cursor:pointer;padding:0;font-family:inherit">${isLogin?"Need an account? Sign up":"Have an account? Log in"}</button>
        ${isLogin ? `<button data-click="doForgotPassword()" style="background:none;border:none;color:var(--ink-soft);font-size:13.5px;cursor:pointer;padding:0;font-family:inherit">Forgot password?</button>` : ""}
      </div>
      <p style="font-size:12px;color:var(--ink-faint);margin:18px 0 0">Your data is kept in Google Firebase under your login and syncs between your devices. It isn't end-to-end encrypted, so the person who runs PennyLog could technically see it.</p>
    </div>
  </div></div>`;
}
function doGoogleSignIn() {
  if (!window.__fb || !window.__fb.signInWithGoogle) { authMessage("Google sign-in isn't ready yet. Try again in a moment."); return; }
  authMessage("");
  window.__fb.signInWithGoogle().catch((e) => authMessage(friendlyAuthError(e && e.code)));
}
// Shows a message without redrawing the form, so the email and password stay typed in
function authMessage(msg, good) {
  AUTH.error = msg;
  const el = document.getElementById("authMsg"); if (!el) return;
  el.textContent = msg; el.style.display = msg ? "block" : "none"; el.style.color = good ? "var(--saving)" : "var(--danger)";
}
function togglePwVisible() {
  UI.pwVisible = !UI.pwVisible;
  const input = document.getElementById("authPassword");
  const btn = document.querySelector(".auth-toggle-pw");
  if (input) input.type = UI.pwVisible ? "text" : "password";
  if (btn) btn.innerHTML = icon(UI.pwVisible ? "eyeOff" : "eye", 17);
}

/* ==================== auth actions ==================== */
function toggleAuthMode() {
  const el = document.getElementById("authEmail"); AUTH.email = el ? el.value.trim() : "";
  AUTH.mode = AUTH.mode === "login" ? "signup" : "login"; AUTH.error = ""; render();
}
function submitAuth() {
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  if (!email || !password) return authMessage("Enter both email and password.");
  if (AUTH.mode === "signup" && password.length < 8) return authMessage("Use a password with at least 8 characters.");
  if (AUTH.busy) return;
  const { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword } = window.__fb;
  const action = AUTH.mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword;
  AUTH.busy = true; authMessage("");
  const signup = AUTH.mode === "signup";
  return action(auth, email, password).then((r) => { if (signup && r && r.user) sendConfirmation(r.user); AUTH.busy = false; AUTH.email = ""; AUTH.error = ""; }, (e) => { AUTH.busy = false; authMessage(friendlyAuthError(e && e.code)); });
}
// A mistyped email would let a stranger reset the password, so new accounts get a link to confirm it
function sendConfirmation(user) {
  const send = window.__fb && window.__fb.sendEmailVerification; if (!send) return Promise.resolve();
  return send(user).then(() => showToast("We sent a link to " + user.email + ". Open it to confirm your email."), (e) => showToast(friendlyAuthError(e && e.code)));
}
function resendConfirmation() { if (AUTH.user) sendConfirmation(AUTH.user); }
function friendlyAuthError(code) {
  const map = {
    "auth/invalid-email": "That email doesn't look right.",
    "auth/user-not-found": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/email-already-in-use": "An account already exists — try logging in.",
    "auth/weak-password": "Use a password with at least 8 characters.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/cancelled-popup-request": "Google sign-in was cancelled.",
    "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
    "auth/unauthorized-domain": "This site isn't allowed for sign-in yet. Add it under Authentication > Settings > Authorized domains in Firebase.",
    "auth/operation-not-allowed": "That sign-in method isn't turned on in Firebase yet.",
    "auth/account-exists-with-different-credential": "That email already has an account with a password. Log in with your password.",
    "auth/network-request-failed": "No internet connection.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes, or reset your password.",
    "auth/user-disabled": "This account has been turned off.",
  };
  return map[code] || "Something went wrong. Try again.";
}
function doForgotPassword() {
  const email = document.getElementById("authEmail").value.trim();
  if (!email) return authMessage("Enter your email above first.");
  const sent = () => authMessage("If that email has an account, a reset link is on its way. Check your inbox and spam.", true);
  return window.__fb.sendPasswordResetEmail(window.__fb.auth, email).then(sent, (e) => e && e.code === "auth/user-not-found" ? sent() : authMessage(friendlyAuthError(e && e.code)));
}
// Leaves nothing behind on a shared device, including Firestore's own offline copy
async function doSignOut() {
  if (SYNC.dirty) {
    await Promise.race([flushSync(), new Promise(r => setTimeout(r, 3000))]);
    if (SYNC.dirty && !confirm("Some changes haven't synced yet and will be lost. Sign out anyway?")) return;
  }
  await endSession();
}
async function endSession() {
  if (unsubscribeSnap) { unsubscribeSnap(); unsubscribeSnap = null; }
  DB = normalizeDB(emptyDB()); resetSync(); closeEverything(); forgetLocalData(); clearPinData();
  try { await window.__fb.signOut(window.__fb.auth); } catch (e) { alert("Couldn't sign out. Try again."); return; }
  if (window.__fb.wipeFirestoreCache) { try { await window.__fb.wipeFirestoreCache(); } catch (e) { /* best effort */ } location.reload(); } // Firestore can't be reused after wiping
}
// Removes the cloud data and the login itself. Firebase only allows this shortly after signing in, and the data has to
// go first (the rules need a signed-in owner), so check the sign-in time before deleting anything.
async function deleteMyAccount() {
  const fb = window.__fb, u = AUTH.user;
  if (!fb || !fb.deleteUser || !u) return;
  if (!confirm("Delete your account? Your login and all your data are removed for good, on every device. Download a backup first if you might want it back.")) return;
  const signedInAt = Date.parse((u.metadata && u.metadata.lastSignInTime) || "") || 0;
  if (Date.now() - signedInAt > 4 * 60000) { alert("For your safety, sign out and sign in again first, then delete your account within a few minutes. Nothing was deleted."); return; }
  const typed = prompt("To confirm, type DELETE");
  if (!typed || typed.trim().toUpperCase() !== "DELETE") { alert("Nothing was deleted."); return; }
  if (unsubscribeSnap) { unsubscribeSnap(); unsubscribeSnap = null; }
  try { await fb.deleteDoc(fb.doc(fb.dbFs, "pennylog", u.uid)); await fb.deleteUser(u); }
  catch (e) { alert("Couldn't finish deleting the account. Check your connection, sign in again and retry."); listenToCloud(); return; }
  await endSession();
}
