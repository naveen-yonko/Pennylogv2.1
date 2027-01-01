// Money maths: stats, month-by-month ledger, adding and changing entries, recurring items.

/* ==================== derived stats ==================== */
function computeStats() { return once("stats", makeStats); }
function makeStats() {
  const txns = DB.txns;
  const thisMonth = todayIso().slice(0, 7);
  const lastMonthKey = monthKeyOffset(-1);
  const ledger = buildLedger();
  const curM = ledger.find(m => m.key === thisMonth) || { carry: 0, clearance: 0, opening: 0 };
  const lastM = ledger.find(m => m.key === lastMonthKey);
  const fy = fyRange();
  const dayKeys = [], dayNet = {};
  for (let i=13;i>=0;i--) { const d = new Date(); d.setDate(d.getDate()-i); const iso = localIso(d); dayKeys.push(iso); dayNet[iso] = 0; }
  const monthKeys = [];
  for (let i=5;i>=0;i--) monthKeys.push(monthKeyOffset(-i));
  const netUpTo = monthKeys.map(() => 0); // cash moved up to and including each month

  // One pass over the entries (the order of the additions matters: it keeps the paise identical everywhere)
  const zero = () => ({ income: 0, expense: 0, saving: 0, withdrawal: 0, borrow: 0, repay: 0, lend: 0, collect: 0 });
  const all = zero(), month = zero();
  let totalSavingFromCash = 0, monthSavingFromCash = 0, lastMonthSaving = 0, netCash = 0, tax80cIn = 0, tax80cOut = 0;
  const byCat = Object.create(null), netByCategory = Object.create(null), withdrawals = []; // netByCategory: all-time saved minus withdrawn, per category
  txns.forEach(t => {
    const key = monthKey(t.date), cash = cashEffect(t), fromCash = t.type === "saving" && t.source !== "external";
    all[t.type] += t.amount;
    netCash += cash;
    if (t.date in dayNet) dayNet[t.date] += cash;
    for (let i = monthKeys.length - 1; i >= 0 && key <= monthKeys[i]; i--) netUpTo[i] += cash;
    if (fromCash) totalSavingFromCash += t.amount;
    if (key === thisMonth) {
      month[t.type] += t.amount;
      if (fromCash) monthSavingFromCash += t.amount;
      if (t.type === "expense") byCat[t.category] = (byCat[t.category]||0) + t.amount;
    } else if (key === lastMonthKey && t.type === "saving") lastMonthSaving += t.amount;
    if (t.type === "saving") netByCategory[t.category] = (netByCategory[t.category]||0) + t.amount;
    else if (t.type === "withdrawal") withdrawals.push(t);
    if ((t.type === "saving" || t.type === "withdrawal") && (t.category === "PPF" || t.category === "ELSS") && inRange(t.date, fy)) {
      if (t.type === "saving") tax80cIn += t.amount; else tax80cOut += t.amount;
    }
  });
  withdrawals.forEach(t => { netByCategory[t.category] = (netByCategory[t.category]||0) - t.amount; });

  const totalIncome = all.income;
  const totalSavingRaw = all.saving;
  const totalSavingExternal = totalSavingRaw - totalSavingFromCash;
  const totalWithdrawn = all.withdrawal;
  const totalSaving = totalSavingRaw - totalWithdrawn; // net currently saved
  const cashInHand = round2(openingTotal() + netCash);

  const monthIncome = month.income;
  const monthExpenseReal = month.expense;
  const monthClearance = curM.clearance;
  const monthExpense = monthExpenseReal + monthClearance; // what you "spent" this month, shortfall included
  const monthWithdrawn = month.withdrawal;
  const monthSaving = month.saving; // saved this month; withdrawals are shown separately
  const monthBorrowed = month.borrow, monthRepaid = month.repay, monthLent = month.lend, monthCollected = month.collect;
  // Left over = carried-forward surplus + income - spent (incl. shortfall cleared) - saved + withdrawn
  const openingBalance = curM.opening;
  const monthLeftover = round2(monthIncome - monthExpense - monthSavingFromCash + monthWithdrawn + monthBorrowed - monthRepaid - monthLent + monthCollected);
  const leftover = round2(curM.carry + monthLeftover);
  if (monthClearance > 0) byCat[CLEARANCE_CATEGORY] = monthClearance;

  const goalProgress = (DB.goals.custom || []).map(g => ({ ...g, saved: netByCategory[g.name] || 0 }));

  const days = dayKeys.map(iso => dayNet[iso]);
  // month-end balance = everything up to and including that month
  const months = monthKeys.map((key, i) => ({ key, leftover: round2(openingTotal() + netUpTo[i]) }));
  const tax80c = Math.max(0, tax80cIn - tax80cOut);

  const lastMonthExpense = lastM ? lastM.spent : 0;
  const expenseDelta = lastMonthExpense>0 ? Math.round(((monthExpense-lastMonthExpense)/lastMonthExpense)*100) : null;
  const savingDelta = lastMonthSaving>0 ? Math.round(((monthSaving-lastMonthSaving)/lastMonthSaving)*100) : null;

  return { thisMonth, cashInHand, monthBorrowed, monthRepaid, monthLent, monthCollected, openingBalance, openingCarry: curM.carry, openingFrom: curM.prevKey || null, accountBalances: accountBalances(), monthClearance, monthExpenseReal, leftover, monthWithdrawn, monthSavingFromCash, monthIncome, monthExpense, monthSaving, monthLeftover, byCat, goalProgress, netByCategory, totalSaving, totalSavingFromCash, totalSavingExternal, totalWithdrawn, totalIncome, days, months, tax80c, fy, expenseDelta, savingDelta };
}

