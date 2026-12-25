// Balance check: compare an account with its real balance and log what's missing as a dated entry,
// instead of quietly moving the starting balance (which also shifts every past month).

// Balance as of today; entries dated in the future haven't happened yet
function balanceToday(id) {
  const later = DB.txns.filter(t => t.date > todayIso()).reduce((s, t) => s + accountEffects(t).reduce((x, [a, d]) => x + (a === id ? d : 0), 0), 0);
  return round2((accountBalances()[id] || 0) - later);
}
function openBalanceCheck(id) { if (!acctById(id)) return; UI.checkAcct = id; render(); }
function closeBalanceCheck() { UI.checkAcct = null; render(); }
// How far off PennyLog is: + means you have more than it thinks. null = nothing typed yet
function balanceGap() {
  const a = acctById(UI.checkAcct), el = document.getElementById("checkReal");
  if (!a || !el || String(el.value).trim() === "" || !isFinite(Number(el.value))) return null;
  const real = a.credit ? -Number(el.value) : Number(el.value); // for a credit card you type what you owe
  return round2(real - balanceToday(a.id));
}
function updateBalanceGap() {
  const gap = balanceGap(), el = document.getElementById("checkGap"), btn = document.getElementById("checkSave");
  el.textContent = gap === null ? "" : gap === 0 ? "It matches. Nothing is missing." : gap < 0
    ? `${fmtExact(-gap)} is unaccounted for: money went out that isn't logged.`
    : `You have ${fmtExact(gap)} more than logged: money came in that isn't here.`;
  btn.textContent = gap === null || gap === 0 ? "Mark as checked" : gap < 0 ? "Log it as an expense" : "Log it as income";
}
function submitBalanceCheck() {
  const a = acctById(UI.checkAcct), gap = balanceGap(), err = document.getElementById("checkError");
  if (!a) return closeBalanceCheck();
  if (gap === null) { err.textContent = "Enter the real balance."; err.style.display = "block"; return; }
  const snap = takeSnap();
  a.lastChecked = todayIso();
  if (gap !== 0) DB.txns.unshift({ id: uid(), type: gap < 0 ? "expense" : "income", amount: Math.abs(gap), category: "Other", date: todayIso(), note: "Balance adjustment", account: a.id });
  UI.checkAcct = null;
  saveDB(); showToast(gap === 0 ? a.name + " matches" : a.name + " corrected by " + fmtExact(Math.abs(gap)), snap); render();
}
function viewBalanceCheckSheet() {
  const a = acctById(UI.checkAcct); if (!a) return "";
  const now = balanceToday(a.id);
  return `<div class="sheet-backdrop" data-click="closeBalanceCheck()"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shCheck" tabindex="-1" data-enter data-click="">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <p id="shCheck" style="font-size:16px;font-weight:700;margin:0">Check ${esc(a.name)}</p>
      <button data-click="closeBalanceCheck()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close", 18)}</button>
    </div>
    <p style="font-size:13px;margin:0 0 12px">PennyLog says ${a.credit ? "you owe" : "you have"} <strong class="num">${fmtExact(a.credit ? -now : now)}</strong> today.</p>
    <label class="fl" for="checkReal">${a.credit ? "What you really owe (\u20B9)" : "What you really have (\u20B9)"}</label><input id="checkReal" type="number" step="0.01" placeholder="0" data-input="updateBalanceGap()"/>
    <p id="checkGap" role="status" style="font-size:13px;font-weight:600;margin:10px 0 0"></p>
    <p style="font-size:11.5px;color:var(--ink-faint);margin:8px 0 0">Remember what it was? Close this and add those entries instead. An adjustment goes under \u201cOther\u201d and counts in this month's spending or income.</p>
    <p id="checkError" role="alert" style="font-size:12px;color:var(--danger);margin:8px 0 0;display:none"></p>
    <div class="flex-gap" style="margin-top:18px"><button class="btn-ghost" style="flex:1" data-click="closeBalanceCheck()">Cancel</button><button id="checkSave" class="btn-primary" style="flex:1" data-click="submitBalanceCheck()">Mark as checked</button></div>
  </div></div>`;
}
