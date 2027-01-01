// Cloud sync, merging changes from several devices, sign-in state.

/* ==================== cloud sync ====================
   Every change is saved on this device first and marked "dirty". flushSync() then reads the cloud copy, merges
   this device's changes into it and writes the result in one transaction, so two devices (or a phone that was
   offline) never overwrite each other. `base` is the cloud copy this device's changes started from.
   Nothing is ever written before the real cloud copy has been seen once (`loaded`). */
const SYNC_KEY = "pennylog-sync-v1";
let SYNC = { base: null, dirty: false, loaded: false, busy: false, stash: null, retry: 0, timer: null };
function clone(v) { return v == null ? null : JSON.parse(JSON.stringify(v)); }
// Same content? Ignores key order (Firestore returns keys sorted) and undefined fields
function sameData(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => sameData(x, b[i]));
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && sameData(a[k], b[k]));
}
// Three-way merge: whichever side changed something since `base` wins; if both changed the same field, this device wins.
// Lists merge item by item (by id), so an entry added on each device keeps both. An edit beats a delete.
function mergeData(base, mine, theirs) {
  if (sameData(mine, theirs) || sameData(base, theirs)) return mine;
  if (sameData(base, mine)) return theirs;
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : [];
    if (![...mine, ...theirs].every(x => x && typeof x === "object" && x.id)) { // plain lists (category names)
      return [...mine.filter(x => theirs.includes(x) || !b.includes(x)), ...theirs.filter(x => !mine.includes(x) && !b.includes(x))];
    }
    const byId = (l) => new Map(l.map(x => [x.id, x]));
    const mb = byId(b), mm = byId(mine), mt = byId(theirs), out = [];
    theirs.forEach(t => { if (!mm.has(t.id) && !(mb.has(t.id) && sameData(mb.get(t.id), t))) out.push(t); });
    mine.forEach(m => {
      if (mt.has(m.id)) out.push(mergeData(mb.get(m.id), m, mt.get(m.id)));
      else if (!(mb.has(m.id) && sameData(mb.get(m.id), m))) out.push(m);
    });
    return out;
  }
  if (mine && theirs && typeof mine === "object" && typeof theirs === "object" && !Array.isArray(mine) && !Array.isArray(theirs)) {
    const b = base && typeof base === "object" ? base : {}, out = {};
    new Set([...Object.keys(theirs), ...Object.keys(mine)]).forEach(k => {
      const v = mergeData(b[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }
  return mine;
}
function mergeDB(base, mine, theirs) { return normalizeDB(clone(mergeData(base, mine, theirs))); }
function fromCloud(data) { return normalizeDB(clone({ txns: data.txns || [], goals: data.goals || {}, recurring: data.recurring || [] })); }
// The storage may have moved on to someone else's account (they signed in from another tab while this one slept).
// This tab must not write its ledger there, so it starts again as whoever is signed in now.
let claimed = false; // this tab has written its owner mark, so a missing or different one means the account changed
function ownsStorage() {
  let owner; try { owner = localStorage.getItem(OWNER_KEY); } catch (e) { return true; }
  if (!claimed || !AUTH.user || owner === AUTH.user.uid) return true;
  if (typeof location !== "undefined" && location.reload) location.reload();
  return false;
}
function saveSyncState() { if (!ownsStorage()) return; try { localStorage.setItem(SYNC_KEY, JSON.stringify(SYNC.dirty ? { dirty: true, base: SYNC.base } : { dirty: false })); } catch (e) { /* storage full */ } }
function resetSync() { clearTimeout(SYNC.timer); SYNC = { base: null, dirty: false, loaded: false, busy: false, stash: null, retry: 0, timer: null }; }

let SAVES = 0;
function saveDB() {
  SAVES++; if (UNDO && SAVES > UNDO.saves) hideToast();
  if (!ownsStorage()) return;
  saveLocalDB();
  if (!AUTH.user) return;
  SYNC.dirty = true; saveSyncState();
  setSyncState("pending");
  flushSync();
}
function setSyncState(state) { AUTH.syncState = state; updateSyncChip(); }
function syncLabel() {
  if (AUTH.syncState === "synced") return "Synced";
  if (SYNC.dirty && typeof navigator !== "undefined" && navigator.onLine === false) return "Offline, saved here";
  if (AUTH.syncState === "toobig") return "Too big to sync";
  if (AUTH.syncState === "error") return "Sync error";
  return AUTH.syncState === "pending" ? "Saving" : "Connecting";
}
function syncColor() { return AUTH.syncState === "synced" ? "#8FCBA6" : (AUTH.syncState === "error" || AUTH.syncState === "toobig") ? "#E08A73" : "var(--brass-solid)"; }
function updateSyncChip() {
  const chip = document.querySelector(".sync-chip"); if (!chip) return;
  chip.innerHTML = `<span class="sync-dot" style="background:${syncColor()}"></span>${esc(syncLabel())}`;
}
async function flushSync() {
  const S = SYNC;
  if (!S.dirty || S.busy || !S.loaded || !AUTH.user || !window.__fb) return;
  clearTimeout(S.timer); S.busy = true;
  const { dbFs, doc, runTransaction } = window.__fb;
  const ref = doc(dbFs, "pennylog", AUTH.user.uid), sent = cloudCopy(), base = S.base;
  let seen = null, merged;
  try {
    merged = await runTransaction(dbFs, async (tx) => {
      const snap = await tx.get(ref);
      seen = snap.exists() ? fromCloud(snap.data()) : null;
      const out = seen ? mergeDB(base, sent, seen) : sent;
      tx.set(ref, clone(out)); // Firestore rejects undefined values, so always send a clean copy
      return out;
    });
  } catch (e) {
    S.busy = false;
    if (S !== SYNC) return; // signed out meanwhile
    // Still safe on this device; try again shortly (and whenever the connection returns)
    setSyncState(e && e.code === "invalid-argument" && byteSize(JSON.stringify(sent)) > 900000 ? "toobig" : "error");
    if (S.stash) { const r = S.stash; S.stash = null; applyRemote(r, true); }
    S.retry = Math.min(S.retry + 1, 6);
    S.timer = setTimeout(flushSync, 2500 * Math.pow(2, S.retry));
    if (S.timer && S.timer.unref) S.timer.unref();
    return;
  }
  S.busy = false;
  if (S !== SYNC) return;
  S.retry = 0;
  const editedSince = !sameData(cloudCopy(), sent), gotRemote = !sameData(merged, sent);
  S.base = clone(merged);
  if (gotRemote) { DB = editedSince ? mergeDB(sent, DB, merged) : normalizeDB(clone(merged)); hideUndo(); }
  S.dirty = editedSince;
  saveLocalDB(); saveSyncState();
  setSyncState(S.dirty ? "pending" : "synced");
  // A snapshot that arrived mid-save: skip it if it only shows the state from before, or our own write
  const late = S.stash; S.stash = null;
  if (late && !sameData(late, merged) && !(seen && sameData(late, seen))) applyRemote(late);
  else if (gotRemote) renderSoon();
  if (S.dirty) flushSync();
}
// The cloud copy changed (this device, another device, or the first load after signing in)
function applyRemote(remote, holdSave) {
  const S = SYNC, before = cloudCopy();
  if (S.dirty) {
    const next = mergeDB(S.base, DB, remote);
    DB = next; S.dirty = !sameData(next, remote);
  } else DB = clone(remote);
  S.base = clone(remote);
  saveLocalDB(); saveSyncState();
  if (!sameData(before, cloudCopy())) { hideUndo(); renderSoon(); }
  if (S.dirty) { if (!holdSave) { setSyncState("pending"); flushSync(); } } else setSyncState("synced");
}
function hideUndo() { if (UNDO) hideToast(); } // an old Undo would overwrite what just arrived

// Redraw after a background change, but never while something is being typed: that would wipe the form
let renderLater = false;
function isEditing() {
  if (UI.showForm || UI.showWithdraw || UI.showTransfer || UI.showAccounts || UI.checkAcct || UI.showLoanForm || UI.loanPay || UI.goalFormOpen || UI.recurringOpen || UI.presetFormOpen || CSV || LOCK.mode) return true;
  const el = document.activeElement;
  return !!el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName || "");
}
function renderSoon() { if (isEditing()) { renderLater = true; updateSyncChip(); } else render(); }
function flushLater() { if (renderLater && !PRESSING && !isEditing()) render(); }
document.addEventListener("focusout", () => { if (renderLater || SETTLE) setTimeout(() => { trySettle(); flushLater(); }, 0); });
if (window.addEventListener) {
  window.addEventListener("online", () => { SYNC.retry = 0; updateSyncChip(); if (AUTH.user && !unsubscribeSnap) listenToCloud(); flushSync(); });
  window.addEventListener("offline", updateSyncChip);
}
// Recurring items set to "Log automatically"; only once the cloud copy is known, so another device's work isn't repeated
function runAutoLog() {
  if (!AUTH.user || !SYNC.loaded || typeof autoLogRecurring !== "function") return;
  const n = autoLogRecurring();
  if (n > 0) { saveDB(); renderSoon(); showToast(n === 1 ? "1 recurring entry logged" : n + " recurring entries logged"); }
}

/* ==================== firebase auth wiring ==================== */
function closeEverything() {
  UI.tab = "home"; UI.showForm = false; UI.showWithdraw = false; UI.showTransfer = false; UI.showAccounts = false; UI.showLoanForm = false; UI.checkAcct = null;
  UI.loanPay = null; UI.editingId = null; UI.editingTransferId = null; UI.loanOpenId = null; UI.personOpen = null; UI.mobileMenuOpen = false;
  UI.quickMode = false; UI.showStart = false; UI.histOpen = false; UI.open = {};
  UI.goalFormOpen = false; UI.recurringOpen = false; UI.presetFormOpen = false; UI.editingRecId = null; UI.editingPresetId = null; UI.lastAccount = null;
  UI.histQ = ""; UI.histCat = ""; UI.histAcct = ""; UI.histFrom = ""; UI.histTo = "";
  CSV = null; hideToast();
  const area = document.getElementById("printArea"); if (area) area.innerHTML = "";
}
function forgetLocalData() {
  [STORE_KEY, OWNER_KEY, SYNC_KEY].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } });
}
let sessionUid = null;
window.onAuthChange = function (user) {
  if (unsubscribeSnap) { unsubscribeSnap(); unsubscribeSnap = null; } // never keep two listeners
  const uidNow = user ? user.uid : null;
  // Never mix accounts: whatever was in memory belongs to the previous session (it may have ended in another tab)
  if (sessionUid !== uidNow || !user) { DB = normalizeDB(emptyDB()); resetSync(); if (sessionUid) closeEverything(); }
  sessionUid = uidNow; claimed = false;
  AUTH.user = user; AUTH.ready = true; AUTH.syncState = "offline"; AUTH.slow = false;
  if (!user) {
    // Keep the copy on this device only if it holds changes the cloud never got; the same person gets them back on sign-in
    let unsent = false; try { unsent = !!JSON.parse(localStorage.getItem(SYNC_KEY) || "{}").dirty; } catch (e) { /* damaged */ }
    if (!unsent) { forgetLocalData(); clearPinData(); } // the next person shouldn't meet this person's PIN
    render(); return;
  }
  if (window.__fb) {
    const owner = localStorage.getItem(OWNER_KEY);
    if (owner && owner !== user.uid) { forgetLocalData(); clearPinData(); }
    AUTH.hasLocal = !!localStorage.getItem(STORE_KEY);
    DB = normalizeDB(loadLocalDB());
    try { const st = JSON.parse(localStorage.getItem(SYNC_KEY) || "null"); if (st && st.dirty) { SYNC.dirty = true; SYNC.base = st.base ? normalizeDB(st.base) : null; }
      // Fully synced last time: that copy is the base, so something deleted before the cloud answers stays deleted
      else if (st && AUTH.hasLocal && owner === user.uid) SYNC.base = clone(DB); } catch (e) { /* damaged: the cloud copy wins */ }
    try { localStorage.setItem(OWNER_KEY, user.uid); claimed = localStorage.getItem(OWNER_KEY) === user.uid; } catch (e) { claimed = false; }
    listenToCloud();
    if (!AUTH.hasLocal) { const slow = setTimeout(() => { if (AUTH.user && !SYNC.loaded) { AUTH.slow = true; render(); } }, 8000); if (slow && slow.unref) slow.unref(); }
  }
  render();
};
function listenToCloud() {
  const { dbFs, doc, onSnapshot } = window.__fb, S = SYNC;
  unsubscribeSnap = onSnapshot(doc(dbFs, "pennylog", AUTH.user.uid), { includeMetadataChanges: true }, (snap) => {
    if (S !== SYNC) return;
    // Only the server's answer counts. Offline, "from cache" can claim the ledger doesn't exist.
    if (snap.metadata && (snap.metadata.hasPendingWrites || snap.metadata.fromCache)) return;
    const first = !S.loaded; S.loaded = true;
    if (snap.exists()) {
      const remote = fromCloud(snap.data());
      if (S.busy) S.stash = remote; else applyRemote(remote);
    } else if (!S.busy) {
      if (S.base && !S.dirty) { DB = normalizeDB(emptyDB()); S.base = null; saveLocalDB(); setSyncState("synced"); renderSoon(); } // account deleted elsewhere: don't recreate it
      else { S.base = null; S.dirty = true; saveSyncState(); setSyncState("pending"); flushSync(); } // brand-new account
    }
    if (first) { runAutoLog(); if (!AUTH.hasLocal) render(); }
  }, () => { unsubscribeSnap = null; if (S === SYNC) { setSyncState("error"); AUTH.slow = true; if (!AUTH.hasLocal && !S.loaded) render(); } });
}