// The automatic "Previous balance" expense (calculated, so it can never go stale)
function autoEntry(key, prevKey, amount) {
  return { id: "auto-" + key, type: "expense", amount, category: CLEARANCE_CATEGORY, date: key + "-01", note: "Shortfall from " + monthLabel(prevKey) + " cleared", auto: true };
}
function allExpensesView() { return buildLedger().flatMap(m => m.txns.filter(t => t.auto)); }
// Real entries plus the automatic ones, for display lists
function viewTxns() { return DB.txns.concat(allExpensesView()); }

// Month-by-month ledger: opening balance, movements, closing balance
function buildLedger() { return once("ledger", makeLedger); }
function makeLedger() {
  const byMonth = new Map([[todayIso().slice(0,7), []]]);
  DB.txns.forEach(t => { const k = monthKey(t.date), list = byMonth.get(k); if (list) list.push(t); else byMonth.set(k, [t]); });
  const sorted = [...byMonth.keys()].sort();
  let running = openingTotal(), prevKey = null;
  const out = [];
  sorted.forEach(key => {
    const mt = byMonth.get(key);
    let income = 0, expense = 0, saved = 0, withdrawn = 0, borrowed = 0, repaid = 0, lent = 0, collected = 0;
    mt.forEach(t => {
      if (t.type === "expense") expense += t.amount;
      else if (t.type === "income") income += t.amount;
      else if (t.type === "saving") { if (t.source !== "external") saved += t.amount; }
      else if (t.type === "withdrawal") withdrawn += t.amount;
      else if (t.type === "borrow") borrowed += t.amount;
      else if (t.type === "repay") repaid += t.amount;
      else if (t.type === "lend") lent += t.amount;
      else if (t.type === "collect") collected += t.amount;
    });
    const opening = running;
    // A negative balance from the previous month is cleared as an expense in this month.
    // (Cash is unchanged: that shortfall is already inside the running balance.)
    const first = prevKey === null;
    const clearance = first ? 0 : Math.max(0, -opening);
    const carry = first ? opening : Math.max(0, opening);
    const closing = round2(opening + income - expense - saved + withdrawn + borrowed - repaid - lent + collected);
    running = closing;
    const rows = sortTxns(mt);
    if (clearance > 0 && prevKey) rows.push(autoEntry(key, prevKey, clearance));
    out.push({ key, prevKey, opening, carry, clearance, closing, income, expense, spent: expense + clearance, saved, withdrawn, borrowed, repaid, lent, collected, txns: rows });
    prevKey = key;
  });
  return out.reverse(); // newest first
}

function recSkipped(r, month) { return Array.isArray(r.skippedMonths) && r.skippedMonths.includes(month); }
// Still to be paid (or received) this month: not logged and not skipped
function recPending(r, month) { return r.lastLoggedMonth !== month && !recSkipped(r, month); }
function dueRecurring(thisMonth) {
  const today = new Date().getDate();
  return DB.recurring.filter(r => recPending(r, thisMonth) && today >= r.day - 5).sort((a,b)=>a.day-b.day);
}

