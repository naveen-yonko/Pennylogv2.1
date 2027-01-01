// The add form's simple parts: sums in the amount box, category tiles, the one-line summary, first-run set-up.

/* ==================== amount box: "120+45" is fine ==================== */
// Works out + - * / with the usual order. Returns NaN for anything else, 0 when empty. Never uses eval.
function sumAmount(text) {
  const s = String(text == null ? "" : text).replace(/[\u20B9,\s]/g, "").replace(/[\u00D7xX]/g, "*").replace(/\u00F7/g, "/").replace(/[\u2212\u2013]/g, "-").slice(0, 200).replace(/[+\-*/]+$/, "");
  if (!s) return 0;
  if (!/^(\d+\.?\d*|\.\d+)([+\-*/](\d+\.?\d*|\.\d+))*$/.test(s)) return NaN;
  const nums = s.split(/[+\-*/]/).map(Number), ops = s.replace(/[\d.]/g, "").split("").filter(Boolean);
  for (let i = 0; i < ops.length;) {
    if (ops[i] !== "*" && ops[i] !== "/") { i++; continue; }
    nums.splice(i, 2, ops[i] === "*" ? nums[i] * nums[i + 1] : nums[i] / nums[i + 1]); ops.splice(i, 1);
  }
  const total = ops.reduce((t, op, i) => op === "+" ? t + nums[i + 1] : t - nums[i + 1], nums[0]);
  return isFinite(total) ? round2(total) : NaN;
}
function readAmount() { const el = document.getElementById("fAmount"); return el ? sumAmount(el.value) : 0; }
function showSum() {
  const el = document.getElementById("amtSum"), box = document.getElementById("fAmount"); if (!el || !box) return;
  const v = readAmount();
  el.textContent = /\d\s*[+\-*/\u00D7\u00F7xX]/.test(String(box.value)) ? (isNaN(v) ? "Finish the sum" : "= " + fmtExact(v)) : "";
}
function addToSum() { // phone number pads often have no + key
  const box = document.getElementById("fAmount"); if (!box) return;
  if (/\d\s*$/.test(box.value)) box.value = box.value.trim() + "+";
  box.focus(); onAmountInput();
}

/* ==================== category tiles ==================== */
// The hidden <select id="fCategory"> holds the choice; the tiles are an easier way to set it.
const TILE_COUNT = 7;
function catsByUse(type) {
  const d = new Date(); d.setDate(d.getDate() - 90); const from = localIso(d), n = Object.create(null);
  DB.txns.forEach(t => { if (t.type === type && !t.loanId && t.date >= from) n[t.category] = (n[t.category] || 0) + 1; });
  const last = (c) => c === LOAN_INTEREST_CATEGORY ? 2 : c === "Other" ? 1 : 0; // kept at the end
  return catsFor(type).map((c, i) => [c, i]).sort((a, b) => last(a[0]) - last(b[0]) || (n[b[0]] || 0) - (n[a[0]] || 0) || a[1] - b[1]).map(x => x[0]);
}
function catTiles(type, chosen) {
  let all = catsByUse(type); if (chosen && !all.includes(chosen)) all = [chosen, ...all];
  const few = all.length <= TILE_COUNT + 1 || UI.catsAll, list = few ? all : all.slice(0, TILE_COUNT);
  if (chosen && !list.includes(chosen)) list[list.length - 1] = chosen;
  const tile = (c) => { const look = txnLook({ type, category: c }); return `<button type="button" class="cat-tile" aria-pressed="${c === chosen}" data-cat="${esc(c)}" style="--c:${look.color}" data-click="pickCategory(this)"><span class="icon-badge tinted">${icon(look.icon, 20)}</span><span class="cat-name">${esc(c)}</span></button>`; };
  return list.map(tile).join("") + (few ? "" : `<button type="button" class="cat-tile" data-click="showAllCats()"><span class="icon-badge tinted" style="--c:var(--ink-soft)">${icon("dots", 20)}</span><span class="cat-name">More</span></button>`);
}
function drawTiles() { const w = document.getElementById("catTiles"), s = document.getElementById("fCategory"); if (w && s) keepFocus(() => { w.innerHTML = catTiles(UI.formType, s.value); }); }
function pickCategory(el) {
  const s = document.getElementById("fCategory"), c = el && el.getAttribute("data-cat"); if (!s || !c) return;
  s.value = c; UI.catTouched = true; onCategoryChange(); drawTiles();
}
function showAllCats() { UI.catsAll = true; drawTiles(); }
// Typing a note picks the category you used for it before, until you choose one yourself
function onNoteInput() {
  const s = document.getElementById("fCategory"), n = document.getElementById("fNote"); if (!s || !n || UI.editingId || UI.catTouched || UI.formType === "withdrawal") return;
  const text = n.value.trim(), guess = text.length >= 3 ? quickCategory(UI.formType, text) : "Other";
  const next = guess === "Other" ? "" : guess; if (s.value === next) return;
  s.value = next; onCategoryChange(); drawTiles();
}

