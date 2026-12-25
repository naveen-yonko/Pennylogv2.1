// The pages: Home, Income, Spend, Savings, History, Goals, About.

/* ==================== tab views ==================== */
function viewHome(stats) {
  const recent = sortTxns(viewTxns()).slice(0,5);
  const topCats = Object.entries(stats.byCat).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const maxCat = topCats.length ? topCats[0][1] : 1;
  const due = dueRecurring(stats.thisMonth);

  let html = `<div class="wide" style="display:flex;gap:8px;margin-bottom:12px">
    <button class="quickbtn" data-click="openForm('income')"><span class="badge" style="background:var(--income-tint);color:var(--income)">${icon('plus',15)}</span>Income</button>
    <button class="quickbtn" data-click="openForm('expense')"><span class="badge" style="background:var(--expense-tint);color:var(--expense)">${icon('expense',15)}</span>Expense</button>
    <button class="quickbtn" data-click="openForm('saving')"><span class="badge" style="background:var(--saving-tint);color:var(--saving)">${icon('sprout',15)}</span>Saving</button>
    <button class="quickbtn" data-click="openWithdraw()"><span class="badge" style="background:var(--withdraw-tint);color:var(--withdraw)">${icon('download',15)}</span>Withdraw</button>
  </div>`;
  html += `<button class="quick-open wide" data-click="openQuickAdd()">${icon('plus',15)}<span>Type \u201cchai 20\u201d or paste a bank message</span></button>`;
  html += newsCard();
  html += `<div class="wide metric-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px">
    ${metricCard("Income this month", stats.monthIncome)}
    ${metricCard("Spent this month", stats.monthExpense, { delta: stats.expenseDelta, deltaGood: "down" })}
    ${metricCard("Saved this month", stats.monthSaving, { delta: stats.savingDelta, deltaGood: "up", note: stats.monthWithdrawn > 0 ? `${fmtINR(stats.monthWithdrawn)} withdrawn` : "" })}
    ${metricCard("Left over", stats.leftover, { highlight: true, note: stats.monthClearance > 0 ? `After clearing ${fmtINR(stats.monthClearance)} from last month` : (stats.openingCarry > 0 ? `Incl. ${fmtINR(stats.openingCarry)} brought forward` : "") })}
  </div>`;
  html += budgetAlertsCard(stats);

  if (due.length) {
    html += `<div class="card" style="border-color:var(--brass-tint);background:var(--brass-tint)">${sectionLabel("Due this month","repeat")}`;
    due.forEach(r => {
      html += `<div class="row" style="border-bottom-color:var(--line-strong);cursor:default">
        <div><p style="font-size:13px;margin:0">${esc(r.category)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">Day ${r.day} \u00b7 ${fmtINR(r.amount)}</p></div>
        <div style="display:flex;gap:6px;flex-shrink:0"><button class="btn-ghost" style="padding:6px 12px;font-size:12px" data-click="skipRecurring('${r.id}')" aria-label="Skip this month">Skip</button>
        <button class="btn-ghost" style="padding:6px 12px;font-size:12px;background:var(--card)" data-click="doLogRecurring('${r.id}')">Log now</button></div>
      </div>`;
    });
    html += `</div>`;
  }


  html += homeAccountsCard(stats);
  html += homeLoansCard(stats);
  html += safeToSpendCard(stats);
  html += forecastCard(stats);
  html += reconcileCard(stats);

  html += `<div class="card">${sectionLabel("6-month trend \u00b7 month-end balance")}${trendChart(stats.months)}</div>`;
  html += incomeSpendCard();

  if (topCats.length) {
    html += `<div class="card">${sectionLabel("Top spending this month")}<div style="display:flex;flex-direction:column;gap:11px">`;
    topCats.forEach(([cat,amt]) => {
      html += `<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span style="color:var(--ink-soft)">${esc(cat)}</span><span class="num" style="font-weight:700">${fmtINR(amt)}</span></div>
        <div class="track"><div class="fill" style="width:${(amt/maxCat)*100}%;background:${(catLook(cat) || {}).color || "var(--ink-soft)"}"></div></div></div>`;
    });
    html += `</div></div>`;
  }

  html += homeGoalsCard(stats);

  html += `<div class="card">${sectionLabel("Recent activity")}`;
  if (!recent.length) html += `<p class="muted">Nothing logged yet — use the buttons above to add your first entry.</p>`;
  else recent.forEach(t => html += txnRow(t, true));
  html += `<button class="btn-ghost" style="width:100%;margin-top:10px;padding:9px;font-size:12.5px" data-click="setTab('history')">View full history</button>`;
  html += `</div>`;

  return html;
}

function homeAccountsCard(stats) {
  const bal = stats.accountBalances;
  let h = `<div class="card">${sectionLabel("Accounts","accounts")}`;
  DB.goals.accounts.forEach(a => {
    const v = bal[a.id] || 0;
    h += `<div style="display:flex;justify-content:space-between;font-size:13px;padding:5px 0"><span>${esc(a.name)}</span><span class="num" style="font-weight:700;color:${v<0?'var(--danger)':'var(--ink)'}">${fmtINR(v)}</span></div>`;
  });
  const negs = DB.goals.accounts.filter(a => !a.credit && (bal[a.id] || 0) < 0).map(a => a.name);
  if (negs.length) h += `<p style="font-size:11.5px;color:var(--danger);margin:8px 0 0">${esc(negs.join(", "))} ${negs.length > 1 ? "are" : "is"} below zero \u2014 something was paid from ${negs.length > 1 ? "them" : "it"} before ${negs.length > 1 ? "they" : "it"} had the money. Use Transfer to move money in, or edit the entry's account.</p>`;
  h += `<div class="flex-gap" style="margin-top:10px"><button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px;display:flex;align-items:center;justify-content:center;gap:6px" data-click="openTransfer()">${icon('transfer',14)} Transfer</button><button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px" data-click="openAccounts()">Manage</button></div></div>`;
  return h;
}

