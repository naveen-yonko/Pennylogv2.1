// Keyboard and focus handling.

/* ==================== accessibility: focus and keyboard ==================== */
// render() replaces the whole page, which would drop keyboard focus every time. So the focused control is
// described before a render and found again after it. Opening a sheet moves focus in, closing it moves focus back.
let SHEET = { key: "", opener: null };
let PRESS = { down: null, up: null }, TABBING = null;
const FOCUSABLE = "button, input, select, textarea, a[href], [tabindex]";
function focusSig(el) { return el.tagName + "." + (el.classList[0] || "") + Array.from(el.attributes).filter(a => !/^(class|style|value|checked|disabled|aria-.*)$/.test(a.name)).map(a => " " + a.name + "=" + a.value).join(""); }
function focusScreen() { return document.querySelector(".shell") ? UI.tab : ""; }
function describeEl(el) {
  const root = document.getElementById("root");
  if (!el || !root || !root.contains || el === root || !root.contains(el) || !el.matches(FOCUSABLE)) return null;
  const all = Array.from(root.querySelectorAll(FOCUSABLE)), sig = focusSig(el);
  let caret = null; try { caret = el.selectionStart == null ? null : [el.selectionStart, el.selectionEnd]; } catch (e) { /* not a text field */ }
  return { id: el.id, tag: el.tagName, sig, nth: all.filter(x => x.tagName === el.tagName && focusSig(x) === sig).indexOf(el), idx: all.indexOf(el), screen: focusScreen(), caret };
}
function findEl(d) {
  const root = document.getElementById("root");
  if (!d || !root || !root.querySelectorAll) return null;
  const byId = d.id && document.getElementById(d.id); if (byId) return byId;
  const all = Array.from(root.querySelectorAll(FOCUSABLE)), same = all.filter(x => x.tagName === d.tag && focusSig(x) === d.sig);
  if (same.length) return same[Math.min(d.nth, same.length - 1)];
  const at = all[d.idx]; // the control itself is gone (e.g. a deleted row): use whatever took its place
  return at && at.tagName === d.tag && d.screen === focusScreen() ? at : null;
}
function focusEl(el, caret) {
  if (!el || !el.focus) return;
  if (!el.matches(FOCUSABLE)) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  if (caret) try { el.setSelectionRange(caret[0], caret[1]); } catch (e) { /* not a text field */ }
}
// A field that saves itself (a budget, a balance) changes at the moment you tap something else. Redrawing right then
// would swap the button out from under the finger, so the redraw waits until the tap is over, and while you type elsewhere.
let PRESSING = false, SETTLE = null;
function renderSettled() {
  if (window.PENNYLOG_TEST) return render();
  SETTLE = { from: document.activeElement }; setTimeout(trySettle, 0);
}
function inField(el) { return !!el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName || ""); }
function trySettle() {
  if (!SETTLE || PRESSING) return;
  const el = document.activeElement;
  if (inField(el) && el !== SETTLE.from) return; // tried again when that field is left
  SETTLE = null; render();
}
function onPress(down) {
  if (down) { PRESSING = true; return; }
  setTimeout(() => { PRESSING = false; trySettle(); flushLater(); }, 40); // the click comes just after the release
}
function captureFocus() {
  const active = describeEl(document.activeElement);
  // Safari does not focus a button when it is clicked, so remember what was pressed as well
  return { active, opener: active || describeEl(PRESS.down && PRESS.down.closest && PRESS.down.closest("button")) };
}
function topSheet() { const all = document.querySelectorAll(".sheet"); return all[all.length - 1] || null; }
function restoreFocus(f) {
  const top = topSheet(), key = top ? top.getAttribute("aria-labelledby") || "sheet" : "";
  const shell = document.querySelector(".shell"); if (shell) shell.inert = !!top; // the page behind a sheet can't be reached
  if (LOCK.mode) return;
  if (key !== SHEET.key) {
    const opener = SHEET.key ? SHEET.opener : f.opener;
    SHEET = { key, opener: key ? opener : null };
    if (!key) { focusEl(findEl(opener) || document.querySelector(".content")); return; }
    const touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches; // don't pop up the phone keyboard
    if ((touch || UI.quickMode) && UI.showForm && !UI.editingId) { focusEl(document.getElementById(UI.quickMode ? "quickText" : "fAmount") || top); return; }
    focusEl((!touch && top.hasAttribute("data-enter") && (top.querySelector("#fAmount") || top.querySelector("input:not([disabled]), select:not([disabled])"))) || top);
    return;
  }
  if (f.active) { focusEl(findEl(f.active), f.active.caret); return; }
  if (TABBING) { // a field saved itself (onchange) while Tab was leaving it: carry on to the next control
    const all = Array.from(document.querySelectorAll(FOCUSABLE)).filter(x => x.tabIndex >= 0 && !x.disabled && x.getClientRects().length && !x.closest("[inert]"));
    focusEl(all[all.indexOf(findEl(TABBING.from)) + TABBING.step]);
  }
}
// Redraws part of a sheet without losing the focused button
function keepFocus(draw) { const f = describeEl(document.activeElement); draw(); if (f && document.activeElement === document.body) focusEl(findEl(f), f.caret); }
function onUiKey(e) {
  if (LOCK.mode || e.defaultPrevented || e.isComposing) return;
  if (e.key === "Tab") { TABBING = { from: describeEl(document.activeElement), step: e.shiftKey ? -1 : 1 }; setTimeout(() => { TABBING = null; }, 0); return; }
  if (e.key === "Escape") {
    if (UI.mobileMenuOpen) { e.preventDefault(); closeMobileMenu(); return; }
    const top = topSheet(); if (!top) return;
    e.preventDefault(); PRESS = { down: null, up: null };
    top.parentElement.click(); // same as tapping outside the sheet
    return;
  }
  // Enter in a field presses the main button of the nearest [data-enter] block
  if (e.key === "Enter" && !e.repeat && e.target.matches && e.target.matches("input:not([type=checkbox]):not([type=file])")) {
    const form = e.target.closest("[data-enter]"), btn = form && Array.from(form.querySelectorAll(".btn-primary:not([disabled])")).find(x => x.closest("[data-enter]") === form); // blocks can be nested (quick add)
    if (btn) { e.preventDefault(); btn.click(); }
  }
}
// Selecting text in a sheet and letting go outside it counts as a click on the backdrop, which used to close
// the sheet and lose what was typed. Only a press that starts AND ends on the backdrop closes it.
function onBackdropGuard(e) {
  const isBackdrop = (el) => !!(el && el.classList && el.classList.contains("sheet-backdrop"));
  if (isBackdrop(e.target) && ((PRESS.down && !isBackdrop(PRESS.down)) || (PRESS.up && !isBackdrop(PRESS.up)))) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  if (isBackdrop(e.target) && !okToClose(e.target.querySelector(".sheet"))) { e.stopImmediatePropagation(); e.preventDefault(); }
}
document.addEventListener("keydown", onUiKey);
if (window.addEventListener) {
  window.addEventListener("mousedown", (e) => { PRESS = { down: e.target, up: null }; }, true);
  window.addEventListener("mouseup", (e) => { PRESS.up = e.target; }, true);
  window.addEventListener("click", onBackdropGuard, true);
  ["pointerdown", "mousedown"].forEach(t => window.addEventListener(t, () => onPress(true), true));
  ["pointerup", "pointercancel", "mouseup"].forEach(t => window.addEventListener(t, () => onPress(false), true));
}
(function () { const el = document.getElementById("toast"); if (el && el.setAttribute) { el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); } })();