/* ==================== "Today, Bank / UPI": the details most entries never need to change ==================== */
function dayName(iso) {
  const d = new Date(); if (iso === localIso(d)) return "Today";
  d.setDate(d.getDate() - 1); return iso === localIso(d) ? "Yesterday" : iso ? fmtDateShort(iso) : "Pick a date";
}
function detailText(date) {
  const out = [dayName(date)];
  if (sheetNeedsAccount(UI.formType)) out.push(acctName(resolveAcct(UI.formAccount))); else if (UI.formType === "saving") out.push("Not from my accounts");
  if (UI.formType === "expense" && UI.formKind) out.push(UI.formKind === "need" ? "Need" : "Want");
  if (UI.formType === "expense" && !UI.editingId && (SPLIT.on || PARTS.on)) out.push("Split");
  return out.join(" \u00b7 ");
}
function drawSummary() { const el = document.getElementById("moreText"), d = document.getElementById("fDate"); if (el && d) el.textContent = detailText(d.value); }
function toggleDetails() {
  UI.formMore = !UI.formMore;
  const w = document.getElementById("moreWrap"), b = document.getElementById("moreBtn");
  if (w) w.hidden = !UI.formMore;
  if (b) b.setAttribute("aria-expanded", String(UI.formMore));
}
function toggleMoveRow() { const r = document.getElementById("moveRow"); if (r) r.hidden = !r.hidden; }
// From the add form to one of the less common kinds of entry
function switchTo(kind) {
  UI.showForm = false; UI.editingId = null;
  if (kind === "transfer") openTransfer(); else if (kind === "withdraw") openWithdraw(); else openLoanForm(kind);
}
function openQuickAdd() { UI.quickMode = true; openForm("expense"); }
function showQuick() { UI.quickMode = true; const w = document.getElementById("quickWrap"); if (w) { w.innerHTML = quickBlock(); const el = document.getElementById("quickText"); if (el && el.focus) el.focus(); } }

/* ==================== leaving a half-filled form ==================== */
function unsavedIn(sheet) {
  if (!sheet || !sheet.querySelectorAll) return false;
  return Array.from(sheet.querySelectorAll("input")).some(i => !/^(checkbox|radio|file|date|month)$/.test(i.type) && i.value !== i.defaultValue);
}
function okToClose(sheet) { return !unsavedIn(sheet) || confirm("Close without saving?"); }

/* ==================== first run ==================== */
// True once PennyLog knows what you have: a starting balance or some income. Before that, a minus total means nothing.
function balanceKnown() { return DB.goals.accounts.some(a => a.opening) || DB.txns.some(t => t.type === "income" || t.type === "borrow"); }
function needsStart() { return !DB.goals.started && !DB.txns.length && !DB.recurring.length && !balanceKnown(); }
function startCard() {
  if (needsStart()) try { localStorage.setItem(NEWS_KEY, APP_VERSION); } catch (e) { /* ignore */ } // nothing is "new" to a new user
  const accts = DB.goals.accounts.slice(0, 2), names = { "acc-bank": "In bank / UPI", "acc-cash": "Cash with you" };
  return `<div class="card start-card wide" data-enter>
    <p class="start-title">How much money do you have right now?</p>
    <p class="muted" style="margin:0 0 16px">A rough amount is fine. You can change it later.</p>
    <div style="display:flex;flex-direction:column;gap:14px">
    ${accts.map((a, i) => `<div><label class="fl" for="start${i}">${esc(names[a.id] || a.name)} (\u20B9)</label><input id="start${i}" type="number" inputmode="decimal" step="0.01" placeholder="0"/></div>`).join("")}
    <div><label class="fl" for="startBudget">Most you want to spend in a month (\u20B9), optional</label><input id="startBudget" type="number" inputmode="decimal" min="0" placeholder="0" value="${DB.goals.overallBudget || ""}"/></div>
    </div>
    <button class="btn-primary" style="margin-top:18px" data-click="saveStart()">Save and start</button>
    <button class="btn-text" data-click="skipStart()">Skip for now</button></div>`;
}
function saveStart() {
  const bal = accountBalances();
  DB.goals.accounts.slice(0, 2).forEach((a, i) => {
    const el = document.getElementById("start" + i), v = el && String(el.value).trim() !== "" ? Number(el.value) : NaN;
    if (!isNaN(v)) a.opening = round2((a.opening || 0) + v - (bal[a.id] || 0));
  });
  const b = Number(document.getElementById("startBudget").value); if (b > 0) DB.goals.overallBudget = b;
  endStart(); showToast("You're ready. Tap + to add what you spend.");
}
function skipStart() { endStart(); }
function endStart() { DB.goals.started = true; UI.showStart = false; saveDB(); render(); window.scrollTo(0, 0); }
function showStart() { UI.showStart = true; render(); window.scrollTo(0, 0); }