// Shows exactly how "Left over" is built
function reconcileCard(stats) {
  const row = (label, val, sign, color) => `<div style="display:flex;justify-content:space-between;font-size:12.5px;padding:4px 0"><span style="color:var(--ink-soft)">${esc(label)}</span><span class="num" style="font-weight:700;color:${color||'var(--ink)'}">${sign}${fmtINR(Math.abs(val))}</span></div>`;
  const prev = stats.openingFrom ? monthLabel(stats.openingFrom) : monthLabel(monthKeyOffset(-1));
  let h = `<div class="card">${sectionLabel("This month, line by line")}`;
  if (stats.openingCarry !== 0) h += row(stats.openingFrom ? `Brought forward from ${prev}` : "Opening balance", stats.openingCarry, stats.openingCarry < 0 ? "\u2212" : "+", stats.openingCarry < 0 ? "var(--danger)" : "var(--saving)");
  h += row("Income", stats.monthIncome, "+", "var(--income)");
  h += row("Spent", stats.monthExpenseReal, "\u2212", "var(--expense)");
  if (stats.monthClearance > 0) h += row(`Previous balance cleared (${prev})`, stats.monthClearance, "\u2212", "var(--danger)");
  if (stats.monthSavingFromCash) h += row("Moved to savings", stats.monthSavingFromCash, "\u2212", "var(--saving)");
  if (stats.monthWithdrawn) h += row("Withdrawn from savings", stats.monthWithdrawn, "+", "var(--withdraw)");
  if (stats.monthBorrowed) h += row("Borrowed", stats.monthBorrowed, "+", "var(--loan)");
  if (stats.monthRepaid) h += row("Loan principal repaid", stats.monthRepaid, "\u2212", "var(--loan)");
  if (stats.monthLent) h += row("Lent out", stats.monthLent, "\u2212", "var(--loan)");
  if (stats.monthCollected) h += row("Lent money collected", stats.monthCollected, "+", "var(--loan)");
  h += `<div style="display:flex;justify-content:space-between;padding-top:9px;margin-top:6px;border-top:1px solid var(--line);font-size:13px;font-weight:700"><span>Left over</span><span class="num" style="color:${stats.leftover<0?'var(--danger)':'var(--ink)'}">${fmtINR(stats.leftover)}</span></div></div>`;
  return h;
}

// "Safe to spend": what's left after bills you still have to pay this month, spread over the days remaining
function safeToSpend(stats) {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate() + 1;
  const pending = DB.recurring.filter(r => recPending(r, stats.thisMonth));
  const pendingOut = pending.filter(r => r.type === "expense" || (r.type === "saving" && r.source !== "external")).reduce((s,r)=>s+r.amount,0);
  const loanDue = openLoans().reduce((sum, o) => sum + o.s.interestDue, 0); // interest you owe (not interest owed to you)
  const pendingAll = pendingOut + loanDue; // recurring bills + loan interest you already owe
  const safe = round2(stats.leftover - pendingAll);
  return { safe, daysLeft, pendingAll, perDay: Math.max(0, Math.floor(safe / daysLeft)) };
}
function safeToSpendCard(stats) {
  const { safe, daysLeft, pendingAll } = safeToSpend(stats);
  const rate = stats.monthIncome > 0 ? Math.round((stats.monthSavingFromCash / stats.monthIncome) * 100) : null; // saved out of income
  let main;
  if (safe >= 0) main = `<span class="num" style="font-size:20px;font-weight:700">${fmtINR(Math.floor(safe / daysLeft))}</span><span style="font-size:12px;color:var(--ink-soft)"> per day for the next ${daysLeft} day${daysLeft===1?"":"s"}</span>`;
  else if (stats.leftover < 0) main = `<span class="num" style="font-size:20px;font-weight:700;color:var(--danger)">${fmtINR(stats.leftover)}</span><span style="font-size:12px;color:var(--ink-soft)"> \u2014 you're below zero; it will show as "Previous balance" in next month's spending</span>`;
  else main = `<span class="num" style="font-size:20px;font-weight:700;color:var(--danger)">${fmtINR(Math.abs(safe))} short</span><span style="font-size:12px;color:var(--ink-soft)"> \u2014 the bills still due are more than what you have left</span>`;
  const sub = [];
  if (pendingAll > 0) sub.push(`after ${fmtINR(pendingAll)} of bills and loan interest still due`);
  if (rate !== null) sub.push(`savings rate ${rate}%`);
  return `<div class="card">${sectionLabel("Safe to spend")}<div>${main}</div>${sub.length ? `<p style="font-size:11.5px;color:var(--ink-faint);margin:6px 0 0">${sub.join(" \u00b7 ")}</p>` : ""}</div>`;
}

// Months from now until a "YYYY-MM" goal date (inclusive of the current month)
function monthsUntil(ym) {
  if (!ym) return 0;
  const [y, m] = ym.split("-").map(Number);
  const now = new Date();
  return (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth()) + 1;
}
function goalCaption(g) {
  const remaining = Math.max(0, round2(g.target - g.saved));
  if (g.target > 0 && remaining === 0) return "Goal reached";
  if (g.date && g.target > 0) {
    const n = monthsUntil(g.date);
    const label = new Date(g.date + "-01T00:00:00").toLocaleDateString("en-GB", { month: "short", year: "numeric" });
    if (n <= 0) return `${fmtINR(remaining)} still to go \u00b7 target date ${label} has passed`;
    return `${fmtINR(Math.ceil(remaining / n))}/month to reach it by ${label}`;
  }
  return g.target > 0 ? `${fmtINR(remaining)} to go` : "Set a target to track progress";
}
function goalBar(g) {
  const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
  return `<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><span style="color:var(--ink-soft)">${fmtINR(g.saved)}${g.target>0?` of ${fmtINR(g.target)}`:""}</span><span class="num" style="font-weight:700">${g.target>0?Math.round(pct)+"%":""}</span></div>
    <div class="track"><div class="fill" style="width:${pct}%;background:var(--saving)"></div></div>
    <p style="font-size:11.5px;color:var(--ink-faint);margin:6px 0 0">${esc(goalCaption(g))}</p>`;
}
function homeGoalsCard(stats) {
  const goals = stats.goalProgress;
  if (!goals.length) {
    return `<div class="card">${sectionLabel("Savings goals","goals")}<p class="muted" style="margin:0 0 10px">Saving for something specific? Create your own goal \u2014 a race, a gadget, an emergency fund.</p><button class="btn-ghost" style="width:100%;padding:9px;font-size:12.5px" data-click="setTab('goals')">Set up a goal</button></div>`;
  }
  let h = `<div class="card">${sectionLabel("Savings goals","goals")}`;
  goals.forEach((g, i) => { h += `<div style="${i? "margin-top:16px":""}"><p style="font-size:13px;font-weight:700;margin:0 0 8px">${esc(g.name)}</p>${goalBar(g)}</div>`; });
  return h + `</div>`;
}

