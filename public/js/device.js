// This device only: theme and PIN lock.

/* ==================== appearance (light / dark, this device only) ==================== */
const THEME_KEY = "pennylog-theme";
function themeMode() { try { const m = localStorage.getItem(THEME_KEY); return m === "light" || m === "dark" ? m : "auto"; } catch (e) { return "auto"; } }
function systemPrefersDark() { return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); }
function effectiveTheme() { const m = themeMode(); return m === "auto" ? (systemPrefersDark() ? "dark" : "light") : m; }
function applyTheme() {
  const th = effectiveTheme();
  const el = document.documentElement;
  if (el && el.setAttribute) el.setAttribute("data-theme", th);
  const meta = document.querySelector && document.querySelector('meta[name="theme-color"]');
  if (meta && meta.setAttribute) meta.setAttribute("content", th === "dark" ? "#26241F" : "#1C1B19");
}
function setTheme(mode) { try { localStorage.setItem(THEME_KEY, mode); } catch (e) { /* ignore */ } applyTheme(); render(); }
if (window.matchMedia) { try { window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (themeMode() === "auto") applyTheme(); }); } catch (e) { /* older browsers */ } }
function viewAppearanceCard() {
  const m = themeMode();
  const chip = (k, l) => `<button class="chip ${m === k ? "on" : ""}" aria-pressed="${m === k}" style="flex:1;margin:0" data-click="setTheme('${k}')">${l}</button>`;
  return `<div class="card">${sectionLabel("Appearance")}
    <div class="chips" style="margin-bottom:8px;flex-wrap:nowrap">${chip("auto", "Auto")}${chip("light", "Light")}${chip("dark", "Dark")}</div>
    <p style="font-size:12px;color:var(--ink-faint);margin:0">Auto follows your phone or computer setting. This choice applies to this device only.</p>
  </div>`;
}

/* ==================== PIN lock (this device only) ==================== */
const PIN_KEY = "pennylog-pin", AUTOLOCK_KEY = "pennylog-autolock", LOCKOUT_KEY = "pennylog-pin-lockout";
let LOCK = { mode: null, entry: "", first: "", error: "", fails: 0, until: 0, hiddenAt: 0, busy: false };
function hasPin() { try { return !!localStorage.getItem(PIN_KEY); } catch (e) { return false; } }
function autoLockSetting() { try { return localStorage.getItem(AUTOLOCK_KEY) || "1"; } catch (e) { return "1"; } } // minutes away, "0" = always, or "off"
function loadLockout() { try { const o = JSON.parse(localStorage.getItem(LOCKOUT_KEY)); LOCK.fails = (o && o.fails) || 0; LOCK.until = (o && o.until) || 0; } catch (e) { /* damaged */ } } // shared by all tabs
function saveLockout() { try { if (LOCK.fails) localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ fails: LOCK.fails, until: LOCK.until })); else localStorage.removeItem(LOCKOUT_KEY); } catch (e) { /* ignore */ } }
if (hasPin()) { LOCK.mode = "unlock"; loadLockout(); }
// Deliberately slow, so a copied PIN hash is expensive to guess. PINs saved by older versions (no `iter`) used one SHA-256 round
const PIN_ITER = 600000;
async function hashPin(pin, salt, iter) {
  const enc = new TextEncoder();
  const buf = iter
    ? await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: iter }, await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]), 256)
    : await crypto.subtle.digest("SHA-256", enc.encode(salt + ":" + pin));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}