/* ==================== mutations ==================== */
function addTxn(entry) { DB.txns.unshift({ id: uid(), ...entry }); saveDB(); }
// Fields that only some types use are dropped first, so changing the type leaves nothing stale behind
function updateTxn(id, entry) {
  DB.txns = DB.txns.map(t => {
    if (t.id !== id) return t;
    const { source, account, kind, ...keep } = t;
    return { ...keep, ...entry };
  });
  saveDB();
}
function deleteTxn(id) {
  const t = DB.txns.find(x => x.id === id);
  DB.txns = DB.txns.filter(x => x.id !== id);
  if (t && t.recurringId) unlinkRecurring(t);
  saveDB();
}
// The entry a recurring item created was deleted: that month is pending again (but is not auto-logged a second time)
function unlinkRecurring(t) {
  const r = DB.recurring.find(x => x.id === t.recurringId); if (!r) return;
  const month = t.recurringMonth || monthKey(t.date);
  if (r.lastLoggedMonth === month && !recHasEntry(r, month)) r.lastLoggedMonth = null;
  if (r.autoLog && month > (r.autoThrough || "")) r.autoThrough = month;
}
function recEntryId(r, month) { return "rec-" + r.id + "-" + month; }
function recHasEntry(r, month) { return DB.txns.some(t => t.id === recEntryId(r, month) || (t.recurringId === r.id && t.recurringMonth === month)); }
function addRecurring(entry) { DB.recurring.unshift({ id: uid(), lastLoggedMonth: null, ...entry }); saveDB(); }
function deleteRecurring(id) { DB.recurring = DB.recurring.filter(r => r.id!==id); saveDB(); }
function logRecurring(id, thisMonth) {
  const item = DB.recurring.find(r=>r.id===id);
  if (!item) return;
  DB.txns.unshift(recEntry(item, thisMonth, todayIso(), uid()));
  DB.recurring = DB.recurring.map(r => r.id===id ? {...r, lastLoggedMonth: thisMonth, skippedMonths: (r.skippedMonths || []).filter(m => m !== thisMonth)} : r);
  saveDB();
}
// recurringId + recurringMonth tie the entry to the item and the month it pays for (its date can be edited later)
function recEntry(item, month, date, id) {
  const e = { id, type: item.type, amount: item.amount, category: item.category, date, note: item.note || "Recurring", recurringId: item.id, recurringMonth: month };
  if (item.type === "saving") e.source = item.source || "income";
  if (item.account) e.account = item.account;
  if (item.type === "expense" && (item.kind === "need" || item.kind === "want")) e.kind = item.kind;
  return e;
}
// Logs every "Log automatically" item whose due day has arrived since the switch was turned on, including
// months missed while the app was closed. Changes DB only: the caller saves and renders. Returns how many it logged.
// autoThrough = last month already handled, so an auto-logged entry you delete stays deleted.
function autoLogRecurring() {
  const today = todayIso(), thisMonth = today.slice(0, 7);
  let count = 0;
  DB.recurring.forEach(r => {
    if (!r.autoLog || !(r.amount > 0)) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.autoFrom || "")) r.autoFrom = today;
    let month = r.autoFrom.slice(0, 7);
    if (r.autoThrough && r.autoThrough >= month) month = addMonthsIso(r.autoThrough + "-01", 1).slice(0, 7);
    for (; month <= thisMonth; month = addMonthsIso(month + "-01", 1).slice(0, 7)) {
      const due = recDueDate(r, month);
      if (due > today) break;
      if (due < r.autoFrom || recSkipped(r, month)) continue;
      if (r.lastLoggedMonth !== month && !recHasEntry(r, month)) { DB.txns.unshift(recEntry(r, month, due, recEntryId(r, month))); count++; }
      if (month > (r.lastLoggedMonth || "")) r.lastLoggedMonth = month;
      r.autoThrough = month;
    }
  });
  return count;
}
// Due date in a given month; day 31 becomes the last day of a shorter month
function recDueDate(r, month) {
  const [y, m] = month.split("-").map(Number);
  const day = Math.min(Math.max(1, Math.floor(Number(r.day)) || 1), new Date(y, m, 0).getDate());
  return month + "-" + String(day).padStart(2, "0");
}
// What leaves your cash every month: bills, and savings paid from cash (not money that wasn't in your accounts)
function recurringMonthlyOut() {
  const sum = (list) => round2(list.reduce((s, r) => s + (Number(r.amount) || 0), 0));
  const bills = sum(DB.recurring.filter(r => r.type === "expense"));
  const savings = sum(DB.recurring.filter(r => r.type === "saving" && r.source !== "external"));
  return { bills, savings, total: round2(bills + savings) };
}
function saveGoalsPatch(patch) { DB.goals = { ...DB.goals, ...patch }; saveDB(); }