// Goals tab: add, rename, retarget and delete your own savings goals
function viewGoalList(stats) {
  let h = `<div class="card">${sectionLabel("Your savings goals","goals")}`;
  if (!stats.goalProgress.length && !UI.goalFormOpen) h += `<p class="muted" style="margin:0 0 12px">No goals yet. Add one \u2014 it also becomes a category you can pick when you add a saving.</p>`;
  stats.goalProgress.forEach((g, i) => {
    h += `<div style="${i? "margin-top:16px;padding-top:16px;border-top:1px solid var(--line)":""}">
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
        <input type="text" aria-label="Goal name" value="${esc(g.name)}" data-change="renameGoal('${g.id}', this.value)" style="flex:1;font-weight:700"/>
        <button data-click="deleteGoal('${g.id}')" aria-label="Delete goal" style="border:none;background:none;cursor:pointer;padding:6px;color:var(--ink-faint)">${icon('trash',15)}</button>
      </div>
      <div class="flex-gap" style="margin-bottom:10px">
        <div style="flex:1"><label class="fl" for="goalTarget-${g.id}">Target (\u20B9)</label><input id="goalTarget-${g.id}" type="number" min="0" step="1000" value="${g.target||''}" placeholder="0" data-change="setGoalField('${g.id}','target',this.value)"/></div>
        <div style="flex:1"><label class="fl" for="goalDate-${g.id}">Reach it by (optional)</label><input id="goalDate-${g.id}" type="month" value="${esc(g.date||'')}" data-change="setGoalField('${g.id}','date',this.value)"/></div>
      </div>
      ${goalBar(g)}
    </div>`;
  });
  if (UI.goalFormOpen) {
    h += `<div style="${stats.goalProgress.length? "margin-top:16px;padding-top:16px;border-top:1px solid var(--line)":""}">
      <div style="display:flex;flex-direction:column;gap:10px">
        <div><label class="fl" for="goalName">Goal name</label><input id="goalName" type="text" placeholder="e.g. Hyrox / IRONMAN, New laptop"/></div>
        <div class="flex-gap">
          <div style="flex:1"><label class="fl" for="goalTarget">Target (\u20B9)</label><input id="goalTarget" type="number" min="0" step="1000" placeholder="0"/></div>
          <div style="flex:1"><label class="fl" for="goalDate">Reach it by (optional)</label><input id="goalDate" type="month"/></div>
        </div>
        <p id="goalError" role="alert" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:12px"><button class="btn-ghost" style="flex:1" data-click="closeGoalForm()">Cancel</button><button class="btn-primary" style="flex:1" data-click="submitGoal()">Add goal</button></div>
    </div>`;
  } else {
    h += `<button class="btn-ghost" style="width:100%;margin-top:${stats.goalProgress.length?'16px':'0'};display:flex;align-items:center;justify-content:center;gap:6px" data-click="openGoalForm()">${icon('plus',14)} Add a goal</button>`;
  }
  return h + `</div>`;
}

function quickChips(type) {
  const list = DB.goals.presets.filter(p => p.type === type);
  if (!list.length) return "";
  return `<div class="chips" style="margin:-4px 0 14px">${list.map(p => `<button class="chip" data-click="openForm('${type}','${p.id}')">${esc(p.label)} ${fmtINR(p.amount)}</button>`).join("")}</div>`;
}
function addPageButton(type, label) {
  const meta = TYPE_META[type];
  return `<button class="btn-primary page-add" style="margin-bottom:14px;display:flex;align-items:center;justify-content:center;gap:8px;background:${meta.color}" data-click="openForm('${type}')">${icon('plus',15)} ${esc(label)}</button>`;
}
function scopeChips() {
  const on = (k) => UI.listScope === k ? "on" : "";
  return `<div class="chips"><button class="chip ${on('month')}" aria-pressed="${UI.listScope === 'month'}" data-click="setListScope('month')">This month</button><button class="chip ${on('all')}" aria-pressed="${UI.listScope === 'all'}" data-click="setListScope('all')">All time</button></div>`;
}
function inScope(t) { return UI.listScope === "all" || monthKey(t.date) === once("thisMonth", () => todayIso().slice(0,7)); }

// Long lists show the newest rows first and grow on demand; totals, search, filters and print always use every entry
const ROW_STEP = 200;
function moreButton(label) { return `<button class="btn-ghost" style="width:100%;margin-top:10px;padding:9px;font-size:12.5px" data-click="showMoreRows()">${esc(label)}</button>`; }
function limitedRows(list) {
  const left = list.length - UI.rowLimit;
  return list.slice(0, UI.rowLimit).map(t => txnRow(t, true)).join("") + (left > 0 ? moreButton(`Show older entries (${left} more)`) : "");
}
function showMoreRows() {
  const rows = () => document.querySelectorAll("#histResults .row, #txnList .row"), before = rows().length;
  UI.rowLimit *= 2;
  const box = document.getElementById("histResults");
  if (UI.tab === "history" && box) box.innerHTML = histResultsHtml(); else render();
  focusEl(rows()[before]); // carry on reading from the first new row
}

function viewIncome(stats) {
  const already = DB.txns.some(t=>t.type==="income"&&t.category==="Salary"&&monthKey(t.date)===stats.thisMonth);
  let html = addPageButton("income", "Add income") + quickChips("income");
  html += `<div class="card">${sectionLabel("Monthly salary")}
    <div style="display:flex;gap:8px;align-items:flex-end">
      <div style="flex:1"><label class="fl" for="salaryInput">Amount (\u20B9)</label><input id="salaryInput" type="number" min="0" step="1000" placeholder="0" value="${DB.goals.monthlySalary||''}"/></div>
      <button class="btn-ghost" style="height:40px;padding:0 16px" data-click="saveSalary()">Save</button>
    </div>
    <div style="margin-top:10px"><button class="btn-primary" ${already?'disabled':''} data-click="logSalaryThisMonth()">${already?"Salary already logged this month":"Log this month's salary"}</button></div>
  </div>
  <div class="card">${sectionLabel("Got money another way?")}
    <p class="muted" style="margin:0">Gift from family, cash you found, a refund \u2014 pick the "Gift" category when adding income to keep it separate from your regular earnings.</p>
  </div>`;
  html += scopeChips();
  const incomeTxns = sortTxns(DB.txns.filter(t=>t.type==="income" && inScope(t)));
  html += `<div class="card" id="txnList">`;
  if (!incomeTxns.length) html += `<p class="muted">${UI.listScope==="all" ? "No income logged yet." : "No income logged this month yet."}</p>`;
  else html += limitedRows(incomeTxns);
  html += `</div>`;
  return html;
}