function newSalt() { try { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a).map(b => b.toString(16).padStart(2, "0")).join(""); } catch (e) { return Math.random().toString(16).slice(2); } }
async function storePin(pin) { const salt = newSalt(); localStorage.setItem(PIN_KEY, JSON.stringify({ salt, iter: PIN_ITER, hash: await hashPin(pin, salt, PIN_ITER) })); }
async function checkPin(pin) { try { const p = JSON.parse(localStorage.getItem(PIN_KEY)); if (!p || p.hash !== await hashPin(pin, p.salt, p.iter)) return false; if (!p.iter) await storePin(pin); return true; } catch (e) { return false; } }
function clearPinData() {
  try { localStorage.removeItem(PIN_KEY); localStorage.removeItem(AUTOLOCK_KEY); localStorage.removeItem(LOCKOUT_KEY); } catch (e) { /* ignore */ }
  LOCK.mode = null; LOCK.entry = ""; LOCK.first = ""; LOCK.error = ""; LOCK.fails = 0; LOCK.until = 0;
}
const PIN_TITLES = { unlock: "Enter your PIN", set1: "Choose a 4-digit PIN", set2: "Confirm your PIN", verifyChange: "Enter your current PIN", verifyRemove: "Enter your PIN to turn the lock off" };
function lockSecondsLeft() { return Math.max(0, Math.ceil((LOCK.until - Date.now()) / 1000)); }
function pinDotsHtml() { return [0, 1, 2, 3].map(i => `<span class="pin-dot ${i < LOCK.entry.length ? "on" : ""}"></span>`).join(""); }
function viewLockScreen() {
  const keys = ["1","2","3","4","5","6","7","8","9"].map(k => `<button class="pin-key" data-click="pinPress('${k}')">${k}</button>`).join("")
    + `<span></span><button class="pin-key" data-click="pinPress('0')">0</button><button class="pin-key" data-click="pinBack()" aria-label="Delete">\u232B</button>`;
  return `<div class="lock-screen"><div class="lock-inner">
    <img src="icons/icon-192.png" class="lock-logo" alt="PennyLog"/>
    <p class="lock-title">${PIN_TITLES[LOCK.mode] || ""}</p>
    <div id="pinDots" class="pin-dots">${pinDotsHtml()}</div>
    <p id="pinError" class="pin-error">${esc(LOCK.error)}</p>
    <div class="pin-pad">${keys}</div>
    ${LOCK.mode === "unlock" ? `<button class="pin-link" data-click="pinForgot()">Forgot PIN? Sign out</button>` : `<button class="pin-link" data-click="pinCancel()">Cancel</button>`}
  </div></div>`;
}
function refreshPinUi() {
  const d = document.getElementById("pinDots"); if (d) d.innerHTML = pinDotsHtml();
  const e = document.getElementById("pinError"); if (e) e.textContent = LOCK.error;
}
async function pinPress(k) {
  if (!LOCK.mode || LOCK.busy || LOCK.entry.length >= 4) return;
  loadLockout();
  if (/^(unlock|verify)/.test(LOCK.mode) && lockSecondsLeft() > 0) { LOCK.error = "Too many attempts. Try again in " + lockSecondsLeft() + "s."; refreshPinUi(); return; }
  LOCK.entry += k; LOCK.error = ""; refreshPinUi();
  if (LOCK.entry.length === 4) { LOCK.busy = true; try { await pinComplete(); } finally { LOCK.busy = false; } }
}
function pinBack() { if (LOCK.busy) return; LOCK.entry = LOCK.entry.slice(0, -1); refreshPinUi(); }
async function pinComplete() {
  const pin = LOCK.entry; LOCK.entry = "";
  if (LOCK.mode === "set1") { LOCK.first = pin; LOCK.mode = "set2"; LOCK.error = ""; return render(); }
  if (LOCK.mode === "set2") {
    if (pin !== LOCK.first) { LOCK.mode = "set1"; LOCK.first = ""; LOCK.error = "Those PINs didn't match. Try again."; return render(); }
    await storePin(pin); LOCK.mode = null; LOCK.first = ""; LOCK.error = ""; LOCK.fails = 0; LOCK.until = 0; saveLockout();
    return render();
  }
  if (!(await checkPin(pin))) {
    loadLockout(); LOCK.fails++; // another tab may have counted wrong tries too
    if (LOCK.fails >= 5) { LOCK.until = Date.now() + 30000 * Math.pow(2, Math.min(LOCK.fails - 5, 4)); LOCK.error = "Too many attempts. Try again in " + lockSecondsLeft() + "s."; }
    else LOCK.error = "Wrong PIN. " + (5 - LOCK.fails) + (5 - LOCK.fails === 1 ? " try" : " tries") + " left.";
    saveLockout();
    return render();
  }
  LOCK.fails = 0; LOCK.until = 0; LOCK.error = ""; saveLockout();
  if (LOCK.mode === "unlock") LOCK.mode = null;
  else if (LOCK.mode === "verifyChange") LOCK.mode = "set1";
  else if (LOCK.mode === "verifyRemove") { localStorage.removeItem(PIN_KEY); LOCK.mode = null; }
  render();
}
function startSetPin() { LOCK.mode = "set1"; LOCK.entry = ""; LOCK.first = ""; LOCK.error = ""; render(); }
function changePin() { LOCK.mode = "verifyChange"; LOCK.entry = ""; LOCK.error = ""; render(); }
function removePin() { LOCK.mode = "verifyRemove"; LOCK.entry = ""; LOCK.error = ""; render(); }
function lockNow() {
  if (!hasPin()) return;
  LOCK.mode = "unlock"; LOCK.entry = ""; LOCK.error = ""; hideToast();
  const area = document.getElementById("printArea"); if (area) area.innerHTML = "";
  render();
}
function pinCancel() { LOCK.mode = null; LOCK.entry = ""; LOCK.first = ""; LOCK.error = ""; render(); }
function pinForgot() {
  if (!confirm("Forgot your PIN? You will be signed out and the PIN removed from this device. Your cloud data stays safe; sign in again to get it back.")) return;
  doSignOut();
}
function setAutoLock(v) { try { localStorage.setItem(AUTOLOCK_KEY, v); } catch (e) { /* ignore */ } }
let LAST_DAY = todayIso();
function onVisibilityChange() {
  const el = document.documentElement, veil = (on) => { if (el && el.classList) el.classList.toggle("veil", on); };
  if (document.visibilityState === "hidden") {
    LOCK.hiddenAt = Date.now();
    if (hasPin() && AUTH.user) { if (autoLockSetting() === "0" && LOCK.mode !== "unlock") lockNow(); else veil(true); } // nothing to read in the app switcher
    return;
  }
  veil(false);
  if (AUTH.user) { if (!unsubscribeSnap && window.__fb) listenToCloud(); flushSync(); if (LAST_DAY !== todayIso()) { LAST_DAY = todayIso(); runAutoLog(); renderSoon(); } } // the app was left open overnight
  if (!hasPin() || LOCK.mode === "unlock" || !AUTH.user) return;
  const s = autoLockSetting();
  if (s === "off" || !LOCK.hiddenAt) return;
  if (Date.now() - LOCK.hiddenAt >= Number(s) * 60000) lockNow();
}
document.addEventListener("visibilitychange", onVisibilityChange);
document.addEventListener("keydown", (e) => {
  if (!LOCK.mode) return;
  if (/^[0-9]$/.test(e.key)) pinPress(e.key); else if (e.key === "Backspace") pinBack();
});
function viewSecurityCard() {
  const on = hasPin(), cur = autoLockSetting();
  const opt = (v, l) => `<option value="${v}" ${cur === v ? "selected" : ""}>${l}</option>`;
  return `<div class="card">${sectionLabel("App lock", "shield")}
    <p class="muted" style="margin:0 0 12px">${on ? "PennyLog asks for your 4-digit PIN on this device." : "Ask for a 4-digit PIN whenever PennyLog is opened on this device."}</p>
    ${on ? `<div class="flex-gap" style="margin-bottom:12px">
        <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:13.5px" data-click="lockNow()">Lock now</button>
        <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:13.5px" data-click="changePin()">Change PIN</button>
        <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:13.5px" data-click="removePin()">Turn off</button>
      </div>
      <label class="fl" for="autoLock">Lock automatically</label>
      <select id="autoLock" data-change="setAutoLock(this.value)">${opt("0", "Whenever I leave the app")}${opt("1", "After 1 minute away")}${opt("5", "After 5 minutes away")}${opt("15", "After 15 minutes away")}${opt("off", "Only when the app is opened fresh")}</select>`
      : `<button class="btn-primary" data-click="startSetPin()">Set a PIN</button>`}
    <p style="font-size:12px;color:var(--ink-faint);margin:8px 0 0">The PIN stays on this device only. It is a privacy lock, not encryption: anyone who can sign in to your account on this device can remove it. Forgot it? Sign out and sign in again.</p>
  </div>`

}
