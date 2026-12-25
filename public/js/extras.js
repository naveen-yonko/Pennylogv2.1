// Split a bill, frequent entries, total budget, forecast.

/* ==================== split a bill, frequent entries, total budget, forecast ==================== */
const SPLIT_MAX = 20;
function newSplit() { return { on: false, mode: "equal", rows: [{ name: "", amt: "" }] }; }
let SPLIT = newSplit(); // the add sheet's "Split with others" section; reset each time the sheet opens
function normText(s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); }
// Rupees with paise only when there are any (shares often end in .33)
function fmtExact(n) { return Number.isInteger(round2(n)) ? fmtINR(n) : "\u20B9" + round2(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

// Works in whole paise so the parts always add up to the bill. Equal split: everyone else gets the
// rounded-down share and you take the odd paise. Custom: you enter their shares, yours is the rest.
function splitPlan(total, mode, rows) {
  const bill = Math.round(total * 100);
  if (!rows.length) return { error: "Add at least one person to split with." };
  if (rows.some(r => !r.name.trim())) return { error: "Name everyone you split with, or remove the empty row." };
  const keys = rows.map(r => personKey(r.name));
  const twice = rows.find((r, i) => keys.indexOf(keys[i]) !== i);
  if (twice) return { error: twice.name.trim() + " is listed twice." };
  const each = Math.floor(bill / (rows.length + 1));
  const parts = rows.map(r => mode === "custom" ? Math.round((Number(r.amt) || 0) * 100) : each);
  const zero = parts.findIndex(p => !(p > 0));
  if (zero >= 0) return { error: mode === "custom" ? "Enter how much " + rows[zero].name.trim() + " owes you." : "This bill is too small to split between that many people." };
  const others = parts.reduce((s, p) => s + p, 0);
  if (others > bill) return { error: "Their shares add up to " + fmtExact(others / 100) + ", more than the bill." };
  return { own: (bill - others) / 100, owed: others / 100, shares: rows.map((r, i) => ({ name: r.name.trim(), amount: parts[i] / 100 })) };
}
// Your share is the expense; everyone else's share is an interest-free loan you gave them. One save, so one Undo.
function saveSplit(entry, plan) {
  const splitId = uid();
  plan.shares.forEach(p => {
    const loan = { id: uid(), dir: "lend", lender: p.name, principal: p.amount, date: entry.date, rate: 0, note: "Split: " + (entry.note || entry.category), status: "open", closedDate: null, splitId };
    DB.goals.loans.unshift(loan);
    DB.txns.unshift({ id: uid(), type: "lend", amount: p.amount, category: "Loan", date: entry.date, loanId: loan.id, account: entry.account, note: p.name });
  });
  if (plan.own > 0) DB.txns.unshift({ id: uid(), ...entry, amount: plan.own, splitId });
  saveDB();
}
function splitBlock(type) {
  if (type !== "expense") return "";
  if (UI.editingId) {
    const t = DB.txns.find(x => x.id === UI.editingId);
    return t && t.splitId ? `<p class="split-hint">This is your share of a split bill. What the others owe you is on the Loans page, under Owed to me, and does not change if you edit this.</p>` : "";
  }
  const toggle = `<label class="split-toggle"><input type="checkbox" id="splitOn" ${SPLIT.on ? "checked" : ""} data-change="toggleSplit(this.checked)"/> Split with others</label>`;
  if (!SPLIT.on) return toggle;
  const custom = SPLIT.mode === "custom";
  const rows = SPLIT.rows.map((r, i) => `<div class="split-row">
      <div style="flex:1;min-width:0"><label class="fl" for="splitName${i}">Person ${i + 1}</label><input id="splitName${i}" type="text" list="splitPeople" autocomplete="off" placeholder="Name" value="${esc(r.name)}" data-input="updateSplitPreview()"/></div>
      ${custom ? `<div style="width:92px"><label class="fl" for="splitAmt${i}">Owes (\u20B9)</label><input id="splitAmt${i}" type="number" min="0" step="0.01" placeholder="0" value="${esc(r.amt)}" data-input="updateSplitPreview()"/></div>` : ""}
      ${SPLIT.rows.length > 1 ? `<button type="button" class="split-del" data-click="removeSplitPerson(${i})" aria-label="Remove person ${i + 1}">${icon("close", 15)}</button>` : ""}
    </div>`).join("");
  return `${toggle}<div class="split-box">
    <p class="split-hint">Enter the full bill you paid as the amount above. Only your share counts as spending. The rest is saved as money owed to you.</p>
    <div class="flex-gap"><button type="button" class="srcbtn ${custom ? "" : "on-income"}" data-click="setSplitMode('equal')">Equal shares</button><button type="button" class="srcbtn ${custom ? "on-income" : ""}" data-click="setSplitMode('custom')">Custom shares</button></div>
    ${rows}
    <datalist id="splitPeople">${loanPeople().map(p => `<option value="${esc(p.name)}"></option>`).join("")}</datalist>
    ${SPLIT.rows.length < SPLIT_MAX ? `<button type="button" class="btn-ghost" style="padding:8px;font-size:12.5px" data-click="addSplitPerson()">Add person</button>` : ""}
    <p id="splitPreview" class="split-hint" aria-live="polite"></p>
  </div>`;
}
// Copies what's typed into SPLIT, so rebuilding the section never loses it
function readSplitRows() {
  if (!SPLIT.on) return;
  SPLIT.rows.forEach((r, i) => {
    const n = document.getElementById("splitName" + i), a = document.getElementById("splitAmt" + i);
    if (n) r.name = n.value;
    if (a && SPLIT.mode === "custom") r.amt = a.value;
  });
}
function drawSplit() {
  const w = document.getElementById("splitWrap"); if (!w) return;
  w.innerHTML = splitBlock(UI.formType);
  showSplitPreview();
}
function toggleSplit(on) { readSplitRows(); SPLIT.on = !!on; if (on && PARTS.on) toggleParts(false); drawSplit(); const el = document.getElementById("splitOn"); if (el && el.focus) el.focus(); }
function setSplitMode(m) { readSplitRows(); SPLIT.mode = m === "custom" ? "custom" : "equal"; drawSplit(); }
function addSplitPerson() {
  readSplitRows();
  if (SPLIT.rows.length < SPLIT_MAX) SPLIT.rows.push({ name: "", amt: "" });
  drawSplit();
  const el = document.getElementById("splitName" + (SPLIT.rows.length - 1)); if (el && el.focus) el.focus();
}
function removeSplitPerson(i) { readSplitRows(); if (SPLIT.rows.length > 1) SPLIT.rows.splice(i, 1); drawSplit(); }
function splitPreviewText(total) {
  if (!(total > 0)) return "";
  const p = splitPlan(total, SPLIT.mode, SPLIT.rows.map((r, i) => ({ ...r, name: r.name.trim() || "Person " + (i + 1) })));
  return p.error || "You " + fmtExact(p.own) + ", " + p.shares.map(s => s.name + " " + fmtExact(s.amount)).join(", ") + ".";
}
function updateSplitPreview() {
  if (!SPLIT.on || UI.editingId || UI.formType !== "expense") return;
  readSplitRows(); showSplitPreview();
}
function showSplitPreview() {
  const el = document.getElementById("splitPreview"), amt = document.getElementById("fAmount");
  if (el && amt) el.textContent = splitPreviewText(Number(amt.value));
}

// What you log often: same type + category + note, 3 or more times in the last 90 days. Presets and
// recurring items are left out because they already have their own button.
let FREQ = [];
function frequentEntries(type) {
  const d = new Date(); d.setDate(d.getDate() - 90);
  const from = localIso(d), today = todayIso();
  const key = (cat, text) => cat + "\n" + normText(text || cat);
  const skip = new Set();
  DB.goals.presets.forEach(p => { if (p.type === type) skip.add(key(p.category, p.label)); });
  DB.recurring.forEach(r => { if (r.type === type) skip.add(key(r.category, r.note || "Recurring")); });
  const groups = {};
  sortTxns(DB.txns).forEach(t => { // newest first, so the first one seen supplies the wording and the tag
    if (t.type !== type || t.loanId || t.date < from || t.date > today) return;
    const k = key(t.category, t.note);
    if (skip.has(k)) return;
    const g = groups[k] = groups[k] || { type, category: t.category, label: t.note || "", kind: "", last: t.date, amounts: [] };
    if (!g.kind && t.kind) g.kind = t.kind;
    g.amounts.push(t.amount);
  });
  return Object.values(groups).filter(g => g.amounts.length >= 3).map(g => {
    const s = g.amounts.sort((a, b) => a - b); // typical = the median, always an amount you really logged
    return { type: g.type, category: g.category, label: g.label, kind: g.kind, last: g.last, count: s.length, amount: s[Math.floor((s.length - 1) / 2)] };
  }).sort((a, b) => (b.count - a.count) || b.last.localeCompare(a.last)).slice(0, 5);
}
function freqBlock(type) {
  FREQ = UI.editingId ? [] : frequentEntries(type);
  if (!FREQ.length) return "";
  return `<div><label class="fl">You often log</label><div class="chips" style="margin:0">${FREQ.map((f, i) => `<button type="button" class="chip freq-chip" data-click="applyFrequent(${i})">${esc(f.label || f.category)} ${fmtINR(f.amount)}</button>`).join("")}</div></div>`;
}
function applyFrequent(i) { if (FREQ[i]) fillSheet(FREQ[i]); }

// One limit for everything you spend in a month. "Previous balance" is not counted: that money was spent
// (and counted) last month, and category budgets never include it either.
function monthSpent() {
  const m = todayIso().slice(0, 7);
  return round2(DB.txns.filter(t => t.type === "expense" && monthKey(t.date) === m).reduce((s, t) => s + t.amount, 0));
}
function overallPct() { const b = DB.goals.overallBudget; return b > 0 ? (monthSpent() / b) * 100 : null; }
function budgetLevels(cat) { return { cat: budgetPct(cat), all: overallPct() }; }
// What to say when a save takes a budget past 80% or 100% ("" if it didn't)
function budgetNotice(cat, before) {
  const now = budgetLevels(cat), out = [];
  const crossed = (a, b, line) => a !== null && b !== null && a < line && b >= line;
  if (crossed(before.cat, now.cat, 100)) out.push(cat + " is over its monthly budget.");
  else if (crossed(before.cat, now.cat, 80)) out.push(cat + " has used " + Math.round(now.cat) + "% of its monthly budget.");
  if (crossed(before.all, now.all, 100)) out.push("You are over your total monthly budget.");
  else if (crossed(before.all, now.all, 80)) out.push("You have used " + Math.round(now.all) + "% of your total monthly budget.");
  return out.join(" ");
}
function onOverallBudgetChange(val) { const v = Number(val); saveGoalsPatch({ overallBudget: v > 0 ? v : 0 }); render(); }
function overallBudgetCard(stats) {
  const b = DB.goals.overallBudget || 0, spent = stats.monthExpenseReal;
  const pct = b > 0 ? (spent / b) * 100 : 0;
  const cats = Object.values(DB.goals.monthlyBudgets || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  return `<div class="card">${sectionLabel("Total monthly budget")}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><label for="overallBudget" style="font-size:13px">All spending (\u20B9)</label>
      <input id="overallBudget" type="number" min="0" step="500" placeholder="0" value="${b || ""}" style="width:110px;height:34px;font-size:13px" data-change="onOverallBudgetChange(this.value)"/></div>
    ${b > 0 ? `<div class="track" style="margin-top:10px"><div class="fill" style="width:${Math.min(100, pct)}%;background:${pct >= 100 ? "var(--danger)" : pct >= 80 ? "var(--withdraw)" : "var(--saving)"}"></div></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">${fmtINR(spent)} of ${fmtINR(b)} spent, ${spent > b ? fmtINR(spent - b) + " over" : fmtINR(b - spent) + " left"}</p>` : `<p class="muted" style="margin:8px 0 0">Set one limit for the whole month. Leave it at 0 for no limit.</p>`}
    ${b > 0 && cats > b ? `<p style="font-size:11.5px;color:var(--withdraw);margin:6px 0 0">Your category budgets add up to ${fmtINR(cats)}, more than this limit.</p>` : ""}
    ${b > 0 && stats.monthClearance > 0 ? `<p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Previous balance (${fmtINR(stats.monthClearance)}) is not counted here, as it was spent last month.</p>` : ""}</div>`;
}

// Sorts this month's expenses into recurring bills already paid (paidIds) and recurring bills still due.
// Logged entries point at their item (recurringId). Older or hand-typed ones don't, so match those on category plus amount or note.
function recurringThisMonth(expenses, thisMonth) {
  const paidIds = new Set(), due = [];
  const done = (r) => r.lastLoggedMonth === thisMonth || recSkipped(r, thisMonth);
  DB.recurring.filter(r => r.type === "expense").sort((a, b) => done(b) - done(a)).forEach(r => {
    const free = expenses.filter(t => t.category === r.category && !paidIds.has(t.id) && !t.recurringId);
    const sameNote = (t) => normText(t.note) === normText(r.note || "Recurring");
    const hit = expenses.find(t => t.recurringId === r.id && !paidIds.has(t.id)) || free.find(t => t.amount === r.amount && sameNote(t)) || free.find(t => t.amount === r.amount) || (done(r) && free.find(sameNote));
    if (hit) paidIds.add(hit.id); // also covers a bill you typed in by hand instead of tapping "Log now"
    else if (!done(r)) due.push(r);
  });
  return { paidIds, due };
}
// Spending by month end = spent so far + everyday pace for the days left + bills still due.
// Bills, loan interest and one-off big buys count once and are never multiplied. null = not enough to go on.
function monthForecast(stats) {
  const now = new Date(), day = now.getDate(), today = todayIso(), thisMonth = stats.thisMonth;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const first = DB.txns.reduce((m, t) => t.date < m ? t.date : m, today);
  const days = monthKey(first) === thisMonth ? day - Number(first.slice(8)) + 1 : day; // days you've been tracking this month
  if (days < 5) return null;
  const expenses = DB.txns.filter(t => t.type === "expense" && monthKey(t.date) === thisMonth);
  const { paidIds, due } = recurringThisMonth(expenses, thisMonth);
  const everyday = expenses.filter(t => !paidIds.has(t.id) && !t.loanId && t.date <= today).map(t => t.amount).sort((a, b) => b - a);
  if (everyday.length < 3) return null;
  let sum = everyday.reduce((s, a) => s + a, 0);
  // One-off = a single entry bigger than a week of all your other everyday spending
  while (everyday.length > 1 && everyday[0] > 7 * (sum - everyday[0]) / days) sum -= everyday.shift();
  const perDay = sum / days;
  const spent = Math.round(stats.monthExpenseReal), pace = Math.round(perDay * (lastDay - day));
  const bills = Math.round(due.reduce((s, r) => s + r.amount, 0) + openLoans().reduce((s, o) => s + o.s.interestDue, 0));
  return { spent, perDay, pace, bills, total: spent + pace + bills, lastDate: thisMonth + "-" + String(lastDay).padStart(2, "0") };
}
function forecastCard(stats) {
  const f = monthForecast(stats); if (!f) return "";
  const b = DB.goals.overallBudget || 0, diff = Math.round(f.total - b);
  const parts = [`${fmtINR(f.spent)} spent so far`];
  if (f.pace > 0) parts.push(`${fmtINR(f.pace)} at your everyday pace of ${fmtINR(f.perDay)} a day`);
  if (f.bills > 0) parts.push(`${fmtINR(f.bills)} of bills and loan interest still due`);
  return `<div class="card">${sectionLabel("Month-end forecast")}<div><span class="num" style="font-size:20px;font-weight:700">${fmtINR(f.total)}</span><span style="font-size:12px;color:var(--ink-soft)"> likely spent by ${fmtDateShort(f.lastDate)}</span></div>
    ${b > 0 ? `<p style="font-size:12.5px;font-weight:600;margin:6px 0 0;color:${diff > 0 ? "var(--danger)" : "var(--saving)"}">${diff > 0 ? `${fmtINR(diff)} over` : diff < 0 ? `${fmtINR(-diff)} under` : "Right on"} your ${fmtINR(b)} budget</p>` : ""}
    <p style="font-size:11.5px;color:var(--ink-faint);margin:6px 0 0">${parts.join(" + ")}</p></div>`;
}