function viewList(type, emptyText) {
  const base = type === "saving" ? DB.txns.filter(t=>t.type==="saving"||t.type==="withdrawal") : viewTxns().filter(t=>t.type===type);
  const list = sortTxns(base.filter(inScope));
  let html = addPageButton(type, type === "saving" ? "Add saving" : "Add expense") + quickChips(type);
  if (type === "saving") {
    html += savingsBreakdown();
    html += `<button class="btn-withdraw" style="margin-bottom:14px;display:flex;align-items:center;justify-content:center;gap:8px" data-click="openWithdraw()">${icon('download',15)} Withdraw from savings to cash</button>`;
  }
  html += scopeChips();
  if (type === "expense") {
    const scopeName = UI.listScope === "all" ? "all time" : "this month", thisM = todayIso().slice(0, 7);
    const inc = DB.txns.filter(t => t.type === "income" && !t.auto && (UI.listScope === "all" || t.date.slice(0, 7) === thisM)).reduce((a, t) => a + t.amount, 0);
    const exp = list.filter(t => t.type === "expense");
    html += needsWantsCard(exp, "Needs vs wants \u00b7 " + scopeName, inc) + untaggedCard(exp) + needsWantsTrendCard();
    html += categoryBreakdownCard(exp, "Where your money went \u00b7 " + scopeName);
  }
  html += `<div class="card" id="txnList">`;
  if (!list.length) html += `<p class="muted">${UI.listScope==="all" ? esc(emptyText) : "Nothing logged this month yet."}</p>`;
  else html += limitedRows(list);
  html += `</div>`;
  return html;
}

// History: month-by-month log with search + filters, each month ends with the balance brought forward
function histActive() { return !!((UI.histQ || "").trim() || UI.histCat || UI.histAcct || UI.histFrom || UI.histTo); }
function histAccountsOf(t) {
  if (t.type === "transfer") return [resolveAcct(t.from), resolveAcct(t.to)];
  if (t.type === "saving" && t.source === "external") return [];
  return [resolveAcct(t.account)];
}
function histMatch(t) {
  const f = UI.histFilter;
  const typeOk = f === "all" || (f === "saving" ? (t.type === "saving" || t.type === "withdrawal") : f === "loan" ? (t.type === "borrow" || t.type === "repay" || t.type === "lend" || t.type === "collect" || !!t.loanId) : t.type === f);
  if (!typeOk) return false;
  if (UI.histCat && t.category !== UI.histCat) return false;
  if (UI.histAcct && !histAccountsOf(t).includes(UI.histAcct)) return false;
  if (UI.histFrom && t.date < UI.histFrom) return false;
  if (UI.histTo && t.date > UI.histTo) return false;
  const q = (UI.histQ || "").trim().toLowerCase().replace(/[\u20B9,]/g, "");
  if (q) {
    const hay = [titleOf(t), t.category, t.note, String(t.amount)].concat(histAccountsOf(t).map(acctName)).join(" ").toLowerCase();
    if (!q.split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
function histSummary(rows) {
  let inn = 0, out = 0, count = 0;
  rows.forEach(t => { if (t.auto) return; count++; const e = cashEffect(t); if (e > 0) inn += e; else out -= e; });
  return { count, inn: round2(inn), out: round2(out) };
}
function histResultsHtml() {
  const ledger = buildLedger();
  const filtering = UI.histFilter !== "all" || histActive();
  let html = "";
  if (filtering) {
    const sum = histSummary(ledger.flatMap(m => m.txns.filter(histMatch)));
    html += `<div class="card" style="padding:12px 14px"><p style="font-size:12.5px;margin:0;color:var(--ink-soft)"><strong style="color:var(--ink)">${sum.count}</strong> ${sum.count === 1 ? "entry" : "entries"} \u00b7 Money in <span class="num" style="font-weight:700;color:var(--saving)">${fmtINR(sum.inn)}</span> \u00b7 Money out <span class="num" style="font-weight:700;color:var(--expense)">${fmtINR(sum.out)}</span></p></div>`;
    if (!sum.count) html += `<div class="card"><p class="muted" style="margin:0">No entries match these filters.</p></div>`;
  }
  let shown = 0, hiddenMonths = 0, hiddenRows = 0; // whole months only, so each one still adds up
  ledger.forEach(m => {
    const rows = m.txns.filter(histMatch);
    if (filtering && !rows.length) return;
    if (shown >= UI.rowLimit) { hiddenMonths++; hiddenRows += rows.length; return; }
    shown += rows.length;
    html += `<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px">
        <p style="font-size:14px;font-weight:700;margin:0">${esc(monthLong(m.key))}</p>
        ${filtering ? `<p style="font-size:11px;color:var(--ink-soft);margin:0">${rows.length} ${rows.length === 1 ? "entry" : "entries"}</p>` : `<p style="font-size:11px;color:var(--ink-soft);margin:0">Closing <span class="num" style="font-weight:700;color:${m.closing<0?'var(--danger)':'var(--ink)'}">${fmtINR(m.closing)}</span></p>`}
      </div>
      ${filtering ? "" : `<p style="font-size:11px;color:var(--ink-faint);margin:0 0 8px">${m.carry!==0?`${m.prevKey?"Brought fwd":"Opening"} ${fmtINR(m.carry)} \u00b7 `:""}In ${fmtINR(m.income + m.withdrawn + m.borrowed + m.collected)} \u00b7 Out ${fmtINR(m.spent + m.saved + m.repaid + m.lent)}</p>`}`;
    if (!rows.length) html += `<p class="muted" style="margin:6px 0">Nothing logged.</p>`;
    rows.forEach(t => html += txnRow(t, true));
    if (!filtering && m.carry !== 0) {
      const neg = m.carry < 0;
      html += `<div class="row" style="cursor:default;background:var(--brass-tint);margin:6px -8px 0;padding:11px 8px;border-radius:10px;border-bottom:none;width:auto">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;flex:1">
          <span class="icon-badge" style="background:var(--card);color:var(--brass)">${icon('repeat',15)}</span>
          <div style="min-width:0;text-align:left">
            <p style="font-size:13.5px;margin:0;color:var(--ink)">${m.prevKey ? "Balance brought forward" : "Opening balance"}</p>
            <p style="font-size:11.5px;color:var(--ink-soft);margin:0">${m.prevKey ? "From " + esc(monthLabel(m.prevKey)) : "Starting balance of your accounts"}</p>
          </div>
        </div>
        <span class="num" style="font-size:13.5px;font-weight:700;color:${neg?'var(--danger)':'var(--saving)'};flex-shrink:0">${neg?"":"+"}${fmtINR(m.carry)}</span>
      </div>`;
    }
    html += `</div>`;
  });
  if (hiddenMonths) html += `<div style="margin-bottom:14px">${moreButton(`Show older months (${hiddenMonths} more, ${hiddenRows} ${hiddenRows === 1 ? "entry" : "entries"})`)}</div>`;
  return html;
}
function viewHistory() {
  const f = UI.histFilter;
  const chip = (k, label) => `<button class="chip ${f===k?'on':''}" aria-pressed="${f===k}" data-click="setHistFilter('${k}')">${label}</button>`;
  const cats = [...new Set(DB.txns.map(t => t.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const opt = (v, label, sel) => `<option value="${esc(v)}" ${sel ? "selected" : ""}>${esc(label)}</option>`;
  let html = `<button class="btn-ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-bottom:12px" data-click="openReview()">${icon('history',15)} Year in review</button>`;
  html += `<div class="chips">${chip('all','All')}${chip('income','Income')}${chip('expense','Spend')}${chip('saving','Savings')}${chip('transfer','Transfers')}${chip('loan','Loans')}</div>`;
  html += `<div class="card" style="padding:12px">
    <input id="histQ" aria-label="Search entries" type="search" placeholder="Search note, category, amount\u2026" value="${esc(UI.histQ)}" data-input="onHistFilter()" style="margin-bottom:8px"/>
    <div class="flex-gap" style="margin-bottom:8px">
      <select id="histCat" aria-label="Category" data-change="onHistFilter()" style="flex:1;min-width:0"><option value="">All categories</option>${cats.map(c => opt(c, c, UI.histCat === c)).join("")}</select>
      <select id="histAcct" aria-label="Account" data-change="onHistFilter()" style="flex:1;min-width:0"><option value="">All accounts</option>${DB.goals.accounts.map(a => opt(a.id, a.name, UI.histAcct === a.id)).join("")}</select>
    </div>
    <div class="flex-gap">
      <div style="flex:1;min-width:0"><label class="fl" for="histFrom">From</label><input id="histFrom" type="date" value="${esc(UI.histFrom)}" data-change="onHistFilter()"/></div>
      <div style="flex:1;min-width:0"><label class="fl" for="histTo">To</label><input id="histTo" type="date" value="${esc(UI.histTo)}" data-change="onHistFilter()"/></div>
    </div>
    <div class="flex-gap" style="margin-top:10px">
      <button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px" data-click="clearHistFilters()">Clear filters</button>
      <button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px" data-click="printStatement()">Print / save PDF</button>
    </div>
  </div>
  <div id="histResults" role="region" aria-label="Entries">${histResultsHtml()}</div>`;
  return html;
}
function readHistInputs() {
  const g = (id) => { const el = document.getElementById(id); return el && el.value != null ? el.value : ""; };
  UI.histQ = g("histQ"); UI.histCat = g("histCat"); UI.histAcct = g("histAcct"); UI.histFrom = g("histFrom"); UI.histTo = g("histTo");
}
// typing must not rebuild the whole page (it would drop the keyboard), so only the results are redrawn
function onHistFilter() { readHistInputs(); UI.rowLimit = ROW_STEP; const box = document.getElementById("histResults"); if (box) box.innerHTML = histResultsHtml(); }
function clearHistFilters() { UI.histQ = ""; UI.histCat = ""; UI.histAcct = ""; UI.histFrom = ""; UI.histTo = ""; UI.histFilter = "all"; UI.rowLimit = ROW_STEP; render(); }
function fmtDateFull(iso) { return iso.split("-").reverse().join("/"); }
function histFilterText() {
  const names = { income: "Income", expense: "Spend", saving: "Savings", transfer: "Transfers", loan: "Loans" };
  const p = [];
  if (UI.histFilter !== "all") p.push("Type: " + names[UI.histFilter]);
  if (UI.histCat) p.push("Category: " + UI.histCat);
  if (UI.histAcct) p.push("Account: " + acctName(UI.histAcct));
  if (UI.histFrom || UI.histTo) p.push("Dates: " + (UI.histFrom ? fmtDateFull(UI.histFrom) : "start") + " to " + (UI.histTo ? fmtDateFull(UI.histTo) : "today"));
  if ((UI.histQ || "").trim()) p.push("Search: " + UI.histQ.trim());
  return p.length ? p.join(" \u00b7 ") : "All entries";
}
// Printable statement of whatever History currently shows (use the browser's Print > Save as PDF)
function statementHtml() {
  const rows = buildLedger().flatMap(m => m.txns.filter(histMatch)).filter(t => !t.auto);
  rows.sort((a, b) => a.date.localeCompare(b.date));
  const sum = histSummary(rows);
  let body = "";
  rows.forEach(t => {
    const e = cashEffect(t);
    body += `<tr><td>${fmtDateFull(t.date)}</td><td>${esc(titleOf(t))}${t.note ? `<br/><small>${esc(t.note)}</small>` : ""}</td><td>${esc(histAccountsOf(t).map(acctName).join(" \u2192 ") || "\u2014")}</td><td class="r">${e > 0 ? fmtINR(e) : ""}</td><td class="r">${e < 0 ? fmtINR(-e) : ""}</td><td class="r">${e === 0 ? fmtINR(t.amount) : ""}</td></tr>`;
  });
  return `<div class="stmt"><h1>PennyLog statement</h1>
    <p>${esc(AUTH.user && AUTH.user.email ? AUTH.user.email : "")} \u00b7 generated ${fmtDateFull(todayIso())}</p>
    <p>${esc(histFilterText())}</p>
    <table><thead><tr><th>Date</th><th>Details</th><th>Account</th><th class="r">In</th><th class="r">Out</th><th class="r">No cash change</th></tr></thead>
    <tbody>${body}</tbody>
    <tfoot><tr><td colspan="3"><strong>${sum.count} ${sum.count === 1 ? "entry" : "entries"}</strong></td><td class="r"><strong>${fmtINR(sum.inn)}</strong></td><td class="r"><strong>${fmtINR(sum.out)}</strong></td><td></td></tr></tfoot></table>
    <p class="small">"No cash change" covers transfers between your own accounts and savings from outside income. Automatic "Previous balance" rows are not listed.</p></div>`;
}
function printStatement() {
  readHistInputs();
  const html = statementHtml();
  if (!histSummary(buildLedger().flatMap(m => m.txns.filter(histMatch))).count) { alert("Nothing to print for these filters."); return; }
  const area = document.getElementById("printArea");
  if (area) area.innerHTML = html;
  if (typeof window.print === "function") window.print();
}

function savingsBreakdown() {
  const stats = computeStats();
  const totalRaw = stats.totalSavingFromCash + stats.totalSavingExternal;
  if (totalRaw === 0 && stats.totalWithdrawn === 0) return "";
  const pct = totalRaw > 0 ? (stats.totalSavingFromCash / totalRaw) * 100 : 0;
  return `<div class="card">${sectionLabel("Where your savings came from")}
    <div class="track" style="display:flex;margin-bottom:10px">
      <div style="width:${pct}%;background:var(--saving);height:6px"></div>
      <div style="width:${100-pct}%;background:var(--brass);height:6px"></div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:12px">
      <div>
        <p style="font-size:11px;color:var(--ink-soft);margin:0 0 2px"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--saving);margin-right:5px"></span>From cash in hand</p>
        <p class="num" style="font-size:15px;font-weight:700;margin:0">${fmtINR(stats.totalSavingFromCash)}</p>
      </div>
      <div style="text-align:right">
        <p style="font-size:11px;color:var(--ink-soft);margin:0 0 2px">Outside income<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--brass);margin-left:5px"></span></p>
        <p class="num" style="font-size:15px;font-weight:700;margin:0">${fmtINR(stats.totalSavingExternal)}</p>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:1px solid var(--line)">
      <p style="font-size:12px;color:var(--ink-soft);margin:0">Net saved right now</p>
      <p class="num" style="font-size:14px;font-weight:700;margin:0">${fmtINR(stats.totalSaving)}</p>
    </div>
    ${stats.totalWithdrawn > 0 ? `<div style="display:flex;justify-content:space-between;margin-top:4px">
      <p style="font-size:11.5px;color:var(--withdraw);margin:0">Withdrawn back to cash</p>
      <p class="num" style="font-size:12.5px;font-weight:700;margin:0;color:var(--withdraw)">${fmtINR(stats.totalWithdrawn)}</p>
    </div>` : ""}
  </div>`;
}

function viewGoals(stats) {
  let html = overallBudgetCard(stats) + `<div class="card">${sectionLabel("Monthly budget by category")}<div style="display:flex;flex-direction:column;gap:12px">`;
  expenseCategories().forEach((cat, ci) => {
    const spent = stats.byCat[cat] || 0;
    const budget = budgetFor(cat);
    const pct = budget>0 ? Math.min(100,(spent/budget)*100) : 0;
    html += `<div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px">
        <span style="font-size:13px">${esc(cat)}</span>
        <input type="number" min="0" step="100" placeholder="0" value="${budget||''}" aria-label="Monthly budget for ${esc(cat)} (\u20B9)" data-budget-cat="${esc(cat)}" style="width:92px;height:30px;font-size:12.5px;padding:0 8px" data-change="onBudgetChange(${ci}, this.value)"/>
      </div>
      ${budget>0 ? `<div class="track"><div class="fill" style="width:${pct}%;background:${pct>=100?'var(--danger)':'var(--saving)'}"></div></div>
      <p style="font-size:11px;color:var(--ink-faint);margin:4px 0 0">${fmtINR(spent)} of ${fmtINR(budget)} spent this month</p>` : ""}
    </div>`;
  });
  html += `</div></div>`;

  html += viewGoalList(stats);

  const pct80c = Math.min(100, (stats.tax80c/TAX_80C_LIMIT)*100);
  html += `<div class="card">${sectionLabel(`80C tax saving \u00b7 ${stats.fy.label}`, "shield")}
    <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><span style="color:var(--ink-soft)">${fmtINR(stats.tax80c)} of ${fmtINR(TAX_80C_LIMIT)} limit</span><span class="num" style="font-weight:700">${Math.round(pct80c)}%</span></div>
    <div class="track"><div class="fill" style="width:${pct80c}%;background:var(--brass)"></div></div>
    <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Counts PPF and ELSS entries logged as savings this financial year, minus any withdrawn back out. A rough guide, not tax advice.</p>
  </div>`;

  html += viewRecurring(stats.thisMonth);
  html += viewCategoriesCard();
  html += viewPresetsCard();

  html += `<button class="btn-ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-bottom:14px" data-click="exportCsv()">${icon('download',15)} Export all data (CSV)</button>`;
  html += `<button class="btn-ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-bottom:14px" data-click="pickFile('csvFile')">${icon('download',15)} Import bank statement (CSV)</button><input id="csvFile" type="file" accept=".csv,text/csv,text/plain" style="display:none" data-change="onCsvInput(this)"/>`;

  html += viewDataCard();
  html += viewAccountCard();
  return html;
}

function viewDataCard() {
  return `<div class="card">${sectionLabel("Backup & reset","download")}
    <p class="muted" style="margin:0 0 12px">Keep a copy of everything, or start over from a clean slate.</p>
    <div class="flex-gap" style="margin-bottom:10px">
      <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" data-click="exportBackup()">Download backup</button>
      <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" data-click="pickFile('restoreFile')">Restore backup</button>
      <input id="restoreFile" type="file" accept=".json,application/json" style="display:none" data-change="onRestoreFile(this)"/>
    </div>
    <button class="btn-ghost" style="width:100%;color:var(--danger);border-color:var(--danger);font-size:13px;padding:10px" data-click="clearAllData()">Clear all data</button>
    <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Deletes every entry, loan, account, goal and setting on all your devices. Download a backup first.</p>
  </div>`;
}

function viewAccountCard() {
  if (!AUTH.user) return "";
  const syncText = AUTH.syncState === "synced" ? "Synced across your devices" : AUTH.syncState === "toobig" ? "Your ledger is too big to sync. Changes are saved on this device only." : AUTH.syncState === "error" ? "Can't sync right now. Changes are saved here and will be sent later." : syncLabel();
  const dotColor = AUTH.syncState === "synced" ? "var(--saving)" : AUTH.syncState === "error" ? "var(--danger)" : "var(--brass)";
  return `<div class="card">${sectionLabel("Account","user")}
    <p style="font-size:13px;margin:0 0 4px">${esc(AUTH.user.email)}</p>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 12px;display:flex;align-items:center;gap:6px"><span style="width:6px;height:6px;border-radius:50%;background:${dotColor};display:inline-block"></span>${esc(syncText)}</p>
    <button class="btn-ghost" style="width:100%" data-click="doSignOut()">Sign out</button>
  </div>`;
}

function viewCategoriesCard() {
  const type = UI.catTab;
  const list = type === "income" ? DB.goals.incomeCats : DB.goals.expenseCats;
  const chip = (k, label) => `<button class="chip ${type===k?'on':''}" aria-pressed="${type===k}" data-click="setCatTab('${k}')">${label}</button>`;
  let h = `<div class="card">${sectionLabel("Categories","tag")}<div class="chips" style="margin-bottom:10px">${chip('expense','Expense')}${chip('income','Income')}</div>`;
  list.forEach((c, i) => {
    const locked = LOCKED_CATS[type].includes(c);
    h += `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
      <input type="text" aria-label="Category name" value="${esc(c)}" ${locked?'disabled':''} data-change="renameCategory('${type}', ${i}, this.value)" style="flex:1"/>
      ${locked ? `<span class="pill" style="background:var(--line);color:var(--ink-soft)">Built in</span>` : `<button data-click="deleteCategory('${type}', ${i})" aria-label="Delete category" style="border:none;background:none;cursor:pointer;padding:6px;color:var(--ink-faint)">${icon('trash',15)}</button>`}
    </div>`;
  });
  h += `<div style="display:flex;gap:8px;margin-top:12px"><input id="newCatName" aria-label="New ${type} category" type="text" placeholder="New ${type} category" style="flex:1"/><button class="btn-ghost" style="padding:0 16px;height:40px" data-click="addCategory()">Add</button></div></div>`;
  return h;
}

function viewPresetsCard() {
  let h = `<div class="card">${sectionLabel("Quick add presets","bolt")}`;
  if (!DB.goals.presets.length && !UI.presetFormOpen) h += `<p class="muted" style="margin:0 0 12px">Save the things you log every day (tea, bus, lunch) as one-tap presets.</p>`;
  DB.goals.presets.forEach(p => {
    const meta = TYPE_META[p.type];
    h += `<div class="row" style="cursor:default"><div><p style="font-size:13px;margin:0">${esc(p.label)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">${esc(meta.label)} \u00b7 ${esc(p.category)}</p></div>
      <div style="display:flex;align-items:center;gap:10px"><span class="num" style="font-weight:700;font-size:13px;color:${meta.color}">${fmtINR(p.amount)}</span>
      <button data-click="editPreset('${p.id}')" aria-label="Edit preset" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('edit',14)}</button>
      <button data-click="deletePreset('${p.id}')" aria-label="Delete preset" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('trash',14)}</button></div></div>`;
  });
  if (UI.presetFormOpen) {
    const ep = UI.editingPresetId ? DB.goals.presets.find(x => x.id === UI.editingPresetId) : null;
    const ptype = ep ? ep.type : "expense";
    h += `<div style="margin-top:12px;padding-top:12px;${DB.goals.presets.length?'border-top:1px solid var(--line)':''}">
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="flex-gap">
          <div style="flex:1"><label class="fl" for="presetLabel">Name</label><input id="presetLabel" type="text" placeholder="e.g. Tea" value="${ep ? esc(ep.label) : ""}"/></div>
          <div style="width:96px"><label class="fl" for="presetAmount">Amount (\u20B9)</label><input id="presetAmount" type="number" min="0" placeholder="0" value="${ep ? ep.amount : ""}"/></div>
        </div>
        <div class="flex-gap">
          <div style="flex:1"><label class="fl" for="presetType">Type</label><select id="presetType" data-change="refreshPresetCats()"><option value="expense" ${ptype==="expense"?"selected":""}>Expense</option><option value="income" ${ptype==="income"?"selected":""}>Income</option><option value="saving" ${ptype==="saving"?"selected":""}>Saving</option></select></div>
          <div style="flex:1"><label class="fl" for="presetCategory">Category</label><select id="presetCategory">${catsFor(ptype).map(c=>`<option value="${esc(c)}" ${ep && ep.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
        </div>
        <div><label class="fl" for="presetKind">Need or want? (for expenses)</label><select id="presetKind"><option value="">Not set</option><option value="need" ${ep && ep.kind==="need"?"selected":""}>Need</option><option value="want" ${ep && ep.kind==="want"?"selected":""}>Want</option></select></div>
        <p id="presetError" role="alert" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:12px"><button class="btn-ghost" style="flex:1" data-click="closePresetForm()">Cancel</button><button class="btn-primary" style="flex:1" data-click="submitPreset()">${ep ? "Save changes" : "Add preset"}</button></div>
    </div>`;
  } else {
    h += `<button class="btn-ghost" style="width:100%;margin-top:${DB.goals.presets.length?'12px':'0'};display:flex;align-items:center;justify-content:center;gap:6px" data-click="openPresetForm()">${icon('plus',14)} Add a preset</button>`;
  }
  return h + `</div>`;
}

function viewRecurring(thisMonth) {
  let html = `<div class="card">${sectionLabel("Recurring bills, SIPs & income","repeat")}`;
  if (!DB.recurring.length && !UI.recurringOpen) html += `<p class="muted" style="margin:0 0 12px">Add rent, subscriptions, monthly SIPs or your salary so they show up as "due" each month.</p>`;
  const out = recurringMonthlyOut();
  if (out.total > 0) html += `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:6px"><span style="font-size:12.5px;color:var(--ink-soft)">Goes out every month${out.bills > 0 && out.savings > 0 ? ` (${fmtINR(out.bills)} bills, ${fmtINR(out.savings)} savings)` : ""}</span><span class="num" style="font-size:15px;font-weight:700">${fmtINR(out.total)}</span></div>`;
  DB.recurring.forEach(r => {
    const logged = r.lastLoggedMonth === thisMonth;
    const skipped = !logged && recSkipped(r, thisMonth);
    const meta = TYPE_META[r.type];
    html += `<div class="row" style="cursor:default">
      <div><p style="font-size:13px;margin:0">${esc(r.category)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">Day ${r.day} of every month \u00b7 <span class="num" style="font-weight:700;color:${meta.color}">${fmtINR(r.amount)}</span>${r.autoLog ? " \u00b7 logs automatically" : ""}</p></div>
      <div style="display:flex;align-items:center;gap:10px">
        ${skipped ? `<button class="btn-ghost" style="padding:4px 10px;font-size:11.5px" data-click="unskipRecurring('${r.id}')">Undo skip</button>` : ""}
        <span class="pill" style="background:${logged?'var(--saving-tint)':skipped?'var(--tint-neutral)':'var(--brass-tint)'};color:${logged?'var(--saving)':skipped?'var(--ink-soft)':'var(--brass)'}">${logged?"Logged":skipped?"Skipped":"Pending"}</span>
        <button data-click="editRecurring('${r.id}')" aria-label="Edit" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('edit',14)}</button>
        <button data-click="doDeleteRecurring('${r.id}')" aria-label="Delete" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('trash',14)}</button>
      </div>
    </div>`;
  });

  if (UI.recurringOpen) {
    const er = UI.editingRecId ? DB.recurring.find(x => x.id === UI.editingRecId) : null;
    html += `<div style="margin-top:${DB.recurring.length?'12px':'0'};padding-top:${DB.recurring.length?'12px':'0'};${DB.recurring.length?'border-top:1px solid var(--line)':''}">
      <div class="flex-gap" style="margin-bottom:10px">
        <button class="tabbtn ${UI.recFormType==='expense'?'on':''}" aria-pressed="${UI.recFormType==='expense'}" style="${UI.recFormType==='expense'?'background:var(--expense-tint);color:var(--expense)':''}" data-click="setRecFormType('expense')">Expense</button>
        <button class="tabbtn ${UI.recFormType==='income'?'on':''}" aria-pressed="${UI.recFormType==='income'}" style="${UI.recFormType==='income'?'background:var(--income-tint);color:var(--income)':''}" data-click="setRecFormType('income')">Income</button>
        <button class="tabbtn ${UI.recFormType==='saving'?'on':''}" aria-pressed="${UI.recFormType==='saving'}" style="${UI.recFormType==='saving'?'background:var(--saving-tint);color:var(--saving)':''}" data-click="setRecFormType('saving')">Saving</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="flex-gap">
          <div style="flex:1"><label class="fl" for="recAmount">Amount (\u20B9)</label><input id="recAmount" type="number" min="0" step="100" placeholder="0" value="${er ? er.amount : ""}"/></div>
          <div style="width:84px"><label class="fl" for="recDay">Day</label><input id="recDay" type="number" min="1" max="31" value="${er ? er.day : 1}"/></div>
        </div>
        <div><label class="fl" for="recCategory">Category</label><select id="recCategory">${catsFor(UI.recFormType||'expense').map(c=>`<option value="${esc(c)}" ${er && er.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
        ${UI.recFormType === "saving" ? `<div><label class="fl" id="recSourceLabel">Where does this come from?</label>
          <div class="flex-gap" role="group" aria-labelledby="recSourceLabel">
            <button type="button" class="srcbtn ${UI.recSource!=='external'?'on-income':''}" aria-pressed="${UI.recSource!=='external'}" data-click="setRecSource('income')">From cash in hand</button>
            <button type="button" class="srcbtn ${UI.recSource==='external'?'on-external':''}" aria-pressed="${UI.recSource==='external'}" data-click="setRecSource('external')">Outside income</button>
          </div></div>` : ""}
        ${(UI.recFormType !== "saving" || UI.recSource !== "external") ? `<div><label class="fl" for="recAccount">${UI.recFormType === "income" ? "Goes into" : "Paid from"}</label><select id="recAccount">${accountOptions(er && er.account ? er.account : DB.goals.defaultAccount)}</select></div>` : ""}
        <div><label class="fl" for="recNote">Note (optional)</label><input id="recNote" type="text" placeholder="e.g. house rent, Nifty 50 SIP, monthly salary" value="${er ? esc(er.note || "") : ""}"/></div>
        ${UI.recFormType === "income" || UI.recFormType === "saving" ? "" : `<div><label class="fl" for="recKind">Need or want?</label><select id="recKind"><option value="">Not set</option><option value="need" ${er && er.kind==="need"?"selected":""}>Need</option><option value="want" ${er && er.kind==="want"?"selected":""}>Want</option></select></div>`}
        <label style="display:flex;gap:8px;align-items:center;font-size:12.5px"><input id="recAuto" type="checkbox" ${er && er.autoLog ? "checked" : ""}/> Log automatically on the due day</label>
        <p style="font-size:11px;color:var(--ink-faint);margin:-4px 0 0">Entries are added when you open the app, dated on the due day. Starts from the day you turn this on.</p>
        <p id="recError" role="alert" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:12px">
        <button class="btn-ghost" style="flex:1" data-click="closeRecurringForm()">Cancel</button>
        <button class="btn-primary" style="flex:1" data-click="submitRecurring()">${er ? "Save changes" : "Add recurring"}</button>
      </div>
    </div>`;
  } else {
    html += `<button class="btn-ghost" style="width:100%;margin-top:${DB.recurring.length?'12px':'0'};display:flex;align-items:center;justify-content:center;gap:6px" data-click="openRecurringForm()">${icon('plus',14)} Add recurring bill or SIP</button>`;
  }
  html += `</div>`;
  return html;
}

function viewAbout() {
  return `<div class="card" style="text-align:center;padding:28px 20px">
      <img src="icons/icon-192.png" class="about-logo" style="margin:0 auto 14px" alt="PennyLog"/>
      <p style="font-family:Georgia,serif;font-size:19px;font-weight:700;margin:0 0 4px">PennyLog</p>
      <p class="muted" style="margin:0">Version ${APP_VERSION} &middot; a personal expense, savings &amp; loan tracker</p>
      <button class="btn-ghost" style="margin-top:14px;padding:9px 16px;font-size:13px" data-click="checkUpdateTapped()">Check for updates</button>
      <p id="updateMsg" role="status" class="muted" style="margin:8px 0 0"></p>
    </div>
    <div class="card">
      ${sectionLabel("Support")}
      <a class="about-link" href="${GITHUB_REPO}/issues/new" target="_blank" rel="noopener">
        <span style="display:flex;align-items:center;gap:10px">${icon('bug',16)} Report a bug</span>
        <span class="chev">${icon('chevron',14)}</span>
      </a>
      <a class="about-link" href="mailto:${CONTACT_EMAIL}">
        <span style="display:flex;align-items:center;gap:10px">${icon('mail',16)} Contact developer</span>
        <span class="chev">${icon('chevron',14)}</span>
      </a>
      <a class="about-link" href="${GITHUB_REPO}" target="_blank" rel="noopener">
        <span style="display:flex;align-items:center;gap:10px">${icon('repeat',16)} View source on GitHub</span>
        <span class="chev">${icon('chevron',14)}</span>
      </a>
    </div>
    ${viewAppearanceCard()}
    ${AUTH.user ? viewSecurityCard() : ""}
    ${AUTH.user ? `<div class="card">
      ${sectionLabel("Account & device","user")}
      <p style="font-size:13px;margin:0 0 12px;word-break:break-all">${esc(AUTH.user.email || "")}</p>
      <button class="btn-ghost" style="width:100%;margin-bottom:10px" data-click="doSignOut()">Sign out</button>
      <button class="btn-ghost" style="width:100%" data-click="resetThisDevice()">Reset this device</button>
      <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 12px">Signs you out and clears everything stored on this device, like clearing app data, so the app starts fresh. Your cloud data is safe and returns when you sign in again.</p>
      <button class="btn-ghost" style="width:100%;color:var(--danger);border-color:var(--danger)" data-click="clearAllData()">Erase all my data</button>
      <button class="btn-ghost" style="width:100%;color:var(--danger);margin-top:8px" data-click="deleteMyAccount()">Delete my account</button>
      <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Permanently deletes your data from the cloud and every device. Download a backup first (Goals tab).</p>
    </div>` : ""}
    <div class="card">
      ${sectionLabel("What each tab tracks")}
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.7;margin:0">
        <strong style="color:var(--ink)">Home</strong> — your accounts, what you can safely spend, and this month line by line. Tap Manage to check a balance that looks wrong.<br/>
        <strong style="color:var(--ink)">Income / Spend</strong> — everything coming in and going out, with presets. Type \u201cchai 20 yesterday\u201d or paste a bank message to fill the form, and split a bill with people or across categories.<br/>
        <strong style="color:var(--ink)">Savings</strong> — SIPs, PPF, ELSS and your own goals, with a withdraw-back option.<br/>
        <strong style="color:var(--ink)">Loans</strong> — money you borrowed or lent, interest, repayments, and when you can close a loan.<br/>
        <strong style="color:var(--ink)">History</strong> — a month-by-month log with balances carried forward.<br/>
        <strong style="color:var(--ink)">Goals</strong> — budgets, savings goals, 80C progress, recurring bills, categories and export.
      </p>
    </div>`;
}
