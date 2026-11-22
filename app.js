/* ==================== constants ==================== */
const CATS_EXPENSE = ["Food","Transport","Rent","Utilities","Shopping","Health","Entertainment","Other"];
const CATS_SAVING_BASE = ["SIP / Index fund","PPF","ELSS","Emergency fund"];
const LEGACY_SPORTS = "Sports fund (Hyrox/IRONMAN)"; // old hardcoded goal, migrated into a customizable goal
const CLEARANCE_CATEGORY = "Previous balance";
const DEFAULT_ACCOUNTS = [{ id: "acc-cash", name: "Cash", opening: 0 }, { id: "acc-bank", name: "Bank / UPI", opening: 0 }];
const DEFAULT_PRESETS = [
  { id: "pre-tea", label: "Tea", amount: 30, type: "expense", category: "Food" },
  { id: "pre-lunch", label: "Lunch", amount: 150, type: "expense", category: "Food" },
  { id: "pre-bus", label: "Bus", amount: 50, type: "expense", category: "Transport" },
  { id: "pre-groc", label: "Groceries", amount: 500, type: "expense", category: "Food" },
];
const LOAN_INTEREST_CATEGORY = "Loan interest";
const LOCKED_CATS = { expense: ["Other", LOAN_INTEREST_CATEGORY], income: ["Salary", "Other"] }; // built-ins the app relies on
const CATS_INCOME = ["Salary","Freelance","Bonus","Interest","Gift","Other"];
const TAX_80C_LIMIT = 150000;
const GITHUB_REPO = "https://github.com/naveen-yonko/Pennylogv2.1";
const APP_VERSION = "3.2";
const CONTACT_EMAIL = "naveen2992005@gmail.com"; // shown on the About page

const TYPE_META = {
  income:     { label: "Income",     color: "var(--income)",  tint: "var(--income-tint)",  sign: "+" },
  expense:    { label: "Expense",    color: "var(--expense)", tint: "var(--expense-tint)", sign: "\u2212" },
  saving:     { label: "Saving",     color: "var(--saving)",  tint: "var(--saving-tint)",  sign: "+" },
  transfer:   { label: "Transfer", color: "var(--ink-soft)", tint: "var(--tint-neutral)", sign: "" },
  borrow:     { label: "Borrowed", color: "var(--loan)", tint: "var(--loan-tint)", sign: "+" },
  repay:      { label: "Loan repaid", color: "var(--loan)", tint: "var(--loan-tint)", sign: "\u2212" },
  lend:       { label: "Lent", color: "var(--loan)", tint: "var(--loan-tint)", sign: "\u2212" },
  collect:    { label: "Collected", color: "var(--loan)", tint: "var(--loan-tint)", sign: "+" },
  withdrawal: { label: "Withdrawal", color: "var(--withdraw)", tint: "var(--withdraw-tint)", sign: "+" },
};

const ICONS = {
  home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
  income: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 3v9"/><path d="M8.5 8.5 12 12l3.5-3.5"/>',
  expense: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 12V3"/><path d="M8.5 6.5 12 3l3.5 3.5"/>',
  savings: '<path d="M12 20c0-5 2.5-8 2.5-11.5A2.5 2.5 0 0 0 12 6a2.5 2.5 0 0 0-2.5 2.5c0 1 .3 1.8.9 2.6"/><path d="M12 20c0-4-2-6.5-4.5-7.5"/><path d="M9 3.5c1 .5 1.6 1.4 2 2.5"/>',
  goals: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/>',
  about: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r="0.6" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14 8l3 3"/>',
  trash: '<path d="M4 6.5h16"/><path d="M8.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v1.5"/><path d="M6.5 6.5 7.3 19a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12.5"/><path d="M10.3 10.5v6.2M13.7 10.5v6.2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sprout: '<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.5-5.5-6-5.5.3 3.7 2.5 5.7 6 5.5Z"/><path d="M12 10.5c0-3 2.2-4.8 5.3-4.8-.3 3.2-2.2 5-5.3 4.8Z"/>',
  repeat: '<path d="M4 7.5h11.5A3.5 3.5 0 0 1 19 11v1"/><path d="M13 4.5 16 7.5 13 10.5"/><path d="M20 16.5H8.5A3.5 3.5 0 0 1 5 13v-1"/><path d="M11 19.5 8 16.5 11 13.5"/>',
  download: '<path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 18.5h14"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-2.5Z"/><path d="M9 12l2 2 4-4.5"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 4.5-6 7-6s6 2 7 6"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  bug: '<circle cx="12" cy="13" r="6"/><path d="M12 7V4M9 4.5 8 3M15 4.5l1-1.5"/><path d="M6 13H3M21 13h-3M7 17l-2.5 2M17 17l2.5 2M7 9l-2.5-2M17 9l2.5-2"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 6.5l8 6 8-6"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.7A9.9 9.9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a13.8 13.8 0 0 1-3 3.6M6.4 6.4C4 8 2.5 10.5 2.5 12c0 0 3.5 6.5 9.5 6.5 1.4 0 2.7-.3 3.8-.9"/><path d="M9.9 10a2.5 2.5 0 0 0 3.5 3.5"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  history: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  transfer: '<path d="M4 8h13"/><path d="M14 4.5 17.5 8 14 11.5"/><path d="M20 16H7"/><path d="M10 12.5 6.5 16 10 19.5"/>',
  accounts: '<rect x="3.5" y="6.5" width="17" height="12" rx="2"/><path d="M3.5 10.5h17"/><path d="M15.5 14.5h2"/>',
  tag: '<path d="M3.5 12.5V5.5a2 2 0 0 1 2-2h7l8 8-9 9-8-8Z"/><circle cx="8.5" cy="8.5" r="1.1"/>',
  bolt: '<path d="M13 3.5 5.5 13.5H11L10 20.5l7.5-10H12L13 3.5Z"/>',
  rupee: '<path d="M7.5 6h9M7.5 10h9"/><path d="M10 6c4.5 0 5.5 2 5.5 4S14 14 10 14l5.5 5"/>',
};
function icon(name, size) {
  size = size || 18;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}
function catIcon(type) { return (type === "borrow" || type === "repay" || type === "lend" || type === "collect") ? "rupee" : type === "transfer" ? "transfer" : (type === "income" || type === "withdrawal") ? "income" : type === "saving" ? "sprout" : "expense"; }
// Savings categories = built-ins + your own goals + any older category still used by past entries
function savingCategories() {
  const names = [...CATS_SAVING_BASE];
  (DB.goals.custom || []).forEach(g => { if (!names.includes(g.name)) names.push(g.name); });
  DB.txns.forEach(t => { if ((t.type==="saving"||t.type==="withdrawal") && t.category && t.category!=="Other" && !names.includes(t.category)) names.push(t.category); });
  names.push("Other");
  return names;
}
function expenseCategories() { return DB.goals.expenseCats; }
function incomeCategories() { return DB.goals.incomeCats; }
function catsFor(type) { return type === "income" ? incomeCategories() : type === "saving" ? savingCategories() : expenseCategories(); }

/* ==================== helpers ==================== */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function fmtINR(n) {
  const v = Math.round(Number(n || 0)) || 0; // whole rupees; also avoids "-0"
  const sign = v < 0 ? "\u2212" : "";
  return sign + "\u20B9" + Math.abs(v).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
function round2(x) { return Math.round(x * 100) / 100; } // keeps floating-point dust out of balances
function fmtDateShort(iso) { const d = new Date(iso + "T00:00:00"); return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }); }
function monthKey(iso) { return iso.slice(0, 7); }
// Local-time dates (toISOString is UTC, which put entries on the wrong day for IST after midnight)
function localIso(d) { return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); }
function todayIso() { return localIso(new Date()); }
function monthKeyOffset(offset) { const n = new Date(); return localIso(new Date(n.getFullYear(), n.getMonth()+offset, 1)).slice(0,7); }
function monthLong(key) { const [y,m] = key.split("-"); return new Date(Number(y), Number(m)-1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" }); }
// How a transaction moves your cash in hand
function cashEffect(t) {
  if (t.type === "income" || t.type === "withdrawal" || t.type === "borrow" || t.type === "collect") return t.amount;
  if (t.type === "expense" || t.type === "repay" || t.type === "lend") return -t.amount;
  if (t.type === "saving") return t.source === "external" ? 0 : -t.amount;
  return 0;
}
// ---- accounts: where your money physically sits (Cash, Bank / UPI, ...) ----
function acctById(id) { return DB.goals.accounts.find(a => a.id === id); }
function resolveAcct(id) { return acctById(id) ? id : DB.goals.defaultAccount; }
function acctName(id) { const a = acctById(resolveAcct(id)); return a ? a.name : "Account"; }
// How one transaction moves each account's balance (entries without an account use the default account)
function accountEffects(t) {
  const a = t.amount;
  if (t.type === "income" || t.type === "withdrawal" || t.type === "borrow" || t.type === "collect") return [[resolveAcct(t.account), a]];
  if (t.type === "expense" || t.type === "repay" || t.type === "lend") return [[resolveAcct(t.account), -a]];
  if (t.type === "saving") return t.source === "external" ? [] : [[resolveAcct(t.account), -a]];
  if (t.type === "transfer") return [[resolveAcct(t.from), -a], [resolveAcct(t.to), a]];
  return [];
}
function accountBalances(excludeId) {
  const bal = {};
  DB.goals.accounts.forEach(a => { bal[a.id] = a.opening || 0; });
  DB.txns.forEach(t => { if (t.id !== excludeId) accountEffects(t).forEach(([id, d]) => { bal[id] += d; }); });
  Object.keys(bal).forEach(k => { bal[k] = round2(bal[k]); });
  return bal;
}
// Warning text when paying `outflow` from an account would push it below zero ("" if fine)
function overdrawMessage(accId, outflow, excludeId) {
  const a = acctById(accId);
  if (!a || a.credit || !(outflow > 0)) return "";
  const bal = accountBalances(excludeId)[accId] || 0;
  if (bal - outflow >= 0) return "";
  return bal >= 0
    ? `${a.name} only has ${fmtINR(bal)}, so this would take it to ${fmtINR(bal - outflow)}.`
    : `${a.name} is already at ${fmtINR(bal)}; this would take it to ${fmtINR(bal - outflow)}.`;
}
function openingTotal() { return DB.goals.accounts.reduce((s, a) => s + (a.opening || 0), 0); }
function titleOf(t) {
  if (t.type === "borrow" || t.type === "repay" || t.type === "lend" || t.type === "collect") {
    const l = loanById(t.loanId);
    const who = l ? l.lender : (t.type === "lend" || t.type === "collect" ? "borrower" : "lender");
    return { borrow: "Borrowed from ", repay: "Loan repaid to ", lend: "Lent to ", collect: "Collected from " }[t.type] + who;
  }
  return t.type === "transfer" ? acctName(t.from) + " \u2192 " + acctName(t.to) : t.category;
}
function acctPart(t) {
  if (t.auto || t.type === "transfer" || (t.type === "saving" && t.source === "external")) return "";
  return DB.goals.accounts.length > 1 ? " \u00b7 " + esc(acctName(t.account)) : "";
}
function sortTxns(list) { return [...list].sort((a,b) => b.date.localeCompare(a.date)); }
function monthLabel(key) { const [y,m] = key.split("-"); return new Date(Number(y), Number(m)-1, 1).toLocaleDateString("en-GB", { month: "short" }); }
function fyRange(now) {
  now = now || new Date();
  const y = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return { start: new Date(y,3,1), end: new Date(y+1,2,31,23,59,59), label: `FY ${y}-${String(y+1).slice(2)}` };
}
function inRange(iso, r) { const d = new Date(iso + "T00:00:00"); return d >= r.start && d <= r.end; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }

/* ==================== storage ==================== */
const STORE_KEY = "pennylog-db-v1";
function emptyDB() { return { txns: [], goals: { monthlyBudgets: {}, sportsTarget: 0, monthlySalary: 0, custom: [] }, recurring: [] }; }
// Fills in missing fields and moves the old hardcoded sports fund into a normal, editable goal (once)
function normalizeDB(d) {
  d = d || emptyDB();
  d.txns = d.txns || [];
  d.recurring = d.recurring || [];
  d.goals = Object.assign({ monthlyBudgets: {}, sportsTarget: 0, monthlySalary: 0 }, d.goals || {});
  if (!Array.isArray(d.goals.custom)) d.goals.custom = [];
  const g = d.goals;
  if (!Array.isArray(g.accounts) || !g.accounts.length) g.accounts = DEFAULT_ACCOUNTS.map(a => ({ ...a }));
  if (!g.accounts.some(a => a.id === g.defaultAccount)) g.defaultAccount = (g.accounts.find(a => a.id === "acc-bank") || g.accounts[0]).id;
  if (!Array.isArray(g.expenseCats) || !g.expenseCats.length) g.expenseCats = [...CATS_EXPENSE];
  if (!Array.isArray(g.incomeCats) || !g.incomeCats.length) g.incomeCats = [...CATS_INCOME];
  LOCKED_CATS.expense.forEach(c => { if (!g.expenseCats.includes(c)) g.expenseCats.push(c); });
  LOCKED_CATS.income.forEach(c => { if (!g.incomeCats.includes(c)) g.incomeCats.push(c); });
  if (!Array.isArray(g.presets)) g.presets = DEFAULT_PRESETS.map(x => ({ ...x }));
  if (!Array.isArray(g.loans)) g.loans = [];
  if (!d.goals.migratedV3) {
    const used = d.txns.some(t => t.category === LEGACY_SPORTS);
    if ((d.goals.sportsTarget > 0 || used) && !d.goals.custom.some(g => g.name === LEGACY_SPORTS)) {
      d.goals.custom.push({ id: uid(), name: LEGACY_SPORTS, target: d.goals.sportsTarget || 0, date: "" });
    }
    d.goals.migratedV3 = true;
  }
  return d;
}
function loadLocalDB() {
  try { const raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return emptyDB();
}
function saveLocalDB() { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }

let DB = normalizeDB(loadLocalDB());
let UI = { tab: "home", showForm: false, formType: "expense", editingId: null, recurringOpen: false, goalFormOpen: false, presetFormOpen: false, editingPresetId: null, editingRecId: null, personOpen: null, reviewYear: "", formKind: "", kindTouched: false, showTransfer: false, editingTransferId: null, showAccounts: false, showLoanForm: false, loanPay: null, loanOpenId: null, loanFormDir: "borrow", loanView: "owe", catTab: "expense", formAccount: null, lastAccount: null, formSource: "income", showWithdraw: false, pwVisible: false, mobileMenuOpen: false, listScope: "month", histFilter: "all", histQ: "", histCat: "", histAcct: "", histFrom: "", histTo: "" };
let AUTH = { user: null, ready: false, mode: "login", error: "", syncState: "offline" };

const OWNER_KEY = "pennylog-owner";
let unsubscribeSnap = null;
// Firestore rejects `undefined` values, so always send a clean copy
function cloudCopy() { return JSON.parse(JSON.stringify(DB)); }

let SAVES = 0;
function saveDB() {
  SAVES++; if (UNDO && SAVES > UNDO.saves) hideToast();
  saveLocalDB();
  if (AUTH.user && window.__fb) {
    try {
      const { dbFs, doc, setDoc } = window.__fb;
      setDoc(doc(dbFs, "pennylog", AUTH.user.uid), cloudCopy()).then(() => {
        AUTH.syncState = "synced"; render();
      }).catch(() => { AUTH.syncState = "error"; render(); });
    } catch (e) { AUTH.syncState = "error"; }
  }
}

/* ==================== firebase auth wiring ==================== */
window.onAuthChange = function (user) {
  if (unsubscribeSnap) { unsubscribeSnap(); unsubscribeSnap = null; } // never keep two listeners
  AUTH.user = user;
  AUTH.ready = true;
  if (user && window.__fb) {
    // Never mix accounts: if someone else used this device before, start clean for this account
    const owner = localStorage.getItem(OWNER_KEY);
    if (owner && owner !== user.uid) { DB = normalizeDB(emptyDB()); saveLocalDB(); clearPinData(); }
    localStorage.setItem(OWNER_KEY, user.uid);
    const { dbFs, doc, onSnapshot } = window.__fb;
    unsubscribeSnap = onSnapshot(doc(dbFs, "pennylog", user.uid), (snap) => {
      if (snap.metadata && snap.metadata.hasPendingWrites) return; // that is just our own save echoing back
      if (snap.exists()) {
        const data = snap.data();
        const next = normalizeDB({ txns: data.txns || [], goals: data.goals || emptyDB().goals, recurring: data.recurring || [] });
        if (UNDO && JSON.stringify(next) !== JSON.stringify(DB)) hideToast(); // another device changed things: an old undo would overwrite that
        DB = next;
        saveLocalDB();
      } else {
        window.__fb.setDoc(doc(dbFs, "pennylog", user.uid), cloudCopy());
      }
      AUTH.syncState = "synced";
      render();
    }, () => { AUTH.syncState = "error"; render(); });
  }
  render();
};

/* ==================== derived stats ==================== */
function computeStats() {
  const txns = DB.txns;
  const thisMonth = todayIso().slice(0, 7);

  const totalIncome = txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const totalExpense = txns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const totalSavingRaw = txns.filter(t=>t.type==="saving").reduce((s,t)=>s+t.amount,0);
  const totalSavingFromCash = txns.filter(t=>t.type==="saving" && t.source!=="external").reduce((s,t)=>s+t.amount,0);
  const totalSavingExternal = totalSavingRaw - totalSavingFromCash;
  const totalWithdrawn = txns.filter(t=>t.type==="withdrawal").reduce((s,t)=>s+t.amount,0);
  const totalSaving = totalSavingRaw - totalWithdrawn; // net currently saved
  const cashInHand = round2(openingTotal() + txns.reduce((sum, t) => sum + cashEffect(t), 0));

  const monthTxns = txns.filter(t=>monthKey(t.date)===thisMonth);
  const monthIncome = monthTxns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const ledger = buildLedger();
  const curM = ledger.find(m => m.key === thisMonth) || { carry: 0, clearance: 0, opening: 0 };
  const monthExpenseReal = monthTxns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const monthClearance = curM.clearance;
  const monthExpense = monthExpenseReal + monthClearance; // what you "spent" this month, shortfall included
  const monthSavingRaw = monthTxns.filter(t=>t.type==="saving").reduce((s,t)=>s+t.amount,0);
  const monthSavingFromCash = monthTxns.filter(t=>t.type==="saving" && t.source!=="external").reduce((s,t)=>s+t.amount,0);
  const monthWithdrawn = monthTxns.filter(t=>t.type==="withdrawal").reduce((s,t)=>s+t.amount,0);
  const monthSaving = monthSavingRaw; // saved this month; withdrawals are shown separately
  const monthBorrowed = monthTxns.filter(t=>t.type==="borrow").reduce((s,t)=>s+t.amount,0);
  const monthRepaid = monthTxns.filter(t=>t.type==="repay").reduce((s,t)=>s+t.amount,0);
  const monthLent = monthTxns.filter(t=>t.type==="lend").reduce((s,t)=>s+t.amount,0);
  const monthCollected = monthTxns.filter(t=>t.type==="collect").reduce((s,t)=>s+t.amount,0);
  // Left over = carried-forward surplus + income - spent (incl. shortfall cleared) - saved + withdrawn
  const openingBalance = curM.opening;
  const monthLeftover = round2(monthIncome - monthExpense - monthSavingFromCash + monthWithdrawn + monthBorrowed - monthRepaid - monthLent + monthCollected);
  const leftover = round2(curM.carry + monthLeftover);

  const byCat = {};
  monthTxns.filter(t=>t.type==="expense").forEach(t=>{ byCat[t.category]=(byCat[t.category]||0)+t.amount; });
  if (monthClearance > 0) byCat[CLEARANCE_CATEGORY] = monthClearance;

  // net saved per category (all-time inflow minus withdrawals from that category)
  const netByCategory = {};
  txns.filter(t=>t.type==="saving").forEach(t=>{ netByCategory[t.category] = (netByCategory[t.category]||0) + t.amount; });
  txns.filter(t=>t.type==="withdrawal").forEach(t=>{ netByCategory[t.category] = (netByCategory[t.category]||0) - t.amount; });
  const goalProgress = (DB.goals.custom || []).map(g => ({ ...g, saved: netByCategory[g.name] || 0 }));

  const days = [];
  for (let i=13;i>=0;i--) {
    const d = new Date(); d.setDate(d.getDate()-i);
    const iso = localIso(d);
    const net = txns.filter(t=>t.date===iso).reduce((s,t)=>s+cashEffect(t),0);
    days.push(net);
  }
  const months = [];
  for (let i=5;i>=0;i--) {
    const key = monthKeyOffset(-i);
    // month-end balance = everything up to and including that month
    const closing = round2(openingTotal() + txns.filter(t=>monthKey(t.date)<=key).reduce((s,t)=>s+cashEffect(t),0));
    months.push({ key, leftover: closing });
  }
  const fy = fyRange();
  const tax80cIn = txns.filter(t=>t.type==="saving" && (t.category==="PPF"||t.category==="ELSS") && inRange(t.date, fy)).reduce((s,t)=>s+t.amount,0);
  const tax80cOut = txns.filter(t=>t.type==="withdrawal" && (t.category==="PPF"||t.category==="ELSS") && inRange(t.date, fy)).reduce((s,t)=>s+t.amount,0);
  const tax80c = Math.max(0, tax80cIn - tax80cOut);

  const lastMonthKey = monthKeyOffset(-1);
  const lastMonthTxns = txns.filter(t=>monthKey(t.date)===lastMonthKey);
  const lastM = ledger.find(m => m.key === lastMonthKey);
  const lastMonthExpense = lastM ? lastM.spent : 0;
  const lastMonthSaving = lastMonthTxns.filter(t=>t.type==="saving").reduce((s,t)=>s+t.amount,0);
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
function buildLedger() {
  const txns = DB.txns;
  const keys = new Set(txns.map(t => monthKey(t.date)));
  keys.add(todayIso().slice(0,7));
  const sorted = [...keys].sort();
  let running = openingTotal(), prevKey = null;
  const out = [];
  sorted.forEach(key => {
    const mt = txns.filter(t => monthKey(t.date) === key);
    const income = mt.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
    const expense = mt.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
    const saved = mt.filter(t=>t.type==="saving" && t.source!=="external").reduce((s,t)=>s+t.amount,0);
    const withdrawn = mt.filter(t=>t.type==="withdrawal").reduce((s,t)=>s+t.amount,0);
    const borrowed = mt.filter(t=>t.type==="borrow").reduce((s,t)=>s+t.amount,0);
    const repaid = mt.filter(t=>t.type==="repay").reduce((s,t)=>s+t.amount,0);
    const lent = mt.filter(t=>t.type==="lend").reduce((s,t)=>s+t.amount,0);
    const collected = mt.filter(t=>t.type==="collect").reduce((s,t)=>s+t.amount,0);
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

function dueRecurring(thisMonth) {
  const today = new Date().getDate();
  return DB.recurring.filter(r => r.lastLoggedMonth !== thisMonth && today >= r.day - 5).sort((a,b)=>a.day-b.day);
}

/* ==================== mutations ==================== */
function addTxn(entry) { DB.txns.unshift({ id: uid(), ...entry }); saveDB(); }
function updateTxn(id, entry) { DB.txns = DB.txns.map(t => t.id===id ? {...t, ...entry} : t); saveDB(); }
function deleteTxn(id) { DB.txns = DB.txns.filter(t => t.id!==id); saveDB(); }
function addRecurring(entry) { DB.recurring.unshift({ id: uid(), lastLoggedMonth: null, ...entry }); saveDB(); }
function deleteRecurring(id) { DB.recurring = DB.recurring.filter(r => r.id!==id); saveDB(); }
function logRecurring(id, thisMonth) {
  const item = DB.recurring.find(r=>r.id===id);
  if (!item) return;
  const logged = { id: uid(), type:item.type, amount:item.amount, category:item.category, date:todayIso(), note:item.note||"Recurring", source: item.source || "income", account: item.account };
  if (item.type === "expense" && (item.kind === "need" || item.kind === "want")) logged.kind = item.kind;
  DB.txns.unshift(logged);
  DB.recurring = DB.recurring.map(r => r.id===id ? {...r, lastLoggedMonth: thisMonth} : r);
  saveDB();
}
function saveGoalsPatch(patch) { DB.goals = { ...DB.goals, ...patch }; saveDB(); }

/* ==================== render helpers ==================== */
function sparkline(data) {
  if (!data || data.every(d=>d===0)) return "";
  const w=84,h=34,pad=3;
  const max = Math.max(...data.map(Math.abs),1);
  const step = (w-pad*2)/(data.length-1);
  const pts = data.map((d,i)=>`${pad+i*step},${h/2-(d/max)*(h/2-pad)}`).join(" ");
  return `<svg width="${w}" height="${h}" style="flex-shrink:0">
    <line x1="0" y1="${h/2}" x2="${w}" y2="${h/2}" stroke="rgba(251,248,242,0.15)" stroke-width="1"/>
    <polyline points="${pts}" fill="none" stroke="#C9A85E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
function trendChart(months) {
  const w=300,h=90,barW=22,gap=(w-barW*months.length)/(months.length+1);
  const max = Math.max(...months.map(m=>Math.abs(m.leftover)),1000);
  let bars = "";
  months.forEach((m,i)=>{
    const barH = Math.max(2,(Math.abs(m.leftover)/max)*(h/2-6));
    const x = gap+i*(barW+gap);
    const positive = m.leftover>=0;
    const y = positive ? h/2-barH : h/2;
    bars += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="3" fill="${positive?'var(--saving)':'var(--expense)'}" opacity="0.85"/>
      <text x="${x+barW/2}" y="${h+13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${monthLabel(m.key)}</text>`;
  });
  return `<svg width="100%" viewBox="0 0 ${w} ${h+18}" style="display:block">
    <line x1="0" y1="${h/2}" x2="${w}" y2="${h/2}" stroke="var(--line)" stroke-width="1"/>${bars}
  </svg>`;
}
/* ==================== charts ==================== */
const DONUT_COLORS = ["var(--expense)", "var(--brass-solid)", "var(--income)", "var(--loan)", "var(--saving)", "var(--withdraw)", "var(--ink-soft)", "var(--ink-faint)"];
function chartMonthsData(n) {
  const ledger = buildLedger(), out = [];
  for (let i = n - 1; i >= 0; i--) {
    const key = monthKeyOffset(-i), m = ledger.find(x => x.key === key);
    out.push({ key, income: m ? m.income : 0, spent: m ? m.spent : 0, saved: m ? m.saved : 0 });
  }
  return out;
}
function groupedBars(data) {
  const w = 300, h = 110, gap = 3, slot = w / data.length, bw = Math.max(3, Math.min(7, (slot - 4 - gap * 2) / 3)), groupW = bw * 3 + gap * 2;
  const max = Math.max(1, ...data.flatMap(d => [d.income, d.spent, d.saved]));
  let bars = "";
  data.forEach((d, i) => {
    const x0 = slot * i + (slot - groupW) / 2;
    [[d.income, "var(--income)", "Income"], [d.spent, "var(--expense)", "Spent"], [d.saved, "var(--saving)", "Saved"]].forEach(([v, c, l], j) => {
      const bh = v > 0 ? Math.max(2, (v / max) * (h - 8)) : 0;
      bars += `<rect x="${x0 + j * (bw + gap)}" y="${h - bh}" width="${bw}" height="${bh}" rx="2" fill="${c}"><title>${l}, ${monthLabel(d.key)}: ${fmtINR(v)}</title></rect>`;
    });
    bars += `<text x="${slot * i + slot / 2}" y="${h + 13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${monthLabel(d.key)}</text>`;
  });
  return `<svg width="100%" viewBox="0 0 ${w} ${h + 18}" style="display:block"><line x1="0" y1="${h}" x2="${w}" y2="${h}" stroke="var(--line)" stroke-width="1"/>${bars}</svg>`;
}
function incomeSpendCard() {
  const data = chartMonthsData(6);
  if (data.every(d => !d.income && !d.spent && !d.saved)) return "";
  const avg = (k) => fmtINR(data.reduce((s, d) => s + d[k], 0) / data.length);
  const dot = (c, l) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--ink-soft)"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span>${l}</span>`;
  return `<div class="card">${sectionLabel("Income vs spending \u00b7 last 6 months")}${groupedBars(data)}
    <div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap">${dot("var(--income)", "Income")}${dot("var(--expense)", "Spent")}${dot("var(--saving)", "Saved")}</div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:8px 0 0">Average a month: income ${avg("income")} \u00b7 spent ${avg("spent")} \u00b7 saved ${avg("saved")}</p>
  </div>`;
}
function categoryBreakdownCard(list, title) {
  const by = {};
  list.forEach(t => { by[t.category] = (by[t.category] || 0) + t.amount; });
  let items = Object.entries(by).sort((a, b) => b[1] - a[1]);
  if (!items.length) return "";
  if (items.length > 6) items = items.slice(0, 5).concat([["Others", items.slice(5).reduce((s, [, v]) => s + v, 0)]]);
  const total = items.reduce((s, [, v]) => s + v, 0);
  if (!(total > 0)) return "";
  const r = 40, C = 2 * Math.PI * r;
  let off = 0, segs = "", legend = "";
  items.forEach(([c, v], i) => {
    const len = (v / total) * C, col = DONUT_COLORS[i % DONUT_COLORS.length], pct = Math.round((v / total) * 100);
    segs += `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 50 50)"><title>${esc(c)}: ${fmtINR(v)}</title></circle>`;
    off += len;
    legend += `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;padding:5px 0"><span style="width:9px;height:9px;border-radius:50%;background:${col};flex-shrink:0"></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink-soft)">${esc(c)}</span><span class="num" style="font-weight:700">${fmtINR(v)}</span><span style="width:34px;text-align:right;color:var(--ink-faint);font-size:11.5px">${pct}%</span></div>`;
  });
  return `<div class="card">${sectionLabel(title)}
    <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
      <svg viewBox="0 0 100 100" width="124" height="124" style="flex-shrink:0;margin:0 auto">${segs}
        <text x="50" y="47" text-anchor="middle" font-size="7" fill="var(--ink-faint)">Total</text>
        <text x="50" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)">${fmtINR(total)}</text></svg>
      <div style="flex:1;min-width:150px">${legend}</div>
    </div></div>`;
}
function metricCard(label, value, opts) {
  opts = opts || {};
  let deltaHtml = "";
  if (opts.delta !== null && opts.delta !== undefined) {
    const good = opts.deltaGood === "up" ? opts.delta >= 0 : opts.delta <= 0;
    const color = good ? "var(--saving)" : "var(--expense)";
    const arrow = opts.delta === 0 ? "Same as" : (opts.delta > 0 ? `\u2191 ${Math.abs(opts.delta)}% vs` : `\u2193 ${Math.abs(opts.delta)}% vs`);
    deltaHtml = `<p style="font-size:10.5px;margin:3px 0 0;color:${color}">${arrow} last month</p>`;
  }
  const noteHtml = opts.note ? `<p style="font-size:10.5px;margin:3px 0 0;color:var(--ink-soft)">${esc(opts.note)}</p>` : "";
  const color = opts.highlight && value < 0 ? "var(--danger)" : "var(--ink)";
  return `<div class="metric">
    <p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 5px">${esc(label)}</p>
    <p class="num" style="font-size:18px;font-weight:700;margin:0;color:${color}">${fmtINR(value)}</p>
    ${deltaHtml}${noteHtml}
  </div>`;
}
function txnRow(t, editable) {
  const meta = TYPE_META[t.type];
  if (t.auto || t.loanId) editable = false; // automatic and loan entries are managed elsewhere
  const clickAttr = editable ? `onclick="openEdit('${t.id}')"` : "";
  const autoTag = t.auto ? `<span class="pill" style="background:var(--brass-tint);color:var(--brass);margin-left:6px;vertical-align:1px">Auto</span>` : "";
  const extTag = (t.type === "saving" && t.source === "external") ? `<span class="pill" style="background:var(--brass-tint);color:var(--brass);margin-left:6px;vertical-align:1px">Outside income</span>` : "";
  const kindTag = (t.type === "expense" && (t.kind === "need" || t.kind === "want")) ? `<span class="pill" style="background:${KIND_META[t.kind].tint};color:${KIND_META[t.kind].color};margin-left:6px;vertical-align:1px">${t.kind === "need" ? "Need" : "Want"}</span>` : "";
  const wdTag = t.type === "withdrawal" ? `<span class="pill" style="background:var(--withdraw-tint);color:var(--withdraw);margin-left:6px;vertical-align:1px">To cash</span>` : "";
  return `<button class="row" ${clickAttr} style="${editable?'':'cursor:default'}">
    <div style="display:flex;align-items:center;gap:11px;min-width:0;flex:1">
      <span class="icon-badge" style="background:${meta.tint};color:${meta.color}">${icon(catIcon(t.type),15)}</span>
      <div style="min-width:0;text-align:left">
        <p style="font-size:13.5px;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)">${esc(titleOf(t))}${kindTag}${extTag}${wdTag}${autoTag}</p>
        <p style="font-size:11.5px;color:var(--ink-faint);margin:0">${fmtDateShort(t.date)}${acctPart(t)}${t.note?` \u00b7 ${esc(t.note)}`:""}</p>
      </div>
    </div>
    <span class="num" style="font-size:13.5px;font-weight:700;color:${meta.color};flex-shrink:0">${meta.sign}${fmtINR(t.amount)}</span>
  </button>`;
}
function sectionLabel(text, iconName) {
  return `<div class="section-label">${iconName?icon(iconName,15):""}<span>${esc(text)}</span></div>`;
}

/* ==================== tab views ==================== */
function viewHome(stats) {
  const recent = sortTxns(viewTxns()).slice(0,5);
  const topCats = Object.entries(stats.byCat).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const maxCat = topCats.length ? topCats[0][1] : 1;
  const due = dueRecurring(stats.thisMonth);

  let html = `<div style="display:flex;gap:6px;margin-bottom:14px">
    <button class="quickbtn" onclick="openForm('income')"><span class="badge" style="background:var(--income-tint);color:var(--income)">${icon('plus',15)}</span>Income</button>
    <button class="quickbtn" onclick="openForm('expense')"><span class="badge" style="background:var(--expense-tint);color:var(--expense)">${icon('expense',15)}</span>Expense</button>
    <button class="quickbtn" onclick="openForm('saving')"><span class="badge" style="background:var(--saving-tint);color:var(--saving)">${icon('sprout',15)}</span>Saving</button>
    <button class="quickbtn" onclick="openWithdraw()"><span class="badge" style="background:var(--withdraw-tint);color:var(--withdraw)">${icon('download',15)}</span>Withdraw</button>
  </div>`;
  html += budgetAlertsCard(stats);

  if (due.length) {
    html += `<div class="card" style="border-color:var(--brass-tint);background:var(--brass-tint)">${sectionLabel("Due this month","repeat")}`;
    due.forEach(r => {
      html += `<div class="row" style="border-bottom-color:var(--line-strong);cursor:default">
        <div><p style="font-size:13px;margin:0">${esc(r.category)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">Day ${r.day} \u00b7 ${fmtINR(r.amount)}</p></div>
        <button class="btn-ghost" style="padding:6px 12px;font-size:12px;background:var(--card)" onclick="event.stopPropagation();doLogRecurring('${r.id}')">Log now</button>
      </div>`;
    });
    html += `</div>`;
  }

  html += `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px">
    ${metricCard("Income this month", stats.monthIncome)}
    ${metricCard("Spent this month", stats.monthExpense, { delta: stats.expenseDelta, deltaGood: "down" })}
    ${metricCard("Saved this month", stats.monthSaving, { delta: stats.savingDelta, deltaGood: "up", note: stats.monthWithdrawn > 0 ? `${fmtINR(stats.monthWithdrawn)} withdrawn` : "" })}
    ${metricCard("Left over", stats.leftover, { highlight: true, note: stats.monthClearance > 0 ? `After clearing ${fmtINR(stats.monthClearance)} from last month` : (stats.openingCarry > 0 ? `Incl. ${fmtINR(stats.openingCarry)} brought forward` : "") })}
  </div>`;

  html += homeAccountsCard(stats);
  html += homeLoansCard(stats);
  html += safeToSpendCard(stats);
  html += reconcileCard(stats);

  html += `<div class="card">${sectionLabel("6-month trend \u00b7 month-end balance")}${trendChart(stats.months)}</div>`;
  html += incomeSpendCard();

  if (topCats.length) {
    html += `<div class="card">${sectionLabel("Top spending this month")}<div style="display:flex;flex-direction:column;gap:11px">`;
    topCats.forEach(([cat,amt]) => {
      html += `<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span style="color:var(--ink-soft)">${esc(cat)}</span><span class="num" style="font-weight:700">${fmtINR(amt)}</span></div>
        <div class="track"><div class="fill" style="width:${(amt/maxCat)*100}%;background:var(--expense)"></div></div></div>`;
    });
    html += `</div></div>`;
  }

  html += homeGoalsCard(stats);

  html += `<div class="card">${sectionLabel("Recent activity")}`;
  if (!recent.length) html += `<p class="muted">Nothing logged yet — use the buttons above to add your first entry.</p>`;
  else recent.forEach(t => html += txnRow(t, true));
  html += `<button class="btn-ghost" style="width:100%;margin-top:10px;padding:9px;font-size:12.5px" onclick="setTab('history')">View full history</button>`;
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
  h += `<div class="flex-gap" style="margin-top:10px"><button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px;display:flex;align-items:center;justify-content:center;gap:6px" onclick="openTransfer()">${icon('transfer',14)} Transfer</button><button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px" onclick="openAccounts()">Manage</button></div></div>`;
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
function safeToSpendCard(stats) {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate() + 1;
  const pending = DB.recurring.filter(r => r.lastLoggedMonth !== stats.thisMonth);
  const pendingOut = pending.filter(r => r.type === "expense" || (r.type === "saving" && r.source !== "external")).reduce((s,r)=>s+r.amount,0);
  const loanDue = openLoans().reduce((sum, o) => sum + o.s.interestDue, 0); // interest you owe (not interest owed to you)
  const pendingAll = pendingOut + loanDue; // recurring bills + loan interest you already owe
  const safe = stats.leftover - pendingAll;
  const rate = stats.monthIncome > 0 ? Math.round((stats.monthSavingFromCash / stats.monthIncome) * 100) : null; // saved out of income
  let main;
  if (safe > 0) main = `<span class="num" style="font-size:20px;font-weight:700">${fmtINR(Math.floor(safe / daysLeft))}</span><span style="font-size:12px;color:var(--ink-soft)"> per day for the next ${daysLeft} day${daysLeft===1?"":"s"}</span>`;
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
  const remaining = Math.max(0, g.target - g.saved);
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
    return `<div class="card">${sectionLabel("Savings goals","goals")}<p class="muted" style="margin:0 0 10px">Saving for something specific? Create your own goal \u2014 a race, a gadget, an emergency fund.</p><button class="btn-ghost" style="width:100%;padding:9px;font-size:12.5px" onclick="setTab('goals')">Set up a goal</button></div>`;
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
        <input type="text" value="${esc(g.name)}" onchange="renameGoal('${g.id}', this.value)" style="flex:1;font-weight:700"/>
        <button onclick="deleteGoal('${g.id}')" aria-label="Delete goal" style="border:none;background:none;cursor:pointer;padding:6px;color:var(--ink-faint)">${icon('trash',15)}</button>
      </div>
      <div class="flex-gap" style="margin-bottom:10px">
        <div style="flex:1"><label class="fl">Target (\u20B9)</label><input type="number" min="0" step="1000" value="${g.target||''}" placeholder="0" onchange="setGoalField('${g.id}','target',this.value)"/></div>
        <div style="flex:1"><label class="fl">Reach it by (optional)</label><input type="month" value="${esc(g.date||'')}" onchange="setGoalField('${g.id}','date',this.value)"/></div>
      </div>
      ${goalBar(g)}
    </div>`;
  });
  if (UI.goalFormOpen) {
    h += `<div style="${stats.goalProgress.length? "margin-top:16px;padding-top:16px;border-top:1px solid var(--line)":""}">
      <div style="display:flex;flex-direction:column;gap:10px">
        <div><label class="fl">Goal name</label><input id="goalName" type="text" placeholder="e.g. Hyrox / IRONMAN, New laptop"/></div>
        <div class="flex-gap">
          <div style="flex:1"><label class="fl">Target (\u20B9)</label><input id="goalTarget" type="number" min="0" step="1000" placeholder="0"/></div>
          <div style="flex:1"><label class="fl">Reach it by (optional)</label><input id="goalDate" type="month"/></div>
        </div>
        <p id="goalError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:12px"><button class="btn-ghost" style="flex:1" onclick="closeGoalForm()">Cancel</button><button class="btn-primary" style="flex:1" onclick="submitGoal()">Add goal</button></div>
    </div>`;
  } else {
    h += `<button class="btn-ghost" style="width:100%;margin-top:${stats.goalProgress.length?'16px':'0'};display:flex;align-items:center;justify-content:center;gap:6px" onclick="openGoalForm()">${icon('plus',14)} Add a goal</button>`;
  }
  return h + `</div>`;
}

function quickChips(type) {
  const list = DB.goals.presets.filter(p => p.type === type);
  if (!list.length) return "";
  return `<div class="chips" style="margin:-4px 0 14px">${list.map(p => `<button class="chip" onclick="openForm('${type}','${p.id}')">${esc(p.label)} ${fmtINR(p.amount)}</button>`).join("")}</div>`;
}
function addPageButton(type, label) {
  const meta = TYPE_META[type];
  return `<button class="btn-primary" style="margin-bottom:14px;display:flex;align-items:center;justify-content:center;gap:8px;background:${meta.color}" onclick="openForm('${type}')">${icon('plus',15)} ${esc(label)}</button>`;
}
function scopeChips() {
  const on = (k) => UI.listScope === k ? "on" : "";
  return `<div class="chips"><button class="chip ${on('month')}" onclick="setListScope('month')">This month</button><button class="chip ${on('all')}" onclick="setListScope('all')">All time</button></div>`;
}
function inScope(t) { return UI.listScope === "all" || monthKey(t.date) === todayIso().slice(0,7); }

function viewIncome(stats) {
  const already = DB.txns.some(t=>t.type==="income"&&t.category==="Salary"&&monthKey(t.date)===stats.thisMonth);
  let html = addPageButton("income", "Add income") + quickChips("income");
  html += `<div class="card">${sectionLabel("Monthly salary")}
    <div style="display:flex;gap:8px;align-items:flex-end">
      <div style="flex:1"><label class="fl">Amount (\u20B9)</label><input id="salaryInput" type="number" min="0" step="1000" placeholder="0" value="${DB.goals.monthlySalary||''}"/></div>
      <button class="btn-ghost" style="height:40px;padding:0 16px" onclick="saveSalary()">Save</button>
    </div>
    <div style="margin-top:10px"><button class="btn-primary" ${already?'disabled':''} onclick="logSalaryThisMonth()">${already?"Salary already logged this month":"Log this month's salary"}</button></div>
  </div>
  <div class="card">${sectionLabel("Got money another way?")}
    <p class="muted" style="margin:0">Gift from family, cash you found, a refund \u2014 pick the "Gift" category when adding income to keep it separate from your regular earnings.</p>
  </div>`;
  html += scopeChips();
  const incomeTxns = sortTxns(DB.txns.filter(t=>t.type==="income" && inScope(t)));
  html += `<div class="card">`;
  if (!incomeTxns.length) html += `<p class="muted">${UI.listScope==="all" ? "No income logged yet." : "No income logged this month yet."}</p>`;
  else incomeTxns.forEach(t => html += txnRow(t, true));
  html += `</div>`;
  return html;
}

function viewList(type, emptyText) {
  const base = type === "saving" ? DB.txns.filter(t=>t.type==="saving"||t.type==="withdrawal") : viewTxns().filter(t=>t.type===type);
  const list = sortTxns(base.filter(inScope));
  let html = addPageButton(type, type === "saving" ? "Add saving" : "Add expense") + quickChips(type);
  if (type === "saving") {
    html += savingsBreakdown();
    html += `<button class="btn-withdraw" style="margin-bottom:14px;display:flex;align-items:center;justify-content:center;gap:8px" onclick="openWithdraw()">${icon('download',15)} Withdraw from savings to cash</button>`;
  }
  html += scopeChips();
  if (type === "expense") {
    const scopeName = UI.listScope === "all" ? "all time" : "this month", thisM = todayIso().slice(0, 7);
    const inc = DB.txns.filter(t => t.type === "income" && !t.auto && (UI.listScope === "all" || t.date.slice(0, 7) === thisM)).reduce((a, t) => a + t.amount, 0);
    const exp = list.filter(t => t.type === "expense");
    html += needsWantsCard(exp, "Needs vs wants \u00b7 " + scopeName, inc) + untaggedCard(exp) + needsWantsTrendCard();
    html += categoryBreakdownCard(exp, "Where your money went \u00b7 " + scopeName);
  }
  html += `<div class="card">`;
  if (!list.length) html += `<p class="muted">${UI.listScope==="all" ? esc(emptyText) : "Nothing logged this month yet."}</p>`;
  else list.forEach(t => html += txnRow(t, true));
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
  ledger.forEach(m => {
    const rows = m.txns.filter(histMatch);
    if (filtering && !rows.length) return;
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
  return html;
}
function viewHistory() {
  const f = UI.histFilter;
  const chip = (k, label) => `<button class="chip ${f===k?'on':''}" onclick="setHistFilter('${k}')">${label}</button>`;
  const cats = [...new Set(DB.txns.map(t => t.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const opt = (v, label, sel) => `<option value="${esc(v)}" ${sel ? "selected" : ""}>${esc(label)}</option>`;
  let html = `<button class="btn-ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-bottom:12px" onclick="openReview()">${icon('history',15)} Year in review</button>`;
  html += `<div class="chips">${chip('all','All')}${chip('income','Income')}${chip('expense','Spend')}${chip('saving','Savings')}${chip('transfer','Transfers')}${chip('loan','Loans')}</div>`;
  html += `<div class="card" style="padding:12px">
    <input id="histQ" type="search" placeholder="Search note, category, amount\u2026" value="${esc(UI.histQ)}" oninput="onHistFilter()" style="margin-bottom:8px"/>
    <div class="flex-gap" style="margin-bottom:8px">
      <select id="histCat" onchange="onHistFilter()" style="flex:1;min-width:0"><option value="">All categories</option>${cats.map(c => opt(c, c, UI.histCat === c)).join("")}</select>
      <select id="histAcct" onchange="onHistFilter()" style="flex:1;min-width:0"><option value="">All accounts</option>${DB.goals.accounts.map(a => opt(a.id, a.name, UI.histAcct === a.id)).join("")}</select>
    </div>
    <div class="flex-gap">
      <div style="flex:1;min-width:0"><label class="fl">From</label><input id="histFrom" type="date" value="${esc(UI.histFrom)}" onchange="onHistFilter()"/></div>
      <div style="flex:1;min-width:0"><label class="fl">To</label><input id="histTo" type="date" value="${esc(UI.histTo)}" onchange="onHistFilter()"/></div>
    </div>
    <div class="flex-gap" style="margin-top:10px">
      <button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px" onclick="clearHistFilters()">Clear filters</button>
      <button class="btn-ghost" style="flex:1;padding:9px;font-size:12.5px" onclick="printStatement()">Print / save PDF</button>
    </div>
  </div>
  <div id="histResults">${histResultsHtml()}</div>`;
  return html;
}
function readHistInputs() {
  const g = (id) => { const el = document.getElementById(id); return el && el.value != null ? el.value : ""; };
  UI.histQ = g("histQ"); UI.histCat = g("histCat"); UI.histAcct = g("histAcct"); UI.histFrom = g("histFrom"); UI.histTo = g("histTo");
}
// typing must not rebuild the whole page (it would drop the keyboard), so only the results are redrawn
function onHistFilter() { readHistInputs(); const box = document.getElementById("histResults"); if (box) box.innerHTML = histResultsHtml(); }
function clearHistFilters() { UI.histQ = ""; UI.histCat = ""; UI.histAcct = ""; UI.histFrom = ""; UI.histTo = ""; UI.histFilter = "all"; render(); }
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
  let html = `<div class="card">${sectionLabel("Monthly budget by category")}<div style="display:flex;flex-direction:column;gap:12px">`;
  expenseCategories().forEach((cat, ci) => {
    const spent = stats.byCat[cat] || 0;
    const budget = (DB.goals.monthlyBudgets && DB.goals.monthlyBudgets[cat]) || 0;
    const pct = budget>0 ? Math.min(100,(spent/budget)*100) : 0;
    html += `<div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px">
        <span style="font-size:13px">${esc(cat)}</span>
        <input type="number" min="0" step="100" placeholder="0" value="${budget||''}" data-budget-cat="${esc(cat)}" style="width:92px;height:30px;font-size:12.5px;padding:0 8px" onchange="onBudgetChange(${ci}, this.value)"/>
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

  html += `<button class="btn-ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-bottom:14px" onclick="exportCsv()">${icon('download',15)} Export all data (CSV)</button>`;
  html += `<button class="btn-ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-bottom:14px" onclick="document.getElementById('csvFile').click()">${icon('download',15)} Import bank statement (CSV)</button><input id="csvFile" type="file" accept=".csv,text/csv,text/plain" style="display:none" onchange="onCsvFile(this.files[0]); this.value=''"/>`;

  html += viewDataCard();
  html += viewAccountCard();
  return html;
}

function viewDataCard() {
  return `<div class="card">${sectionLabel("Backup & reset","download")}
    <p class="muted" style="margin:0 0 12px">Keep a copy of everything, or start over from a clean slate.</p>
    <div class="flex-gap" style="margin-bottom:10px">
      <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" onclick="exportBackup()">Download backup</button>
      <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" onclick="document.getElementById('restoreFile').click()">Restore backup</button>
      <input id="restoreFile" type="file" accept=".json,application/json" style="display:none" onchange="onRestoreFile(this)"/>
    </div>
    <button class="btn-ghost" style="width:100%;color:var(--danger);border-color:var(--danger);font-size:13px;padding:10px" onclick="clearAllData()">Clear all data</button>
    <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Deletes every entry, loan, account, goal and setting on all your devices. Download a backup first.</p>
  </div>`;
}

function viewAccountCard() {
  if (!AUTH.user) return "";
  const syncLabel = AUTH.syncState === "synced" ? "Synced across your devices" : AUTH.syncState === "error" ? "Sync error — check connection" : "Connecting…";
  const dotColor = AUTH.syncState === "synced" ? "var(--saving)" : AUTH.syncState === "error" ? "var(--danger)" : "var(--brass)";
  return `<div class="card">${sectionLabel("Account","user")}
    <p style="font-size:13px;margin:0 0 4px">${esc(AUTH.user.email)}</p>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 12px;display:flex;align-items:center;gap:6px"><span style="width:6px;height:6px;border-radius:50%;background:${dotColor};display:inline-block"></span>${syncLabel}</p>
    <button class="btn-ghost" style="width:100%" onclick="doSignOut()">Sign out</button>
  </div>`;
}

function viewCategoriesCard() {
  const type = UI.catTab;
  const list = type === "income" ? DB.goals.incomeCats : DB.goals.expenseCats;
  const chip = (k, label) => `<button class="chip ${type===k?'on':''}" onclick="setCatTab('${k}')">${label}</button>`;
  let h = `<div class="card">${sectionLabel("Categories","tag")}<div class="chips" style="margin-bottom:10px">${chip('expense','Expense')}${chip('income','Income')}</div>`;
  list.forEach((c, i) => {
    const locked = LOCKED_CATS[type].includes(c);
    h += `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
      <input type="text" value="${esc(c)}" ${locked?'disabled':''} onchange="renameCategory('${type}', ${i}, this.value)" style="flex:1"/>
      ${locked ? `<span class="pill" style="background:var(--line);color:var(--ink-soft)">Built in</span>` : `<button onclick="deleteCategory('${type}', ${i})" aria-label="Delete category" style="border:none;background:none;cursor:pointer;padding:6px;color:var(--ink-faint)">${icon('trash',15)}</button>`}
    </div>`;
  });
  h += `<div style="display:flex;gap:8px;margin-top:12px"><input id="newCatName" type="text" placeholder="New ${type} category" style="flex:1"/><button class="btn-ghost" style="padding:0 16px;height:40px" onclick="addCategory()">Add</button></div></div>`;
  return h;
}

function viewPresetsCard() {
  let h = `<div class="card">${sectionLabel("Quick add presets","bolt")}`;
  if (!DB.goals.presets.length && !UI.presetFormOpen) h += `<p class="muted" style="margin:0 0 12px">Save the things you log every day (tea, bus, lunch) as one-tap presets.</p>`;
  DB.goals.presets.forEach(p => {
    const meta = TYPE_META[p.type];
    h += `<div class="row" style="cursor:default"><div><p style="font-size:13px;margin:0">${esc(p.label)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">${esc(meta.label)} \u00b7 ${esc(p.category)}</p></div>
      <div style="display:flex;align-items:center;gap:10px"><span class="num" style="font-weight:700;font-size:13px;color:${meta.color}">${fmtINR(p.amount)}</span>
      <button onclick="editPreset('${p.id}')" aria-label="Edit preset" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('edit',14)}</button>
      <button onclick="deletePreset('${p.id}')" aria-label="Delete preset" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('trash',14)}</button></div></div>`;
  });
  if (UI.presetFormOpen) {
    const ep = UI.editingPresetId ? DB.goals.presets.find(x => x.id === UI.editingPresetId) : null;
    const ptype = ep ? ep.type : "expense";
    h += `<div style="margin-top:12px;padding-top:12px;${DB.goals.presets.length?'border-top:1px solid var(--line)':''}">
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="flex-gap">
          <div style="flex:1"><label class="fl">Name</label><input id="presetLabel" type="text" placeholder="e.g. Tea" value="${ep ? esc(ep.label) : ""}"/></div>
          <div style="width:96px"><label class="fl">Amount (\u20B9)</label><input id="presetAmount" type="number" min="0" placeholder="0" value="${ep ? ep.amount : ""}"/></div>
        </div>
        <div class="flex-gap">
          <div style="flex:1"><label class="fl">Type</label><select id="presetType" onchange="refreshPresetCats()"><option value="expense" ${ptype==="expense"?"selected":""}>Expense</option><option value="income" ${ptype==="income"?"selected":""}>Income</option><option value="saving" ${ptype==="saving"?"selected":""}>Saving</option></select></div>
          <div style="flex:1"><label class="fl">Category</label><select id="presetCategory">${catsFor(ptype).map(c=>`<option value="${esc(c)}" ${ep && ep.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
        </div>
        <div><label class="fl">Need or want? (for expenses)</label><select id="presetKind"><option value="">Not set</option><option value="need" ${ep && ep.kind==="need"?"selected":""}>Need</option><option value="want" ${ep && ep.kind==="want"?"selected":""}>Want</option></select></div>
        <p id="presetError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:12px"><button class="btn-ghost" style="flex:1" onclick="closePresetForm()">Cancel</button><button class="btn-primary" style="flex:1" onclick="submitPreset()">${ep ? "Save changes" : "Add preset"}</button></div>
    </div>`;
  } else {
    h += `<button class="btn-ghost" style="width:100%;margin-top:${DB.goals.presets.length?'12px':'0'};display:flex;align-items:center;justify-content:center;gap:6px" onclick="openPresetForm()">${icon('plus',14)} Add a preset</button>`;
  }
  return h + `</div>`;
}

function viewRecurring(thisMonth) {
  let html = `<div class="card">${sectionLabel("Recurring bills, SIPs & income","repeat")}`;
  if (!DB.recurring.length && !UI.recurringOpen) html += `<p class="muted" style="margin:0 0 12px">Add rent, subscriptions, monthly SIPs or your salary so they show up as "due" each month.</p>`;
  DB.recurring.forEach(r => {
    const logged = r.lastLoggedMonth === thisMonth;
    const meta = TYPE_META[r.type];
    html += `<div class="row" style="cursor:default">
      <div><p style="font-size:13px;margin:0">${esc(r.category)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">Day ${r.day} of every month \u00b7 <span class="num" style="font-weight:700;color:${meta.color}">${fmtINR(r.amount)}</span></p></div>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="pill" style="background:${logged?'var(--saving-tint)':'var(--brass-tint)'};color:${logged?'var(--saving)':'var(--brass)'}">${logged?"Logged":"Pending"}</span>
        <button onclick="editRecurring('${r.id}')" aria-label="Edit" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('edit',14)}</button>
        <button onclick="doDeleteRecurring('${r.id}')" aria-label="Delete" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon('trash',14)}</button>
      </div>
    </div>`;
  });

  if (UI.recurringOpen) {
    const er = UI.editingRecId ? DB.recurring.find(x => x.id === UI.editingRecId) : null;
    html += `<div style="margin-top:${DB.recurring.length?'12px':'0'};padding-top:${DB.recurring.length?'12px':'0'};${DB.recurring.length?'border-top:1px solid var(--line)':''}">
      <div class="flex-gap" style="margin-bottom:10px">
        <button class="tabbtn ${UI.recFormType==='expense'?'on':''}" style="${UI.recFormType==='expense'?'background:var(--expense-tint);color:var(--expense)':''}" onclick="setRecFormType('expense')">Expense</button>
        <button class="tabbtn ${UI.recFormType==='income'?'on':''}" style="${UI.recFormType==='income'?'background:var(--income-tint);color:var(--income)':''}" onclick="setRecFormType('income')">Income</button>
        <button class="tabbtn ${UI.recFormType==='saving'?'on':''}" style="${UI.recFormType==='saving'?'background:var(--saving-tint);color:var(--saving)':''}" onclick="setRecFormType('saving')">Saving</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="flex-gap">
          <div style="flex:1"><label class="fl">Amount (\u20B9)</label><input id="recAmount" type="number" min="0" step="100" placeholder="0" value="${er ? er.amount : ""}"/></div>
          <div style="width:84px"><label class="fl">Day</label><input id="recDay" type="number" min="1" max="31" value="${er ? er.day : 1}"/></div>
        </div>
        <div><label class="fl">Category</label><select id="recCategory">${catsFor(UI.recFormType||'expense').map(c=>`<option value="${esc(c)}" ${er && er.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
        ${UI.recFormType === "saving" ? `<div><label class="fl">Where does this come from?</label>
          <div class="flex-gap">
            <button type="button" class="srcbtn ${UI.recSource!=='external'?'on-income':''}" onclick="setRecSource('income')">From cash in hand</button>
            <button type="button" class="srcbtn ${UI.recSource==='external'?'on-external':''}" onclick="setRecSource('external')">Outside income</button>
          </div></div>` : ""}
        ${(UI.recFormType !== "saving" || UI.recSource !== "external") ? `<div><label class="fl">${UI.recFormType === "income" ? "Goes into" : "Paid from"}</label><select id="recAccount">${accountOptions(er && er.account ? er.account : DB.goals.defaultAccount)}</select></div>` : ""}
        <div><label class="fl">Note (optional)</label><input id="recNote" type="text" placeholder="e.g. house rent, Nifty 50 SIP, monthly salary" value="${er ? esc(er.note || "") : ""}"/></div>
        ${UI.recFormType === "income" || UI.recFormType === "saving" ? "" : `<div><label class="fl">Need or want?</label><select id="recKind"><option value="">Not set</option><option value="need" ${er && er.kind==="need"?"selected":""}>Need</option><option value="want" ${er && er.kind==="want"?"selected":""}>Want</option></select></div>`}
        <p id="recError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:12px">
        <button class="btn-ghost" style="flex:1" onclick="closeRecurringForm()">Cancel</button>
        <button class="btn-primary" style="flex:1" onclick="submitRecurring()">${er ? "Save changes" : "Add recurring"}</button>
      </div>
    </div>`;
  } else {
    html += `<button class="btn-ghost" style="width:100%;margin-top:${DB.recurring.length?'12px':'0'};display:flex;align-items:center;justify-content:center;gap:6px" onclick="openRecurringForm()">${icon('plus',14)} Add recurring bill or SIP</button>`;
  }
  html += `</div>`;
  return html;
}

function viewAbout() {
  return `<div class="card" style="text-align:center;padding:28px 20px">
      <img src="icon-192.png" class="about-logo" style="margin:0 auto 14px" alt="PennyLog"/>
      <p style="font-family:Georgia,serif;font-size:19px;font-weight:700;margin:0 0 4px">PennyLog</p>
      <p class="muted" style="margin:0">Version ${APP_VERSION} &middot; a personal expense, savings &amp; loan tracker</p>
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
      <button class="btn-ghost" style="width:100%;margin-bottom:10px" onclick="doSignOut()">Sign out</button>
      <button class="btn-ghost" style="width:100%" onclick="resetThisDevice()">Reset this device</button>
      <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 12px">Signs you out and clears everything stored on this device, like clearing app data, so the app starts fresh. Your cloud data is safe and returns when you sign in again.</p>
      <button class="btn-ghost" style="width:100%;color:var(--danger);border-color:var(--danger)" onclick="clearAllData()">Erase all my data</button>
      <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Permanently deletes your data from the cloud and every device. Download a backup first (Goals tab).</p>
    </div>` : ""}
    <div class="card">
      ${sectionLabel("What each tab tracks")}
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.7;margin:0">
        <strong style="color:var(--ink)">Home</strong> — your accounts, what you can safely spend, and this month line by line.<br/>
        <strong style="color:var(--ink)">Income / Spend</strong> — everything coming in and going out, with quick-add presets.<br/>
        <strong style="color:var(--ink)">Savings</strong> — SIPs, PPF, ELSS and your own goals, with a withdraw-back option.<br/>
        <strong style="color:var(--ink)">Loans</strong> — money you borrowed or lent, interest, repayments, and when you can close a loan.<br/>
        <strong style="color:var(--ink)">History</strong> — a month-by-month log with balances carried forward.<br/>
        <strong style="color:var(--ink)">Goals</strong> — budgets, savings goals, 80C progress, recurring bills, categories and export.
      </p>
    </div>`;
}

/* ==================== people (all loans with one person) ==================== */
function personKey(name) { return String(name || "").trim().toLowerCase(); }
function loanPeople() {
  const by = {};
  (DB.goals.loans || []).forEach(l => {
    const k = personKey(l.lender) || "(no name)";
    (by[k] = by[k] || { key: k, name: String(l.lender || "").trim() || "No name", loans: [] }).loans.push(l);
  });
  return Object.values(by).map(p => {
    let lent = 0, borrowed = 0, lentInt = 0, borInt = 0, openCount = 0;
    p.loans.forEach(l => {
      if (l.status === "closed") return;
      const s = loanStats(l); openCount++;
      if (isLend(l)) { lent += s.outstanding; lentInt += s.interestDue; } else { borrowed += s.outstanding; borInt += s.interestDue; }
    });
    const owedToYou = lent + lentInt, youOwe = borrowed + borInt;
    return { ...p, lent, borrowed, lentInt, borInt, owedToYou, youOwe, net: owedToYou - youOwe, openCount, closedCount: p.loans.length - openCount };
  }).sort((a, b) => ((b.openCount > 0) - (a.openCount > 0)) || (Math.abs(b.net) - Math.abs(a.net)) || a.name.localeCompare(b.name));
}
function togglePerson(enc) { const k = decodeURIComponent(enc); UI.personOpen = UI.personOpen === k ? null : k; render(); }
function viewPeople() {
  const people = loanPeople();
  if (!people.length) return `<div class="card"><p class="muted" style="margin:0">Add a loan (money you borrowed or lent) and each person shows up here, with everything between the two of you in one place.</p></div>`;
  const toYou = people.reduce((a, p) => a + p.owedToYou, 0), youOwe = people.reduce((a, p) => a + p.youOwe, 0);
  let html = `<div class="card">${sectionLabel("Across all people", "rupee")}
    <div style="display:flex;gap:12px">
      <div style="flex:1"><p style="font-size:11.5px;color:var(--ink-soft);margin:0">Owed to you</p><p class="num" style="font-size:20px;font-weight:700;margin:2px 0 0;color:var(--saving)">${fmtINR(toYou)}</p></div>
      <div style="flex:1"><p style="font-size:11.5px;color:var(--ink-soft);margin:0">You owe</p><p class="num" style="font-size:20px;font-weight:700;margin:2px 0 0;color:var(--danger)">${fmtINR(youOwe)}</p></div>
    </div></div>`;
  people.forEach(p => {
    const open = UI.personOpen === p.key;
    const status = p.openCount === 0 ? { t: "All settled", c: "var(--ink-faint)" } : p.net > 0 ? { t: "Owes you " + fmtINR(p.net), c: "var(--saving)" } : p.net < 0 ? { t: "You owe " + fmtINR(-p.net), c: "var(--danger)" } : { t: "Even", c: "var(--ink-soft)" };
    html += `<div class="card" style="padding:14px 16px">
      <button onclick="togglePerson('${encodeURIComponent(p.key).replace(/'/g, "%27")}')" style="all:unset;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%">
        <span style="min-width:0"><span style="display:block;font-size:14px;font-weight:700">${esc(p.name)}</span><span style="display:block;font-size:11.5px;color:var(--ink-soft)">${p.openCount} open \u00b7 ${p.closedCount} settled</span></span>
        <span class="num" style="font-size:13.5px;font-weight:700;color:${status.c};flex-shrink:0">${status.t}</span>
      </button>`;
    if (open) {
      const line = (l, v, c) => `<div style="display:flex;justify-content:space-between;font-size:12.5px;padding:3px 0"><span style="color:var(--ink-soft)">${l}</span><span class="num" style="font-weight:600;color:${c || "var(--ink)"}">${v}</span></div>`;
      html += `<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line)">
        ${p.lent || p.lentInt ? line("You lent (still out)", fmtINR(p.lent)) + (p.lentInt ? line("Interest due to you", fmtINR(p.lentInt), "var(--brass)") : "") : ""}
        ${p.borrowed || p.borInt ? line("You borrowed (still owed)", fmtINR(p.borrowed)) + (p.borInt ? line("Interest you owe", fmtINR(p.borInt), "var(--danger)") : "") : ""}
        ${p.openCount === 0 ? `<p class="muted" style="margin:4px 0 0">Nothing outstanding.</p>` : ""}
      </div>`;
    }
    html += `</div>`;
    if (open) {
      p.loans.filter(l => l.status !== "closed").forEach(l => { html += loanCard(l, loanStats(l)); });
      html += closedLoansHtml(p.loans.filter(l => l.status === "closed").map(l => ({ l, s: loanStats(l) })));
    }
  });
  return html;
}

/* ==================== loans (money you borrowed or lent) ==================== */
// Each loan has `dir`: "borrow" (you owe; the default for older loans) or "lend" (owed to you).
// `lender` holds the other person's name in both cases.
function loanById(id) { return (DB.goals.loans || []).find(l => l.id === id); }
function isLend(loan) { return !!loan && loan.dir === "lend"; }
function loanTypes(loan) { return isLend(loan) ? { out: "lend", back: "collect", interest: "income" } : { out: "borrow", back: "repay", interest: "expense" }; }
// Same day next month(s); 31 Jan + 1 month = 28/29 Feb
function addMonthsIso(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const total = (m - 1) + n;
  const ty = y + Math.floor(total / 12), tm = ((total % 12) + 12) % 12;
  const day = Math.min(d, new Date(ty, tm + 1, 0).getDate());
  return ty + "-" + String(tm + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}
// Interest is charged every full month on what was still outstanding at the start of that month
function loanStats(loan) {
  const today = todayIso();
  const asOf = (loan.status === "closed" && loan.closedDate && loan.closedDate < today) ? loan.closedDate : today;
  const ty = loanTypes(loan);
  const reps = DB.txns.filter(t => t.type === ty.back && t.loanId === loan.id);
  const repaid = reps.reduce((sum, t) => sum + t.amount, 0);
  const outstanding = Math.max(0, loan.principal - repaid);
  const rate = Number(loan.rate) || 0;
  let accrued = 0, cycles = 0;
  if (rate > 0) {
    for (let n = 1; n <= 600; n++) {
      if (addMonthsIso(loan.date, n) > asOf) break;
      const start = addMonthsIso(loan.date, n - 1);
      const base = loan.principal - reps.filter(t => t.date <= start).reduce((sum, t) => sum + t.amount, 0);
      accrued += Math.max(0, base) * rate / 100;
      cycles = n;
    }
  }
  const interestPaid = DB.txns.filter(t => t.loanId === loan.id && t.type === ty.interest).reduce((sum, t) => sum + t.amount, 0);
  let interestDue = accrued - interestPaid - (loan.waived || 0);
  interestDue = interestDue < 1 ? 0 : Math.round(interestDue);
  const monthly = Math.round(outstanding * rate / 100);
  const nextDate = (rate > 0 && outstanding > 0 && loan.status !== "closed") ? addMonthsIso(loan.date, cycles + 1) : null;
  return { outstanding, repaid, accrued, interestPaid, interestDue, monthly, nextDate, rate, totalOwed: outstanding + interestDue };
}
// A loan closes itself once nothing is outstanding, and reopens if a payment is undone
function refreshLoanStatus(loan) {
  const s = loanStats(loan);
  if (s.outstanding === 0 && s.interestDue === 0) {
    if (loan.status !== "closed") {
      const dates = DB.txns.filter(t => t.loanId === loan.id).map(t => t.date).sort();
      loan.status = "closed"; loan.closedDate = dates.length ? dates[dates.length - 1] : todayIso();
    }
  } else if (loan.status === "closed") { loan.status = "open"; loan.closedDate = null; }
}
function openDebts(dir) { return DB.goals.loans.filter(l => l.status !== "closed" && (dir === "lend" ? isLend(l) : !isLend(l))).map(l => ({ l, s: loanStats(l) })); }
function openLoans() { return openDebts("borrow"); } // money you owe
function openLends() { return openDebts("lend"); }   // money owed to you
// Which loans you could close right now with the money in hand. Highest interest comes first, and
// cash is never "spent" on an interest-free loan while a costlier loan is still out of reach.
function loanSuggestions(cashInHand) {
  const open = openLoans().sort((a, b) => (b.s.rate - a.s.rate) || (a.s.totalOwed - b.s.totalOwed));
  let cash = cashInHand;
  const canClose = [];
  let short = null;
  for (const o of open) {
    if (cash > 0 && o.s.totalOwed <= cash) { cash -= o.s.totalOwed; canClose.push({ ...o, cashAfter: cash }); }
    else if (o.s.rate > 0 && cashInHand > 0) { short = o; break; }
  }
  return { canClose, short, shortBy: short ? short.s.totalOwed - cash : 0 };
}
function suggestionHtml(sg, withButtons) {
  let h = "";
  sg.canClose.forEach(c => {
    const l = c.l, s = c.s;
    const detail = s.rate > 0 ? `${fmtINR(s.outstanding)} + ${fmtINR(s.interestDue)} interest. Closing it stops ${fmtINR(s.monthly)} of interest every month.` : "It's interest-free, so there's no rush, but you can clear it.";
    h += `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><p style="font-size:13px;margin:0 0 3px"><strong>You can close ${esc(l.lender)} now</strong> for ${fmtINR(s.totalOwed)}.</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 ${withButtons ? 8 : 0}px">${detail} You'd have ${fmtINR(c.cashAfter)} left.</p>${withButtons ? `<button class="btn-primary" style="padding:8px 14px;font-size:12.5px;width:auto;background:var(--loan)" onclick="openLoanPay('${l.id}','close')">Close ${esc(l.lender)}</button>` : ""}</div>`;
  });
  if (sg.short) h += `<p style="font-size:12px;color:var(--ink-soft);margin:10px 0 0">You're ${fmtINR(sg.shortBy)} short of closing <strong>${esc(sg.short.l.lender)}</strong> (${fmtINR(sg.short.s.totalOwed)}), which costs ${fmtINR(sg.short.s.monthly)} every month.</p>`;
  return h;
}

function homeLoansCard(stats) {
  const open = openLoans(), lends = openLends();
  let h = "";
  if (open.length) {
    const owed = open.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = open.reduce((sum, o) => sum + o.s.interestDue, 0);
    const sg = loanSuggestions(stats.cashInHand);
    h += `<div class="card">${sectionLabel("Money you owe","rupee")}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="num" style="font-size:20px;font-weight:700">${fmtINR(owed)}</span><span style="font-size:12px;color:var(--ink-soft)">${open.length} open loan${open.length === 1 ? "" : "s"}</span></div>
      ${due > 0 ? `<p style="font-size:12px;color:var(--danger);margin:4px 0 0">${fmtINR(due)} interest due now</p>` : ""}`;
    if (sg.canClose.length) h += suggestionHtml({ canClose: sg.canClose.slice(0, 1), short: null }, false);
    h += `<button class="btn-ghost" style="width:100%;margin-top:12px;padding:9px;font-size:12.5px" onclick="setLoanView('owe');setTab('loans')">Open Loans</button></div>`;
  }
  if (lends.length) {
    const lent = lends.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = lends.reduce((sum, o) => sum + o.s.interestDue, 0);
    h += `<div class="card">${sectionLabel("Owed to you","rupee")}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="num" style="font-size:20px;font-weight:700">${fmtINR(lent)}</span><span style="font-size:12px;color:var(--ink-soft)">${lends.length} ${lends.length === 1 ? "person" : "people"}</span></div>
      ${due > 0 ? `<p style="font-size:12px;color:var(--brass);margin:4px 0 0">${fmtINR(due)} interest due to you</p>` : ""}
      <button class="btn-ghost" style="width:100%;margin-top:12px;padding:9px;font-size:12.5px" onclick="setLoanView('owed');setTab('loans')">Open Loans</button></div>`;
  }
  return h;
}

function viewLoans(stats) {
  const view = UI.loanView === "owed" ? "owed" : UI.loanView === "people" ? "people" : "owe";
  const chip = (k, label) => `<button class="chip ${view === k ? "on" : ""}" onclick="setLoanView('${k}')">${label}</button>`;
  let html = `<div class="chips">${chip("owe", "I owe")}${chip("owed", "Owed to me")}${chip("people", "People")}</div>`;
  if (view === "people") return html + viewPeople();
  html += `<button class="btn-primary" style="margin-bottom:14px;display:flex;align-items:center;justify-content:center;gap:8px;background:var(--loan)" onclick="openLoanForm('${view === "owed" ? "lend" : "borrow"}')">${icon("plus",15)} ${view === "owed" ? "Lend money" : "Add a loan"}</button>`;
  const debts = openLoans(), lends = openLends();
  if (debts.length && lends.length) {
    const net = lends.reduce((a, o) => a + o.s.totalOwed, 0) - debts.reduce((a, o) => a + o.s.totalOwed, 0);
    html += `<div class="card">${sectionLabel("Net position","rupee")}<p style="font-size:13px;margin:0">${net >= 0 ? `Others owe you <strong>${fmtINR(net)}</strong> more than you owe them.` : `You owe <strong>${fmtINR(-net)}</strong> more than others owe you.`}</p></div>`;
  }
  return html + (view === "owed" ? owedSection() : oweSection(stats));
}

function closedLoansHtml(list) {
  if (!list.length) return "";
  let html = `<div class="card">${sectionLabel("Closed loans")}`;
  list.forEach(o => {
    html += `<div class="row" style="cursor:default"><div><p style="font-size:13px;margin:0">${esc(o.l.lender)}</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">${fmtINR(o.l.principal)}${o.s.interestPaid ? ` + ${fmtINR(o.s.interestPaid)} interest` : ""} \u00b7 closed ${o.l.closedDate ? fmtDateShort(o.l.closedDate) : ""}</p></div>
      <div style="display:flex;align-items:center;gap:8px"><button class="btn-ghost" style="padding:5px 10px;font-size:11.5px" onclick="toggleLoanActivity('${o.l.id}')">Details</button><button onclick="deleteLoan('${o.l.id}')" aria-label="Delete loan" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon("trash",14)}</button></div></div>`;
    if (UI.loanOpenId === o.l.id) html += loanActivityHtml(o.l);
  });
  return html + `</div>`;
}

function oweSection(stats) {
  const loans = DB.goals.loans.filter(l => !isLend(l));
  if (!loans.length) return `<div class="card"><p class="muted" style="margin:0">Borrowed money from a friend or a lender? Add it here. It isn't counted as income, it stays on this page until you pay it back, and you can track monthly interest too.</p></div>`;
  const open = openLoans(), closed = loans.filter(l => l.status === "closed").map(l => ({ l, s: loanStats(l) }));
  let html = "";
  if (open.length) {
    const owed = open.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = open.reduce((sum, o) => sum + o.s.interestDue, 0);
    const monthly = open.reduce((sum, o) => sum + o.s.monthly, 0);
    html += `<div class="card">${sectionLabel("You owe","rupee")}
      <p class="num" style="font-size:26px;font-weight:700;margin:0">${fmtINR(owed + due)}</p>
      <p style="font-size:12px;color:var(--ink-soft);margin:4px 0 0">${fmtINR(owed)} borrowed${due > 0 ? ` + <span style="color:var(--danger)">${fmtINR(due)} interest due</span>` : ""}${monthly > 0 ? ` \u00b7 costs ${fmtINR(monthly)} a month` : ""}</p></div>`;
    const sg = loanSuggestions(stats.cashInHand);
    if (sg.canClose.length || sg.short) html += `<div class="card">${sectionLabel("Smart suggestion","bolt")}${suggestionHtml(sg, true)}</div>`;
    open.forEach(o => html += loanCard(o.l, o.s));
  }
  return html + closedLoansHtml(closed);
}

function owedSection() {
  const loans = DB.goals.loans.filter(l => isLend(l));
  if (!loans.length) return `<div class="card"><p class="muted" style="margin:0">Lent money to a friend? Add it here so you don't forget. It isn't counted as spending, it stays on this page until it comes back, and you can track monthly interest too.</p></div>`;
  const open = openLends(), closed = loans.filter(l => l.status === "closed").map(l => ({ l, s: loanStats(l) }));
  let html = "";
  if (open.length) {
    const lent = open.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = open.reduce((sum, o) => sum + o.s.interestDue, 0);
    const monthly = open.reduce((sum, o) => sum + o.s.monthly, 0);
    html += `<div class="card">${sectionLabel("Owed to you","rupee")}
      <p class="num" style="font-size:26px;font-weight:700;margin:0">${fmtINR(lent + due)}</p>
      <p style="font-size:12px;color:var(--ink-soft);margin:4px 0 0">${fmtINR(lent)} lent${due > 0 ? ` + <span style="color:var(--brass)">${fmtINR(due)} interest due to you</span>` : ""}${monthly > 0 ? ` \u00b7 earns ${fmtINR(monthly)} a month` : ""}</p></div>`;
    open.forEach(o => html += loanCard(o.l, o.s));
  }
  return html + closedLoansHtml(closed);
}

function loanActivityHtml(loan) {
  const acts = DB.txns.filter(t => t.loanId === loan.id).sort((a, b) => b.date.localeCompare(a.date));
  if (!acts.length) return `<p class="muted" style="margin:8px 0">No activity yet.</p>`;
  const label = (t) => ({ borrow: "Borrowed", repay: "Principal repaid", lend: "Lent", collect: "Principal collected", expense: "Interest paid", income: "Interest received" })[t.type] || t.type;
  return `<div style="background:var(--paper);border-radius:10px;padding:4px 10px;margin:8px 0">${acts.map(t => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;font-size:12.5px"><span>${label(t)} <span style="color:var(--ink-faint)">\u00b7 ${fmtDateShort(t.date)}</span></span><span style="display:flex;align-items:center;gap:8px"><span class="num" style="font-weight:700">${fmtINR(t.amount)}</span><button onclick="undoLoanTxn('${t.id}')" aria-label="Remove" style="border:none;background:none;cursor:pointer;padding:2px;color:var(--ink-faint)">${icon("trash",13)}</button></span></div>`).join("")}</div>`;
}

function loanCard(loan, s) {
  const hasRate = s.rate > 0, lend = isLend(loan);
  return `<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
      <div style="min-width:0"><p style="font-size:15px;font-weight:700;margin:0">${esc(loan.lender)}</p>
        <p style="font-size:11.5px;color:var(--ink-soft);margin:2px 0 0">${lend ? "Lent" : "Borrowed"} ${fmtINR(loan.principal)} on ${fmtDateShort(loan.date)}${loan.note ? " \u00b7 " + esc(loan.note) : ""}</p></div>
      <span class="pill" style="background:${hasRate ? "var(--brass-tint)" : "var(--saving-tint)"};color:${hasRate ? "var(--brass)" : "var(--saving)"};flex-shrink:0">${hasRate ? esc(String(loan.rate)) + "% / month" : "No interest"}</span>
    </div>
    <div class="flex-gap" style="margin-bottom:8px">
      <div class="metric" style="flex:1"><p style="font-size:11px;color:var(--ink-soft);margin:0 0 3px">${lend ? "Still owed to you" : "You still owe"}</p><p class="num" style="font-size:17px;font-weight:700;margin:0">${fmtINR(s.outstanding)}</p></div>
      ${hasRate ? `<div class="metric" style="flex:1"><p style="font-size:11px;color:var(--ink-soft);margin:0 0 3px">${lend ? "Interest due to you" : "Interest due now"}</p><p class="num" style="font-size:17px;font-weight:700;margin:0;color:${s.interestDue > 0 ? (lend ? "var(--brass)" : "var(--danger)") : "var(--ink)"}">${fmtINR(s.interestDue)}</p></div>` : ""}
    </div>
    ${hasRate && s.nextDate ? `<p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 4px">${lend ? "Earns" : "Costs"} ${fmtINR(s.monthly)} every month \u00b7 next interest on ${fmtDateShort(s.nextDate)}</p>` : ""}
    ${s.repaid || s.interestPaid ? `<p style="font-size:11.5px;color:var(--ink-faint);margin:0 0 4px">${lend ? "Received" : "Paid"} so far: ${fmtINR(s.repaid)} principal${hasRate ? ` \u00b7 ${fmtINR(s.interestPaid)} interest` : ""}</p>` : ""}
    <div class="flex-gap" style="margin-top:10px;flex-wrap:wrap">
      ${hasRate ? `<button class="btn-ghost" style="flex:1;padding:9px 6px;font-size:12.5px" onclick="openLoanPay('${loan.id}','interest')">${lend ? "Got interest" : "Pay interest"}</button>` : ""}
      <button class="btn-ghost" style="flex:1;padding:9px 6px;font-size:12.5px" onclick="openLoanPay('${loan.id}','principal')">${lend ? "Got money back" : "Repay"}</button>
      <button class="btn-primary" style="flex:1;padding:9px 6px;font-size:12.5px;width:auto;background:var(--loan)" onclick="openLoanPay('${loan.id}','close')">${lend ? "Mark as paid" : "Close loan"}</button>
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:10px">
      <button onclick="toggleLoanActivity('${loan.id}')" style="background:none;border:none;color:var(--ink-soft);font-size:12px;cursor:pointer;padding:0;font-family:inherit">${UI.loanOpenId === loan.id ? "Hide activity" : "Show activity"}</button>
      <button onclick="deleteLoan('${loan.id}')" aria-label="Delete loan" style="border:none;background:none;cursor:pointer;padding:2px;color:var(--ink-faint)">${icon("trash",14)}</button>
    </div>
    ${UI.loanOpenId === loan.id ? loanActivityHtml(loan) : ""}
  </div>`;
}

function viewLoanSheet() {
  const lend = UI.loanFormDir === "lend";
  const accts = DB.goals.accounts;
  const def = acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount;
  return `<div class="sheet-backdrop" onclick="closeLoanForm()"><div class="sheet" onclick="event.stopPropagation()">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <p style="font-size:16px;font-weight:700;margin:0">${lend ? "Lend money" : "Add a loan"}</p>
      <button onclick="closeLoanForm()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close",18)}</button>
    </div>
    <p class="muted" style="margin:0 0 14px">${lend ? "Money you gave to someone. It isn't counted as spending, and you'll see it here until it's paid back to you." : "Money you borrowed. It is not counted as income, and you'll see it here until it's paid back."}</p>
    <div style="display:flex;flex-direction:column;gap:12px">
      <div><label class="fl">${lend ? "Who did you lend to?" : "Who did you borrow from?"}</label><input id="loanLender" type="text" placeholder="${lend ? "e.g. Arun, cousin" : "e.g. Ravi, Mom, Muthoot"}"/></div>
      <div class="flex-gap">
        <div style="flex:1"><label class="fl">Amount (\u20B9)</label><input id="loanAmount" type="number" min="0" step="100" placeholder="0" oninput="updateLoanPreview()"/></div>
        <div style="flex:1"><label class="fl">Date</label><input id="loanDate" type="date" value="${todayIso()}"/></div>
      </div>
      <div><label class="fl">Interest</label><select id="loanType" onchange="onLoanTypeChange()"><option value="none">No interest (friend / family)</option><option value="monthly">Monthly interest</option></select></div>
      <div id="loanRateWrap" style="display:none"><label class="fl">Interest per month (%)</label><input id="loanRate" type="number" min="0" step="0.1" placeholder="e.g. 2" oninput="updateLoanPreview()"/><p id="loanPreview" style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0"></p><p style="font-size:11px;color:var(--ink-faint);margin:4px 0 0">Charged every full month on what is still outstanding. ${lend ? "They can pay just the interest each month and keep the principal." : "You can pay just the interest each month and keep the principal."}</p></div>
      <div><label class="fl">${lend ? "Money paid from" : "Money received into"}</label><select id="loanAccount">${accts.map(a => `<option value="${esc(a.id)}" ${a.id === def ? "selected" : ""}>${esc(a.name)}</option>`).join("")}<option value="">${lend ? "Don't take from my accounts (I lent it before tracking)" : "Don't add to my accounts (I already had this money)"}</option></select></div>
      <div><label class="fl">Note (optional)</label><input id="loanNote" type="text" placeholder="${lend ? "e.g. for his fees" : "e.g. for laptop"}"/></div>
      <p id="loanError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
    </div>
    <div class="flex-gap" style="margin-top:18px"><button onclick="closeLoanForm()" class="btn-ghost" style="flex:1">Cancel</button><button onclick="submitLoan()" class="btn-primary" style="flex:1;background:var(--loan)">${lend ? "Add" : "Add loan"}</button></div>
  </div></div>`;
}

function viewLoanPaySheet() {
  const p = UI.loanPay, loan = loanById(p.id);
  if (!loan) return "";
  const lend = isLend(loan);
  const s = loanStats(loan);
  const def = acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount;
  const titles = lend ? { interest: "Interest received", principal: "Money collected back", close: "Mark as fully paid back" } : { interest: "Pay interest", principal: "Repay what you owe", close: "Close this loan" };
  let body = "";
  if (p.mode === "interest") {
    body = `<p class="muted" style="margin:0 0 12px">Interest only. ${lend ? "They'll still owe you" : "You'll still owe"} ${fmtINR(s.outstanding)} afterwards.</p>
      <div><label class="fl">Interest amount (\u20B9)</label><input id="lpAmount" type="number" min="0" step="1" value="${s.interestDue || s.monthly}"/></div>`;
  } else if (p.mode === "principal") {
    body = `<p class="muted" style="margin:0 0 12px">${lend ? "They owe you" : "You owe"} ${fmtINR(s.outstanding)}${s.interestDue ? ` plus ${fmtINR(s.interestDue)} interest (${lend ? "received" : "paid"} separately)` : ""}.</p>
      <div><label class="fl">${lend ? "Amount collected" : "Amount to repay"} (\u20B9)</label><input id="lpAmount" type="number" min="0" step="1" value="${s.outstanding}"/></div>`;
  } else {
    body = `<div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0"><span style="color:var(--ink-soft)">${lend ? "Still owed to you" : "Borrowed amount still owed"}</span><span class="num" style="font-weight:700">${fmtINR(s.outstanding)}</span></div>
      ${s.rate > 0 ? `<div style="margin-top:8px"><label class="fl">${lend ? "Interest received now" : "Interest to pay now"} (\u20B9)</label><input id="lpInterest" type="number" min="0" step="1" value="${s.interestDue}" oninput="updateCloseTotal()"/><p style="font-size:11px;color:var(--ink-faint);margin:5px 0 0">Interest due is ${fmtINR(s.interestDue)}. Lower it if ${lend ? "you waived" : "the lender waived"} some.</p></div>` : ""}
      <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;padding-top:10px;margin-top:10px;border-top:1px solid var(--line)"><span>${lend ? "Total to receive" : "Total to pay"}</span><span class="num" id="lpTotal">${fmtINR(s.totalOwed)}</span></div>`;
  }
  const btn = lend ? { close: "Collect & close", interest: "Receive interest", principal: "Collect" } : { close: "Pay & close", interest: "Pay interest", principal: "Repay" };
  return `<div class="sheet-backdrop" onclick="closeLoanPay()"><div class="sheet" onclick="event.stopPropagation()">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <p style="font-size:16px;font-weight:700;margin:0">${titles[p.mode]} \u00b7 ${esc(loan.lender)}</p>
      <button onclick="closeLoanPay()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close",18)}</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px">
      ${body}
      <div><label class="fl">${lend ? "Receive into" : "Pay from"}</label><select id="lpAccount">${accountOptions(def)}</select></div>
      <div><label class="fl">Date</label><input id="lpDate" type="date" value="${todayIso()}"/></div>
      <p id="lpError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
    </div>
    <div class="flex-gap" style="margin-top:18px"><button onclick="closeLoanPay()" class="btn-ghost" style="flex:1">Cancel</button><button onclick="submitLoanPay()" class="btn-primary" style="flex:1;background:var(--loan)">${btn[p.mode]}</button></div>
  </div></div>`;
}

/* ==================== add/edit sheet ==================== */
function accountOptions(selected) {
  const bal = accountBalances();
  return DB.goals.accounts.map(a => `<option value="${esc(a.id)}" ${a.id===selected?"selected":""}>${esc(a.name)} \u2014 ${fmtINR(bal[a.id])}</option>`).join("");
}
function sheetNeedsAccount(type) { return type === "income" || type === "expense" || (type === "saving" && UI.formSource !== "external"); }
function accountBlock(type) {
  if (!sheetNeedsAccount(type)) return "";
  return `<div><label class="fl">${type === "income" ? "Received in" : "Paid from"}</label><select id="fAccount" onchange="UI.formAccount=this.value">${accountOptions(UI.formAccount)}</select></div>`;
}
function sourceBlock(type) {
  if (type !== "saving") return "";
  return `<div>
    <label class="fl">Where did this money come from?</label>
    <div class="flex-gap" id="sourceButtons">
      <button type="button" class="srcbtn ${UI.formSource!=='external'?'on-income':''}" onclick="setSheetSource('income')">From cash in hand</button>
      <button type="button" class="srcbtn ${UI.formSource==='external'?'on-external':''}" onclick="setSheetSource('external')">Outside income</button>
    </div>
    <p id="sourceHint" style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">${UI.formSource==='external'
      ? "Won't reduce your cash in hand \u2014 use this for side-hustle earnings or money invested directly, that never sat in your account as tracked income."
      : "Will reduce your cash in hand, since this money is coming out of income you've already logged."}</p>
  </div>`;
}
function presetBlock(type) {
  if (UI.editingId) return "";
  const list = DB.goals.presets.filter(p => p.type === type);
  if (!list.length) return "";
  return `<div><label class="fl">Quick fill</label><div class="chips" style="margin:0">${list.map(p => `<button type="button" class="chip" onclick="applyPreset('${p.id}')">${esc(p.label)} ${fmtINR(p.amount)}</button>`).join("")}</div></div>`;
}

function viewSheet() {
  const editingTxn = UI.editingId ? DB.txns.find(t=>t.id===UI.editingId) : null;
  const type = UI.formType;
  const meta = TYPE_META[type];
  const amt = editingTxn ? editingTxn.amount : "";
  const date = editingTxn ? editingTxn.date : todayIso();
  const note = editingTxn ? (editingTxn.note||"") : "";
  const cats = catsFor(type).slice();
  if (editingTxn && editingTxn.type === type && editingTxn.category && !cats.includes(editingTxn.category)) cats.push(editingTxn.category);

  const typeButtons = ["income","expense","saving"].map(t => {
    const m = TYPE_META[t]; const on = type===t;
    return `<button class="tabbtn ${on?'on':''}" style="${on?`background:${m.tint};color:${m.color}`:''}" onclick="setSheetType('${t}')">${m.label}</button>`;
  }).join("");

  return `<div class="sheet-backdrop" onclick="closeSheet()">
    <div class="sheet" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <p style="font-size:16px;font-weight:700;margin:0">${editingTxn?"Edit entry":"Add entry"}</p>
        <button onclick="closeSheet()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <div class="flex-gap" style="margin-bottom:14px" id="typeButtons">${typeButtons}</div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div id="presetWrap">${presetBlock(type)}</div>
        <div><label class="fl">Amount (\u20B9)</label><input id="fAmount" type="number" min="0" step="1" placeholder="0" value="${amt}"/></div>
        <div><label class="fl">Category</label><select id="fCategory" onchange="suggestKind()">${cats.map(c=>`<option value="${esc(c)}" ${editingTxn&&editingTxn.category===c?'selected':''}>${esc(c)}</option>`).join("")}</select></div>
        <div id="kindWrap">${kindBlock(type)}</div>
        <div id="sourceWrap">${sourceBlock(type)}</div>
        <div id="accountWrap">${accountBlock(type)}</div>
        <div><label class="fl">Date</label><input id="fDate" type="date" value="${date}"/></div>
        <div><label class="fl">Note (optional)</label><input id="fNote" type="text" placeholder="e.g. groceries, monthly SIP" value="${esc(note)}"/></div>
        <p id="fError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:18px">
        ${editingTxn
          ? `<button onclick="doDeleteTxn()" aria-label="Delete" class="btn-ghost" style="width:46px;flex:0 0 auto;color:var(--danger);display:flex;align-items:center;justify-content:center">${icon('trash',16)}</button>`
          : `<button onclick="closeSheet()" class="btn-ghost" style="flex:1">Cancel</button>`}
        <button onclick="submitSheet()" class="btn-primary" style="flex:1;background:${meta.color}">${editingTxn?"Save changes":`Add ${meta.label.toLowerCase()}`}</button>
      </div>
    </div>
  </div>`;
}

// Transfer money between your own accounts (doesn't change total cash in hand)
function viewTransferSheet() {
  const t = UI.editingTransferId ? DB.txns.find(x => x.id === UI.editingTransferId) : null;
  const accts = DB.goals.accounts;
  const from = t ? resolveAcct(t.from) : (acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount);
  const to = t ? resolveAcct(t.to) : (accts.find(a => a.id !== from) || accts[0]).id;
  return `<div class="sheet-backdrop" onclick="closeTransfer()">
    <div class="sheet" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <p style="font-size:16px;font-weight:700;margin:0">${t ? "Edit transfer" : "Transfer between accounts"}</p>
        <button onclick="closeTransfer()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <p class="muted" style="margin:0 0 16px">Moves money between your own accounts, like withdrawing cash from the bank. Your total cash in hand stays the same.</p>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="flex-gap">
          <div style="flex:1"><label class="fl">From</label><select id="tFrom">${accountOptions(from)}</select></div>
          <div style="flex:1"><label class="fl">To</label><select id="tTo">${accountOptions(to)}</select></div>
        </div>
        <div><label class="fl">Amount (\u20B9)</label><input id="tAmount" type="number" min="0" step="1" placeholder="0" value="${t ? t.amount : ""}"/></div>
        <div><label class="fl">Date</label><input id="tDate" type="date" value="${t ? t.date : todayIso()}"/></div>
        <div><label class="fl">Note (optional)</label><input id="tNote" type="text" placeholder="e.g. ATM withdrawal" value="${t ? esc(t.note||"") : ""}"/></div>
        <p id="tError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:18px">
        ${t ? `<button onclick="deleteTransfer()" aria-label="Delete transfer" class="btn-ghost" style="width:46px;flex:0 0 auto;color:var(--danger);display:flex;align-items:center;justify-content:center">${icon('trash',16)}</button>` : `<button onclick="closeTransfer()" class="btn-ghost" style="flex:1">Cancel</button>`}
        <button onclick="submitTransfer()" class="btn-primary" style="flex:1">${t ? "Save changes" : "Transfer"}</button>
      </div>
    </div>
  </div>`;
}

// Manage accounts: rename, match to your real balance, choose the default, add or remove
function viewAccountsSheet() {
  const bal = accountBalances();
  const rows = DB.goals.accounts.map(a => {
    const isDef = a.id === DB.goals.defaultAccount;
    return `<div style="padding:12px 0;border-bottom:1px solid var(--line)">
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
        <input type="text" value="${esc(a.name)}" onchange="renameAccount('${a.id}', this.value)" style="flex:1;font-weight:700"/>
        <button onclick="deleteAccount('${a.id}')" aria-label="Delete account" style="border:none;background:none;cursor:pointer;padding:6px;color:var(--ink-faint)">${icon('trash',15)}</button>
      </div>
      <div class="flex-gap" style="align-items:flex-end">
        <div style="flex:1"><label class="fl">Balance (\u20B9)</label><input type="number" step="1" value="${bal[a.id]}" onchange="setAccountBalance('${a.id}', this.value)"/></div>
        ${isDef ? `<span class="pill" style="background:var(--saving-tint);color:var(--saving);margin-bottom:12px">Used for new entries</span>` : `<button class="btn-ghost" style="padding:0 12px;height:40px;font-size:12.5px" onclick="makeDefaultAccount('${a.id}')">Use for new entries</button>`}
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink-soft);margin-top:8px"><input type="checkbox" ${a.credit ? "checked" : ""} onchange="setAccountCredit('${a.id}', this.checked)"/> Can go below zero (credit card)</label>
    </div>`;
  }).join("");
  return `<div class="sheet-backdrop" onclick="closeAccounts()">
    <div class="sheet" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <p style="font-size:16px;font-weight:700;margin:0">Your accounts</p>
        <button onclick="closeAccounts()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <p class="muted" style="margin:0 0 4px">Balances come from your entries. Type your real balance to match it \u2014 the starting balance adjusts to make up the difference.</p>
      ${rows}
      <div style="margin-top:16px"><label class="fl">Add an account</label>
        <div class="flex-gap"><input id="newAcctName" type="text" placeholder="e.g. Credit card, Wallet" style="flex:1"/><input id="newAcctBal" type="number" step="1" placeholder="Balance" style="width:100px"/></div>
        <p id="acctError" style="font-size:12px;color:var(--danger);margin:8px 0 0;display:none"></p>
        <button class="btn-primary" style="margin-top:10px" onclick="addAccount()">Add account</button>
      </div>
    </div>
  </div>`;
}

function viewWithdrawSheet() {
  return `<div class="sheet-backdrop" onclick="closeWithdraw()">
    <div class="sheet" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <p style="font-size:16px;font-weight:700;margin:0">Withdraw from savings</p>
        <button onclick="closeWithdraw()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <p class="muted" style="margin:0 0 16px">Moves money back into your cash in hand — for whenever you need to dip into savings.</p>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div><label class="fl">Amount (\u20B9)</label><input id="wAmount" type="number" min="0" step="1" placeholder="0"/></div>
        <div><label class="fl">Withdraw from which saving?</label><select id="wCategory">${savingCategories().map(c=>`<option value="${esc(c)}">${esc(c)} \u2014 net saved ${fmtINR(netSavedFor(c))}</option>`).join("")}</select></div>
        <div><label class="fl">Add to which account?</label><select id="wAccount">${accountOptions(DB.goals.defaultAccount)}</select></div>
        <div><label class="fl">Date</label><input id="wDate" type="date" value="${todayIso()}"/></div>
        <div><label class="fl">Note (optional)</label><input id="wNote" type="text" placeholder="e.g. medical expense, needed cash"/></div>
        <p id="wError" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:18px">
        <button onclick="closeWithdraw()" class="btn-ghost" style="flex:1">Cancel</button>
        <button onclick="submitWithdraw()" class="btn-primary" style="flex:1;background:var(--withdraw)">Withdraw to cash</button>
      </div>
    </div>
  </div>`;
}
function netSavedFor(cat) {
  const inflow = DB.txns.filter(t=>t.type==="saving"&&t.category===cat).reduce((s,t)=>s+t.amount,0);
  const out = DB.txns.filter(t=>t.type==="withdrawal"&&t.category===cat).reduce((s,t)=>s+t.amount,0);
  return inflow - out;
}

/* ==================== auth screen ==================== */
function viewAuth() {
  const isLogin = AUTH.mode === "login";
  const pwType = UI.pwVisible ? "text" : "password";
  const pwIcon = UI.pwVisible ? "eyeOff" : "eye";
  return `<div class="auth-wrap"><div class="auth-shell">
    <div class="auth-brand-panel">
      <div class="rule"></div>
      <div>
        <img src="icon-192.png" class="auth-brand-logo" alt="PennyLog"/>
        <p class="auth-brand-title">PennyLog</p>
        <p class="auth-brand-sub">Track what you earn, spend, save and owe — your accounts, SIPs, goals and loans, all in one ledger.</p>
      </div>
      <div>
        <div class="auth-brand-feature">${icon('repeat',16)} Recurring bills logged automatically</div>
        <div class="auth-brand-feature">${icon('shield',16)} 80C tax-saving progress built in</div>
        <div class="auth-brand-feature">${icon('download',16)} Withdraw from savings anytime</div>
      </div>
    </div>
    <div class="auth-card">
      <div class="auth-mobile-logo"><img src="icon-192.png" alt="PennyLog"/><span>PennyLog</span></div>
      <p class="auth-eyebrow">${isLogin?"Welcome back":"Get started"}</p>
      <p class="auth-title">${isLogin?"Log in to your ledger":"Create your account"}</p>
      <button type="button" class="btn-google" onclick="doGoogleSignIn()"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg> Continue with Google</button>
      <div class="auth-divider"><div class="line"></div><span>or use email</span><div class="line"></div></div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div><label class="fl">Email</label><input id="authEmail" type="email" placeholder="you@example.com" autocomplete="email"/></div>
        <div><label class="fl">Password</label>
          <div class="auth-field-wrap">
            <input id="authPassword" type="${pwType}" placeholder="At least 6 characters" autocomplete="${isLogin?'current-password':'new-password'}" style="padding-right:40px"/>
            <button type="button" class="auth-toggle-pw" onclick="togglePwVisible()" aria-label="Toggle password visibility">${icon(pwIcon,17)}</button>
          </div>
        </div>
        ${AUTH.error ? `<p style="font-size:12px;color:var(--danger);margin:0">${esc(AUTH.error)}</p>` : ""}
      </div>
      <button class="btn-primary" style="margin-top:18px" onclick="submitAuth()">${isLogin?"Log in":"Sign up"}</button>
      <div class="auth-divider"><div class="line"></div></div>
      <div style="display:flex;justify-content:space-between;margin-top:6px">
        <button onclick="toggleAuthMode()" style="background:none;border:none;color:var(--ink-soft);font-size:12.5px;cursor:pointer;padding:0;font-family:inherit">${isLogin?"Need an account? Sign up":"Have an account? Log in"}</button>
        ${isLogin ? `<button onclick="doForgotPassword()" style="background:none;border:none;color:var(--ink-soft);font-size:12.5px;cursor:pointer;padding:0;font-family:inherit">Forgot password?</button>` : ""}
      </div>
      <p style="font-size:11px;color:var(--ink-faint);margin:18px 0 0">Your data is stored under this account and synced automatically across any device where you log in.</p>
    </div>
  </div></div>`;
}
function doGoogleSignIn() {
  if (!window.__fb || !window.__fb.signInWithGoogle) { AUTH.error = "Google sign-in isn't ready yet. Try again in a moment."; render(); return; }
  AUTH.error = "";
  window.__fb.signInWithGoogle().catch((e) => { AUTH.error = friendlyAuthError(e && e.code); render(); });
}
function togglePwVisible() {
  UI.pwVisible = !UI.pwVisible;
  const input = document.getElementById("authPassword");
  const btn = document.querySelector(".auth-toggle-pw");
  if (input) input.type = UI.pwVisible ? "text" : "password";
  if (btn) btn.innerHTML = icon(UI.pwVisible ? "eyeOff" : "eye", 17);
}

/* ==================== master render ==================== */
function render() {
  if (!AUTH.ready) {
    document.getElementById("root").innerHTML = `<div class="auth-wrap"><p class="muted">Loading…</p></div>`;
    return;
  }
  if (!AUTH.user) {
    document.getElementById("root").innerHTML = viewAuth();
    return;
  }

  if (LOCK.mode === "unlock") { document.getElementById("root").innerHTML = viewLockScreen(); return; }

  const stats = computeStats();
  const tabs = [
    ["home","home","Home"],
    ["income","income","Income"],
    ["expenses","expense","Spend"],
    ["savings","savings","Savings"],
    ["loans","rupee","Loans"],
    ["history","history","History"],
    ["goals","goals","Goals"],
    ["about","about","About"],
  ];
  let body = "";
  if (UI.tab==="home") body = viewHome(stats);
  else if (UI.tab==="income") body = viewIncome(stats);
  else if (UI.tab==="expenses") body = viewList("expense","No expenses logged yet.");
  else if (UI.tab==="savings") body = viewList("saving","No savings or investments logged yet.");
  else if (UI.tab==="loans") body = viewLoans(stats);
  else if (UI.tab==="history") body = viewHistory();
  else if (UI.tab==="goals") body = viewGoals(stats);
  else if (UI.tab==="review") body = viewReview();
  else if (UI.tab==="about") body = viewAbout();

  const navHtml = tabs.filter(t => t[0] !== "about").map(([k,ic,label]) => `<button class="navitem ${UI.tab===k?'active':''}" onclick="setTab('${k}')">${icon(ic,17)}<span>${label}</span><span class="dot"></span></button>`).join("");
  const sidebarHtml = tabs.map(([k,ic,label]) => `<button class="sidebar-item ${UI.tab===k?'active':''}" onclick="setTab('${k}')">${icon(ic,18)}<span>${label}</span></button>`).join("");
  const drawerNavHtml = tabs.map(([k,ic,label]) => `<button class="sidebar-item ${UI.tab===k?'active':''}" onclick="setTab('${k}'); closeMobileMenu();">${icon(ic,18)}<span>${label}</span></button>`).join("");

  const dotColor = AUTH.syncState === "synced" ? "#8FCBA6" : AUTH.syncState === "error" ? "#E08A73" : "var(--brass-solid)";
  const syncText = AUTH.syncState === "synced" ? "Synced" : AUTH.syncState === "error" ? "Sync error" : "Connecting";

  const appHtml = `
    <div class="app">
      <div class="cover">
        <button class="menu-btn" onclick="openMobileMenu()" aria-label="Open menu">${icon('menu',18)}</button>
        <div class="cover-top">
          <div>
            <p class="cover-label">Cash in hand</p>
            <p class="cover-amt">${fmtINR(stats.cashInHand)}</p>
            <div class="sync-chip"><span class="sync-dot" style="background:${dotColor}"></span>${syncText}</div>
          </div>
          ${sparkline(stats.days)}
        </div>
        <div class="cover-sub">
          <p><span class="l">Total income</span><span class="v">${fmtINR(stats.totalIncome)}</span></p>
          <p><span class="l">Saved / invested</span><span class="v" style="color:#8FCBA6">${fmtINR(stats.totalSaving)}</span></p>
        </div>
        <div class="cover-rule"></div>
      </div>
      <div class="content">${body}<div style="height:10px"></div></div>
      <div class="navbar">${navHtml}</div>
    </div>`;

  document.getElementById("root").innerHTML = `
    <div class="shell with-sidebar">
      <div class="sidebar desktop-sidebar">
        <div class="sidebar-brand"><img src="icon-192.png" alt="PennyLog"/><span class="name">PennyLog</span></div>
        <div class="sidebar-nav">${sidebarHtml}</div>
        <div class="sidebar-foot">
          <p style="margin:0 0 8px;word-break:break-all">${esc(AUTH.user.email)}</p>
          <button class="btn-ghost" style="width:100%;padding:8px;font-size:12.5px" onclick="doSignOut()">Sign out</button>
        </div>
      </div>
      <div class="app-col">${appHtml}</div>
    </div>
    <div class="drawer-backdrop ${UI.mobileMenuOpen?'open':''}" onclick="closeMobileMenu()"></div>
    <div class="drawer ${UI.mobileMenuOpen?'open':''}">
      <div class="sidebar-brand"><img src="icon-192.png" alt="PennyLog"/><span class="name">PennyLog</span></div>
      <div class="sidebar-nav">${drawerNavHtml}</div>
      <div class="sidebar-foot">
        <p style="margin:0 0 8px;word-break:break-all">${esc(AUTH.user.email)}</p>
        <button class="btn-ghost" style="width:100%;padding:8px;font-size:12.5px" onclick="doSignOut()">Sign out</button>
      </div>
    </div>
    ${UI.showForm ? viewSheet() : ""}
    ${UI.showWithdraw ? viewWithdrawSheet() : ""}
    ${UI.showTransfer ? viewTransferSheet() : ""}
    ${UI.showAccounts ? viewAccountsSheet() : ""}
    ${UI.showLoanForm ? viewLoanSheet() : ""}
    ${UI.loanPay ? viewLoanPaySheet() : ""}
    ${CSV ? viewCsvSheet() : ""}
    ${LOCK.mode ? viewLockScreen() : ""}
  `;
  setupSwipeGestures();
}

/* ==================== auth actions ==================== */
function toggleAuthMode() { AUTH.mode = AUTH.mode === "login" ? "signup" : "login"; AUTH.error = ""; render(); }
function submitAuth() {
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  if (!email || !password) { AUTH.error = "Enter both email and password."; render(); return; }
  const { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword } = window.__fb;
  const action = AUTH.mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword;
  action(auth, email, password).catch((e) => {
    AUTH.error = friendlyAuthError(e.code);
    render();
  });
}
function friendlyAuthError(code) {
  const map = {
    "auth/invalid-email": "That email doesn't look right.",
    "auth/user-not-found": "No account with that email — try signing up.",
    "auth/wrong-password": "Wrong password.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/email-already-in-use": "An account already exists — try logging in.",
    "auth/weak-password": "Password should be at least 6 characters.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/cancelled-popup-request": "Google sign-in was cancelled.",
    "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
    "auth/unauthorized-domain": "This site isn't allowed for sign-in yet. Add it under Authentication > Settings > Authorized domains in Firebase.",
    "auth/operation-not-allowed": "That sign-in method isn't turned on in Firebase yet.",
    "auth/account-exists-with-different-credential": "That email already has an account with a password. Log in with your password.",
    "auth/network-request-failed": "No internet connection.",
  };
  return map[code] || "Something went wrong. Try again.";
}
function doForgotPassword() {
  const email = document.getElementById("authEmail").value.trim();
  if (!email) { AUTH.error = "Enter your email above first."; render(); return; }
  window.__fb.sendPasswordResetEmail(window.__fb.auth, email).then(() => {
    AUTH.error = "Password reset email sent — check your inbox.";
    render();
  }).catch((e) => { AUTH.error = friendlyAuthError(e.code); render(); });
}
function doSignOut() {
  if (AUTH.syncState !== "synced" && !confirm("Some changes may not have synced yet. Sign out anyway?")) return;
  if (unsubscribeSnap) { unsubscribeSnap(); unsubscribeSnap = null; }
  // leave nothing behind on a shared device
  DB = normalizeDB(emptyDB());
  localStorage.removeItem(STORE_KEY); localStorage.removeItem(OWNER_KEY); clearPinData(); hideToast(); CSV = null;
  UI.tab = "home"; UI.showForm = false; UI.showWithdraw = false; UI.showTransfer = false; UI.showAccounts = false; UI.showLoanForm = false; UI.loanPay = null; UI.mobileMenuOpen = false;
  window.__fb.signOut(window.__fb.auth);
}

/* ==================== year in review ==================== */
function reviewYears() {
  const ys = new Set(DB.txns.filter(t => !t.auto && t.date).map(t => t.date.slice(0, 4)));
  ys.add(todayIso().slice(0, 4));
  return [...ys].sort();
}
function reviewData(year) {
  const rows = DB.txns.filter(t => !t.auto && t.date && t.date.slice(0, 4) === year);
  const months = [];
  for (let m = 1; m <= 12; m++) months.push({ key: year + "-" + String(m).padStart(2, "0"), income: 0, spent: 0, saved: 0, count: 0 });
  let income = 0, spent = 0, saved = 0, savedCash = 0, withdrawn = 0;
  rows.forEach(t => {
    const m = months[Number(t.date.slice(5, 7)) - 1]; if (!m) return;
    m.count++;
    if (t.type === "income") { income += t.amount; m.income += t.amount; }
    else if (t.type === "expense") { spent += t.amount; m.spent += t.amount; }
    else if (t.type === "saving") { saved += t.amount; m.saved += t.amount; if (t.source !== "external") savedCash += t.amount; }
    else if (t.type === "withdrawal") withdrawn += t.amount;
  });
  months.forEach(m => { m.net = round2(m.income - m.spent); });
  const active = months.filter(m => m.income > 0 || m.spent > 0);
  const best = active.length ? active.reduce((a, b) => (b.net > a.net ? b : a)) : null;
  const worst = active.length ? active.reduce((a, b) => (b.net < a.net ? b : a)) : null;
  const priciest = active.length ? active.reduce((a, b) => (b.spent > a.spent ? b : a)) : null;
  const expenses = rows.filter(t => t.type === "expense");
  return {
    year, rows, months, income: round2(income), spent: round2(spent), saved: round2(saved), savedCash: round2(savedCash), withdrawn: round2(withdrawn),
    savingsRate: income > 0 ? Math.round((savedCash / income) * 100) : null,
    best, worst, priciest, activeMonths: active.length,
    avgSpend: active.length ? round2(spent / active.length) : 0,
    topExpenses: expenses.slice().sort((a, b) => b.amount - a.amount).slice(0, 5),
    biggestIncome: rows.filter(t => t.type === "income").reduce((a, b) => (!a || b.amount > a.amount ? b : a), null),
    expenses,
  };
}
function openReview() { setTab("review"); }
function setReviewYear(y) { UI.reviewYear = y; render(); }
function viewReview() {
  const years = reviewYears();
  const year = years.includes(UI.reviewYear) ? UI.reviewYear : todayIso().slice(0, 4);
  const d = reviewData(year);
  let html = `<button class="btn-ghost" style="padding:7px 12px;font-size:12.5px;margin-bottom:12px" onclick="setTab('history')">\u2190 Back to History</button>`;
  if (years.length > 1) html += `<div class="chips">${years.map(y => `<button class="chip ${y === year ? "on" : ""}" onclick="setReviewYear('${y}')">${y}</button>`).join("")}</div>`;
  if (!d.rows.length) return html + `<div class="card"><p class="muted" style="margin:0">Nothing logged in ${year} yet. Once you add entries, your year in review shows up here.</p></div>`;
  html += `<div class="cover" style="margin-bottom:14px"><p style="font-size:12px;opacity:.7;margin:0">${year} in review</p>
    <p class="num" style="font-size:26px;font-weight:700;margin:4px 0 2px">${fmtINR(d.income - d.spent)} <span style="font-size:13px;font-weight:400;opacity:.7">left after spending</span></p>
    <p style="font-size:12px;opacity:.7;margin:0">${d.rows.length} entries across ${d.activeMonths} active month${d.activeMonths === 1 ? "" : "s"}</p></div>`;
  html += `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px">
    ${metricCard("Income", d.income)}${metricCard("Spent", d.spent)}
    ${metricCard("Saved", d.saved, { note: d.withdrawn > 0 ? fmtINR(d.withdrawn) + " withdrawn" : "" })}
    ${metricCard("Savings rate", d.savingsRate === null ? "\u2014" : d.savingsRate + "%", { note: "of income saved from cash" })}</div>`;
  const dot = (c, l) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--ink-soft)"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span>${l}</span>`;
  html += `<div class="card">${sectionLabel("Month by month")}${groupedBars(d.months)}
    <div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap">${dot("var(--income)", "Income")}${dot("var(--expense)", "Spent")}${dot("var(--saving)", "Saved")}</div></div>`;
  const hl = (label, value, sub) => `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span style="font-size:13px;color:var(--ink-soft)">${label}</span><span style="text-align:right"><span class="num" style="font-size:13.5px;font-weight:700">${value}</span>${sub ? `<span style="display:block;font-size:11px;color:var(--ink-faint)">${sub}</span>` : ""}</span></div>`;
  let h = "";
  if (d.best) h += hl("Best month", monthLong(d.best.key), (d.best.net >= 0 ? fmtINR(d.best.net) + " left over" : fmtINR(-d.best.net) + " overspent"));
  if (d.worst && d.worst !== d.best) h += hl("Toughest month", monthLong(d.worst.key), (d.worst.net >= 0 ? fmtINR(d.worst.net) + " left over" : fmtINR(-d.worst.net) + " overspent"));
  if (d.priciest) h += hl("Highest spending", monthLong(d.priciest.key), fmtINR(d.priciest.spent) + " spent");
  h += hl("Average spend a month", fmtINR(d.avgSpend), "over " + d.activeMonths + " active month" + (d.activeMonths === 1 ? "" : "s"));
  if (d.biggestIncome) h += hl("Biggest income", fmtINR(d.biggestIncome.amount), esc(d.biggestIncome.category) + " \u00b7 " + fmtDateFull(d.biggestIncome.date));
  html += `<div class="card">${sectionLabel("Highlights")}${h}</div>`;
  html += needsWantsCard(d.expenses, "Needs vs wants \u00b7 " + year, d.income);
  html += categoryBreakdownCard(d.expenses, "Where your money went \u00b7 " + year);
  if (d.topExpenses.length) {
    html += `<div class="card">${sectionLabel("Biggest expenses")}${d.topExpenses.map(t => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span style="min-width:0"><span style="display:block;font-size:13px">${esc(t.note || t.category)}</span><span style="display:block;font-size:11px;color:var(--ink-faint)">${esc(t.category)} \u00b7 ${fmtDateFull(t.date)}</span></span><span class="num" style="font-weight:700;font-size:13.5px;color:var(--expense);flex-shrink:0">${fmtINR(t.amount)}</span></div>`).join("")}</div>`;
  }
  return html;
}

/* ==================== CSV import (bank statements) ==================== */
let CSV = null;
const CSV_KEYWORDS = [
  ["Food", /swiggy|zomato|restaurant|cafe|coffee|dominos|domino|pizza|mcdonald|kfc|burger|bakery|biryani|bigbasket|blinkit|zepto|grocer|supermarket|dmart|mess|canteen|hotel/i],
  ["Transport", /uber|\bola\b|rapido|irctc|redbus|metro|petrol|diesel|fuel|bpcl|hpcl|indian oil|fastag|parking|bus|cab\b/i],
  ["Utilities", /electric|bescom|tneb|water bill|\bjio\b|airtel|vodafone|\bvi\b|recharge|broadband|wifi|\bgas\b|dth|postpaid|prepaid/i],
  ["Shopping", /amazon|flipkart|myntra|ajio|meesho|nykaa|decathlon|croma|reliance (digital|trends)|lifestyle/i],
  ["Entertainment", /netflix|spotify|hotstar|prime video|bookmyshow|youtube|inox|pvr|gaming|steam|epic games/i],
  ["Health", /pharma|apollo|medplus|hospital|clinic|diagnostic|lab\b|doctor|dental|gym|cult\.?fit/i],
  ["Rent", /\brent\b|landlord/i],
];
function parseCsv(text) {
  text = String(text || "").replace(/^\uFEFF/, "");
  const lines = text.split(/\r?\n/).filter(l => l.trim()).slice(0, 10);
  const delim = [",", ";", "\t", "|"].map(d => [d, lines.reduce((n, l) => n + (l.split(d).length - 1), 0)]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === delim) { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some(x => x.trim() !== "")) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some(x => x.trim() !== "")) rows.push(row);
  return rows.map(r => r.map(x => x.trim()));
}
function guessHeaderRow(rows) {
  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    const r = rows[i];
    if (r.filter(x => x).length >= 3 && r.some(x => /date/i.test(x)) && r.some(x => /amount|debit|credit|withdraw|deposit|balance|narration|description|particulars|type|category/i.test(x))) return i;
  }
  return 0;
}
function guessCsvMap(headers) {
  const find = (re) => headers.findIndex(h => re.test(h));
  const map = { date: -1, desc: -1, amount: -1, debit: -1, credit: -1, category: -1, type: -1, kind: -1 };
  map.date = headers.findIndex(h => /date/i.test(h) && !/value/i.test(h)); if (map.date < 0) map.date = find(/date/i);
  map.desc = find(/narration|description|particulars|details|remarks|note|memo|payee/i);
  map.debit = find(/debit|withdraw|\bdr\b|paid out|money out/i);
  map.credit = find(/credit|deposit|\bcr\b|paid in|money in/i);
  map.amount = find(/^(txn |transaction )?amount/i);
  map.category = find(/category/i);
  map.type = find(/^(txn |transaction )?type$/i);
  map.kind = find(/^kind$|need.?(or|\/|vs).?want/i);
  const mode = (map.debit >= 0 && map.credit >= 0) ? "split" : (map.type >= 0 && map.amount >= 0) ? "typed" : "single";
  return { map, mode };
}
function parseCsvDate(s, fmt) {
  s = String(s || "").trim(); if (!s) return null;
  let y, m, d, mm;
  if ((mm = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))) { y = +mm[1]; m = +mm[2]; d = +mm[3]; }
  else if ((mm = s.match(/^(\d{1,2})[-\/. ]([A-Za-z]{3,9})[-\/. ,]+(\d{2,4})/))) {
    m = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].indexOf(mm[2].slice(0, 3).toLowerCase()) + 1; d = +mm[1]; y = +mm[3];
  }
  else if ((mm = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))) {
    if (fmt === "mdy") { m = +mm[1]; d = +mm[2]; } else { d = +mm[1]; m = +mm[2]; }
    y = +mm[3];
  }
  else return null;
  if (y < 100) y += 2000;
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}
// "1,200.50", "(500)", "-500", "\u20B9 2,000 Dr", "1500 CR" -> signed number (Dr = out, Cr = in); null if there is no number
function parseCsvAmount(s) {
  let t = String(s == null ? "" : s).trim(); if (!t) return null;
  let neg = /^\(.*\)$/.test(t) || /^[-\u2212]/.test(t) || /\bdr\.?$/i.test(t);
  t = t.replace(/[^0-9.]/g, "");
  if (!t || t === ".") return null;
  const n = Number(t); if (!isFinite(n)) return null;
  return neg ? -n : n;
}
function csvGuessCategory(type, desc) {
  const cats = catsFor(type);
  if (type === "income") return /salary|stipend|payroll/i.test(desc) && cats.includes("Salary") ? "Salary" : "Other";
  for (const [cat, re] of CSV_KEYWORDS) if (cats.includes(cat) && re.test(desc)) return cat;
  return "Other";
}
function csvCandidates() {
  const c = CSV, out = [], pool = {};
  DB.txns.forEach(t => { if (t.auto) return; const k = t.date + "|" + t.type + "|" + round2(t.amount); (pool[k] = pool[k] || []).push(t); });
  c.rows.slice(c.headerRow + 1).forEach((r, i) => {
    const get = (k) => (c.map[k] >= 0 && c.map[k] < r.length ? r[c.map[k]] : "");
    const cd = { idx: i, raw: r, date: parseCsvDate(get("date"), c.dateFmt), type: null, amount: 0, note: get("desc"), category: "Other", kind: "", skip: "", duplicate: false };
    if (c.mode === "split") {
      const dv = parseCsvAmount(get("debit")), cv = parseCsvAmount(get("credit"));
      if (dv && Math.abs(dv) > 0) { cd.type = "expense"; cd.amount = Math.abs(dv); }
      else if (cv && Math.abs(cv) > 0) { cd.type = "income"; cd.amount = Math.abs(cv); }
    } else if (c.mode === "typed") {
      const a = parseCsvAmount(get("amount")), tv = String(get("type")).trim().toLowerCase();
      if (a) { cd.amount = Math.abs(a); if (tv === "income" || tv === "expense") cd.type = tv; else cd.skip = "Type \u201c" + tv + "\u201d isn\u2019t imported"; }
    } else {
      let a = parseCsvAmount(get("amount"));
      if (a) { if (c.invert) a = -a; cd.type = a < 0 ? "expense" : "income"; cd.amount = Math.abs(a); }
    }
    cd.amount = round2(cd.amount);
    if (!cd.skip) {
      if (!cd.date) cd.skip = "Couldn\u2019t read the date";
      else if (!cd.type || !(cd.amount > 0)) cd.skip = "No amount";
    }
    if (!cd.skip) {
      const given = get("category").trim().toLowerCase();
      const match = given ? catsFor(cd.type).find(x => x.toLowerCase() === given) : null;
      cd.category = match || (c.autoCat ? csvGuessCategory(cd.type, cd.note) : "Other");
      const kv = String(get("kind")).trim().toLowerCase();
      if (cd.type === "expense" && (kv === "need" || kv === "want")) cd.kind = kv;
      const k = cd.date + "|" + cd.type + "|" + cd.amount;
      if (pool[k] && pool[k].length) { pool[k].pop(); cd.duplicate = true; } // each existing entry can match only one row
    }
    cd.include = cd.skip ? false : (c.override[i] !== undefined ? c.override[i] : !cd.duplicate);
    out.push(cd);
  });
  return out;
}
function csvStart(name, text) {
  const rows = parseCsv(text);
  if (rows.length < 2) { alert("Couldn't find any rows in that file. Is it a CSV export from your bank?"); return; }
  const headerRow = guessHeaderRow(rows), g = guessCsvMap(rows[headerRow]);
  CSV = { name, rows, headerRow, map: g.map, mode: g.mode, dateFmt: "dmy", invert: false, autoCat: true, account: DB.goals.defaultAccount, override: {}, error: "" };
  render();
}
function onCsvFile(file) {
  if (!file) return;
  if (file.size > 3 * 1024 * 1024) { alert("That file is too big (over 3 MB). Export a shorter date range from your bank."); return; }
  file.text().then(text => csvStart(file.name, text)).catch(() => alert("Couldn't read that file."));
}
function csvRender() {
  const el = document.getElementById("csvSheet"), top = el ? el.scrollTop : 0;
  render();
  const e2 = document.getElementById("csvSheet"); if (e2) e2.scrollTop = top;
}
function csvMapSet(k, v) { if (!CSV) return; CSV.map[k] = Number(v); CSV.override = {}; csvRender(); }
function csvOptSet(k, v) { if (!CSV) return; CSV[k] = (k === "invert" || k === "autoCat") ? !!v : v; CSV.override = {}; csvRender(); }
function csvHeaderRowSet(n) {
  if (!CSV) return;
  const i = Math.max(0, Math.min(CSV.rows.length - 2, (Number(n) || 1) - 1));
  const g = guessCsvMap(CSV.rows[i]); CSV.headerRow = i; CSV.map = g.map; CSV.mode = g.mode; CSV.override = {}; csvRender();
}
function csvToggle(i) { if (!CSV) return; const cd = csvCandidates().find(x => x.idx === i); if (!cd || cd.skip) return; CSV.override[i] = !cd.include; csvRender(); }
function csvCancel() { CSV = null; render(); }
function csvImportDo() {
  if (!CSV) return;
  const chosen = csvCandidates().filter(x => x.include);
  if (!chosen.length) { CSV.error = "Nothing selected to import."; csvRender(); return; }
  const acct = resolveAcct(CSV.account);
  const entries = chosen.map(x => { const e = { id: uid(), type: x.type, amount: x.amount, category: x.category, date: x.date, note: x.note, account: acct }; if (x.kind) e.kind = x.kind; return e; });
  if (JSON.stringify(DB).length + JSON.stringify(entries).length > 900000) { CSV.error = "That would make your data too large to sync. Import a shorter date range."; csvRender(); return; }
  const snap = takeSnap();
  DB.txns = entries.concat(DB.txns);
  saveDB(); CSV = null;
  showToast("Imported " + entries.length + (entries.length === 1 ? " entry" : " entries"), snap);
  render();
}
function viewCsvSheet() {
  const c = CSV, headers = c.rows[c.headerRow] || [];
  const col = (i) => headers[i] || "Column " + (i + 1);
  const colOpts = (sel, optional) => (optional ? `<option value="-1" ${sel < 0 ? "selected" : ""}>\u2014 none \u2014</option>` : `<option value="-1" ${sel < 0 ? "selected" : ""}>Choose a column\u2026</option>`) + headers.map((h, i) => `<option value="${i}" ${sel === i ? "selected" : ""}>${esc(col(i))}</option>`).join("");
  const sel = (label, key, optional) => `<div style="flex:1;min-width:130px"><label class="fl">${label}</label><select onchange="csvMapSet('${key}', this.value)">${colOpts(c.map[key], optional)}</select></div>`;
  const cands = csvCandidates();
  const nNew = cands.filter(x => x.include).length, nDup = cands.filter(x => x.duplicate).length, nSkip = cands.filter(x => x.skip).length;
  const preview = cands.slice(0, 60).map(x => {
    const status = x.skip ? `<span style="color:var(--danger)">${esc(x.skip)}</span>` : x.duplicate ? `<span style="color:var(--withdraw)">Looks like one you have</span>` : `<span style="color:var(--saving)">New</span>`;
    return `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:12px;${x.include ? "" : "opacity:.55"}">
      <input type="checkbox" ${x.include ? "checked" : ""} ${x.skip ? "disabled" : ""} onchange="csvToggle(${x.idx})" style="flex-shrink:0"/>
      <span style="flex:1;min-width:0"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.note || "(no description)")}</span><span style="display:block;font-size:10.5px;color:var(--ink-faint)">${x.date ? fmtDateFull(x.date) : "?"}${x.skip ? "" : " \u00b7 " + esc(x.category)} \u00b7 ${status}</span></span>
      <span class="num" style="font-weight:700;flex-shrink:0;color:${x.type === "income" ? "var(--saving)" : x.type === "expense" ? "var(--expense)" : "var(--ink-faint)"}">${x.type ? (x.type === "income" ? "+" : "\u2212") + fmtINR(x.amount) : "\u2014"}</span></div>`;
  }).join("");
  const modeOpt = (v, l) => `<option value="${v}" ${c.mode === v ? "selected" : ""}>${l}</option>`;
  return `<div class="sheet-backdrop" onclick="csvCancel()"><div class="sheet" id="csvSheet" style="max-width:640px" onclick="event.stopPropagation()">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
      <p style="font-size:16px;font-weight:700;margin:0">Import bank statement</p>
      <button onclick="csvCancel()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close", 18)}</button>
    </div>
    <p class="muted" style="margin:0 0 12px">${esc(c.name)} \u00b7 ${c.rows.length - c.headerRow - 1} rows. Check the columns below, then review the preview.</p>
    <div style="display:flex;flex-direction:column;gap:10px">
      <div class="flex-gap" style="flex-wrap:wrap">
        <div style="width:96px"><label class="fl">Header row</label><input type="number" min="1" value="${c.headerRow + 1}" onchange="csvHeaderRowSet(this.value)"/></div>
        ${sel("Date column", "date", false)}
        <div style="flex:1;min-width:130px"><label class="fl">Date format</label><select onchange="csvOptSet('dateFmt', this.value)"><option value="dmy" ${c.dateFmt === "dmy" ? "selected" : ""}>Day / Month / Year</option><option value="mdy" ${c.dateFmt === "mdy" ? "selected" : ""}>Month / Day / Year</option></select></div>
      </div>
      <div><label class="fl">How are amounts shown?</label><select onchange="csvOptSet('mode', this.value)">${modeOpt("single", "One amount column (minus = money out)")}${modeOpt("split", "Separate Debit and Credit columns")}${modeOpt("typed", "Amount column + a Type column (income / expense)")}</select></div>
      <div class="flex-gap" style="flex-wrap:wrap">
        ${c.mode === "split" ? sel("Debit (money out)", "debit", false) + sel("Credit (money in)", "credit", false) : sel("Amount column", "amount", false)}
        ${c.mode === "typed" ? sel("Type column", "type", false) : ""}
      </div>
      <div class="flex-gap" style="flex-wrap:wrap">${sel("Description column", "desc", true)}${sel("Category column", "category", true)}</div>
      ${c.map.kind >= 0 ? `<p style="font-size:11.5px;color:var(--ink-soft);margin:0">Need / want tags from the \u201c${esc(col(c.map.kind))}\u201d column will be imported too.</p>` : ""}
      ${c.mode === "single" ? `<label style="display:flex;gap:8px;align-items:center;font-size:12.5px"><input type="checkbox" ${c.invert ? "checked" : ""} onchange="csvOptSet('invert', this.checked)"/> Flip signs (credit-card statements show spends as positive)</label>` : ""}
      <label style="display:flex;gap:8px;align-items:center;font-size:12.5px"><input type="checkbox" ${c.autoCat ? "checked" : ""} onchange="csvOptSet('autoCat', this.checked)"/> Guess categories from the description (Swiggy \u2192 Food, Uber \u2192 Transport\u2026)</label>
      <div><label class="fl">Import into account</label><select onchange="csvOptSet('account', this.value)">${accountOptions(CSV.account)}</select></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 4px"><p style="font-size:13px;font-weight:700;margin:0">Preview</p><p style="font-size:11.5px;color:var(--ink-soft);margin:0">${nNew} to import \u00b7 ${nDup} possible duplicate${nDup === 1 ? "" : "s"} \u00b7 ${nSkip} skipped</p></div>
    <div>${preview || `<p class="muted">No rows.</p>`}${cands.length > 60 ? `<p class="muted" style="margin:8px 0 0">Showing the first 60 of ${cands.length} rows. Every selected row is imported.</p>` : ""}</div>
    <p style="font-size:11px;color:var(--ink-faint);margin:10px 0 0">Possible duplicates have the same date, type and amount as an entry you already have, so they\u2019re left out. Tick one to import it anyway.</p>
    ${c.error ? `<p style="font-size:12px;color:var(--danger);margin:8px 0 0">${esc(c.error)}</p>` : ""}
    <div class="flex-gap" style="margin-top:16px"><button class="btn-ghost" style="flex:1" onclick="csvCancel()">Cancel</button><button class="btn-primary" style="flex:1" onclick="csvImportDo()">Import ${nNew} ${nNew === 1 ? "entry" : "entries"}</button></div>
  </div></div>`;
}

/* ==================== needs vs wants ==================== */
// An expense can carry kind: "need" or "want" (anything else = not tagged yet)
const KIND_META = { need: { label: "Needs", color: "var(--income)", tint: "var(--income-tint)" }, want: { label: "Wants", color: "var(--withdraw)", tint: "var(--withdraw-tint)" } };
const KIND_DEFAULTS = { Rent: "need", Utilities: "need", Health: "need", Transport: "need", Shopping: "want", Entertainment: "want" }; // only a starting suggestion
function kindBlock(type) {
  if (type !== "expense") return "";
  const k = UI.formKind || "";
  const b = (v, l, cls) => `<button type="button" class="srcbtn ${k === v ? cls : ""}" onclick="setFormKind('${v}')">${l}</button>`;
  return `<div><label class="fl">Need or want?</label><div class="flex-gap" id="kindButtons">${b("need", "Need", "on-income")}${b("want", "Want", "on-external")}</div>
    <p style="font-size:11px;color:var(--ink-faint);margin:6px 0 0">Optional. Needs are things you can't skip (rent, bills, groceries, medicine). Wants are nice to have. Tap again to clear.</p></div>`;
}
function refreshKind() { const w = document.getElementById("kindWrap"); if (w) w.innerHTML = kindBlock(UI.formType); }
function setFormKind(k) { UI.formKind = UI.formKind === k ? "" : k; UI.kindTouched = true; refreshKind(); }
// Pre-selects what you chose last time for this category (or a sensible starting guess), until you pick yourself
function suggestKind() {
  if (UI.formType !== "expense" || UI.kindTouched) return;
  const sel = document.getElementById("fCategory"), cat = sel ? sel.value : "";
  const last = DB.txns.find(t => t.type === "expense" && t.category === cat && (t.kind === "need" || t.kind === "want"));
  UI.formKind = last ? last.kind : (KIND_DEFAULTS[cat] || "");
  refreshKind();
}
function kindTotals(list) {
  let need = 0, want = 0, none = 0;
  list.forEach(t => { if (t.type !== "expense" || t.auto) return; if (t.kind === "need") need += t.amount; else if (t.kind === "want") want += t.amount; else none += t.amount; });
  need = round2(need); want = round2(want); none = round2(none);
  return { need, want, none, total: round2(need + want + none) };
}
function kindMonthly(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const key = monthKeyOffset(-i);
    out.push({ key, ...kindTotals(DB.txns.filter(t => t.date && t.date.slice(0, 7) === key)) });
  }
  return out;
}
function stackedKindBars(data) {
  const w = 300, h = 110, slot = w / data.length, bw = Math.min(26, slot * 0.55);
  const max = Math.max(1, ...data.map(d => d.total));
  let bars = "";
  data.forEach((d, i) => {
    const x = slot * i + (slot - bw) / 2; let y = h;
    [[d.need, KIND_META.need.color, "Needs"], [d.want, KIND_META.want.color, "Wants"], [d.none, "var(--ink-faint)", "Not tagged"]].forEach(([v, c, l]) => {
      if (!(v > 0)) return;
      const bh = Math.max(2, (v / max) * (h - 8)); y -= bh;
      bars += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="2" fill="${c}" ${l === "Not tagged" ? 'opacity=".45"' : ""}><title>${l}, ${monthLabel(d.key)}: ${fmtINR(v)}</title></rect>`;
    });
    bars += `<text x="${slot * i + slot / 2}" y="${h + 13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${monthLabel(d.key)}</text>`;
  });
  return `<svg width="100%" viewBox="0 0 ${w} ${h + 18}" style="display:block"><line x1="0" y1="${h}" x2="${w}" y2="${h}" stroke="var(--line)" stroke-width="1"/>${bars}</svg>`;
}
function needsWantsCard(list, title, income) {
  const k = kindTotals(list);
  if (!(k.total > 0)) return "";
  const tagged = k.need + k.want;
  const pct = (v) => Math.round((v / k.total) * 100);
  const seg = (v, c, o) => v > 0 ? `<div style="width:${(v / k.total) * 100}%;background:${c};${o ? "opacity:.45;" : ""}"></div>` : "";
  const row = (label, v, c) => `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;padding:4px 0"><span style="width:9px;height:9px;border-radius:50%;background:${c};flex-shrink:0"></span><span style="flex:1;color:var(--ink-soft)">${label}</span><span class="num" style="font-weight:700">${fmtINR(v)}</span><span style="width:34px;text-align:right;color:var(--ink-faint);font-size:11.5px">${pct(v)}%</span></div>`;
  let html = `<div class="card">${sectionLabel(title)}`;
  if (tagged > 0) {
    html += `<div style="display:flex;height:14px;border-radius:7px;overflow:hidden;background:var(--track);margin-bottom:10px">${seg(k.need, KIND_META.need.color)}${seg(k.want, KIND_META.want.color)}${seg(k.none, "var(--ink-faint)", true)}</div>`;
    html += row("Needs", k.need, KIND_META.need.color) + row("Wants", k.want, KIND_META.want.color);
    if (k.none > 0) html += row("Not tagged yet", k.none, "var(--ink-faint)");
    if (income > 0) html += `<p style="font-size:11.5px;color:var(--ink-soft);margin:8px 0 0">Needs are ${Math.round((k.need / income) * 100)}% of your income and wants ${Math.round((k.want / income) * 100)}%. A common rule of thumb is about 50% needs and 30% wants.</p>`;
  } else {
    html += `<p class="muted" style="margin:0">Nothing is tagged yet. Mark each expense as a need or a want and this fills in.</p>`;
  }
  return html + `</div>`;
}
function untaggedCard(list) {
  const rows = list.filter(t => t.type === "expense" && !t.auto && t.kind !== "need" && t.kind !== "want").sort((a, b) => b.amount - a.amount);
  if (!rows.length) return "";
  const btn = (id, v, l) => `<button onclick="setKind('${id}','${v}')" style="border:1px solid var(--line-strong);background:var(--card);color:${KIND_META[v].color};border-radius:8px;padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit">${l}</button>`;
  return `<div class="card">${sectionLabel("Tag your spending")}
    <p class="muted" style="margin:0 0 8px">${rows.length} expense${rows.length === 1 ? "" : "s"} (${fmtINR(rows.reduce((a, t) => a + t.amount, 0))}) not tagged. Biggest first:</p>
    ${rows.slice(0, 8).map(t => `<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)"><span style="flex:1;min-width:0"><span style="display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.note || t.category)}</span><span style="display:block;font-size:11px;color:var(--ink-faint)">${esc(t.category)} \u00b7 ${fmtDateFull(t.date)}</span></span><span class="num" style="font-weight:700;font-size:13px;flex-shrink:0">${fmtINR(t.amount)}</span>${btn(t.id, "need", "Need")}${btn(t.id, "want", "Want")}</div>`).join("")}
    ${rows.length > 8 ? `<p class="muted" style="margin:8px 0 0">${rows.length - 8} more. Tag these and the rest appear.</p>` : ""}</div>`;
}
function setKind(id, kind) {
  const t = DB.txns.find(x => x.id === id);
  if (!t || t.type !== "expense" || (kind !== "need" && kind !== "want")) return;
  t.kind = kind; saveDB(); render();
}
function needsWantsTrendCard() {
  const data = kindMonthly(6);
  if (!data.some(d => d.need > 0 || d.want > 0)) return "";
  const dot = (c, l) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--ink-soft)"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span>${l}</span>`;
  return `<div class="card">${sectionLabel("Needs vs wants \u00b7 last 6 months")}${stackedKindBars(data)}<div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap">${dot(KIND_META.need.color, "Needs")}${dot(KIND_META.want.color, "Wants")}${dot("var(--ink-faint)", "Not tagged")}</div></div>`;
}

/* ==================== toast, undo and budget alerts ==================== */
let UNDO = null, toastTimer = null;
function takeSnap() { return JSON.stringify({ txns: DB.txns, goals: DB.goals, recurring: DB.recurring }); }
function hideToast() {
  clearTimeout(toastTimer); UNDO = null;
  const el = document.getElementById("toast");
  if (el) { el.className = "toast"; el.innerHTML = ""; }
}
// snap = state from before the change; passing it adds an Undo button (valid until the next save or ~8 seconds)
function showToast(msg, snap) {
  clearTimeout(toastTimer);
  UNDO = snap ? { snap, saves: SAVES } : null;
  const el = document.getElementById("toast");
  if (el) {
    el.innerHTML = `<span>${esc(msg)}</span>${snap ? `<button onclick="doUndo()">Undo</button>` : ""}`;
    el.className = "toast show";
  }
  toastTimer = setTimeout(hideToast, snap ? 8000 : 5000);
}
function doUndo() {
  if (!UNDO) return;
  const snap = UNDO.snap; hideToast();
  DB = normalizeDB(JSON.parse(snap));
  saveDB(); render();
}
function budgetPct(cat) {
  const b = Number((DB.goals.monthlyBudgets || {})[cat]) || 0;
  if (b <= 0) return null;
  return ((computeStats().byCat[cat] || 0) / b) * 100;
}
function budgetStatus(stats) {
  const budgets = DB.goals.monthlyBudgets || {}, out = [];
  Object.keys(budgets).forEach(cat => {
    const budget = Number(budgets[cat]) || 0;
    if (budget <= 0) return;
    const spent = stats.byCat[cat] || 0, pct = (spent / budget) * 100;
    if (pct >= 80) out.push({ cat, spent, budget, pct, over: pct >= 100 });
  });
  return out.sort((a, b) => b.pct - a.pct);
}
function budgetAlertsCard(stats) {
  const items = budgetStatus(stats);
  if (!items.length) return "";
  const rows = items.map(i => `<div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:5px">
        <span style="font-size:13px;font-weight:600">${esc(i.cat)}</span>
        <span style="font-size:12px;color:${i.over ? "var(--danger)" : "var(--withdraw)"};font-weight:700">${i.over ? fmtINR(round2(i.spent - i.budget)) + " over" : Math.round(i.pct) + "% used"}</span>
      </div>
      <div class="track"><div class="fill" style="width:${Math.min(100, i.pct)}%;background:${i.over ? "var(--danger)" : "var(--withdraw)"}"></div></div>
      <p style="font-size:11px;color:var(--ink-faint);margin:4px 0 0">${fmtINR(i.spent)} of ${fmtINR(i.budget)} this month</p>
    </div>`).join("");
  return `<div class="card">${sectionLabel("Budget alerts")}${rows}<button class="btn-ghost" style="width:100%;padding:9px;font-size:12.5px" onclick="setTab('goals')">Edit budgets</button></div>`;
}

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
  const chip = (k, l) => `<button class="chip ${m === k ? "on" : ""}" style="flex:1;margin:0" onclick="setTheme('${k}')">${l}</button>`;
  return `<div class="card">${sectionLabel("Appearance")}
    <div class="chips" style="margin-bottom:8px;flex-wrap:nowrap">${chip("auto", "Auto")}${chip("light", "Light")}${chip("dark", "Dark")}</div>
    <p style="font-size:11px;color:var(--ink-faint);margin:0">Auto follows your phone or computer setting. This choice applies to this device only.</p>
  </div>`;
}

/* ==================== PIN lock (this device only) ==================== */
const PIN_KEY = "pennylog-pin", AUTOLOCK_KEY = "pennylog-autolock", LOCKOUT_KEY = "pennylog-pin-lockout";
let LOCK = { mode: null, entry: "", first: "", error: "", fails: 0, until: 0, hiddenAt: 0, busy: false };
function hasPin() { try { return !!localStorage.getItem(PIN_KEY); } catch (e) { return false; } }
function autoLockSetting() { try { return localStorage.getItem(AUTOLOCK_KEY) || "1"; } catch (e) { return "1"; } } // minutes away, "0" = always, or "off"
function loadLockout() { try { const o = JSON.parse(localStorage.getItem(LOCKOUT_KEY)); if (o) { LOCK.fails = o.fails || 0; LOCK.until = o.until || 0; } } catch (e) { /* none saved */ } }
function saveLockout() { try { if (LOCK.fails) localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ fails: LOCK.fails, until: LOCK.until })); else localStorage.removeItem(LOCKOUT_KEY); } catch (e) { /* ignore */ } }
if (hasPin()) { LOCK.mode = "unlock"; loadLockout(); }
async function hashPin(pin, salt) {
  const data = salt + ":" + pin;
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 5381; for (let i = 0; i < data.length; i++) h = ((h * 33) ^ data.charCodeAt(i)) >>> 0;
  return "x" + h.toString(16);
}
function newSalt() { try { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a).map(b => b.toString(16).padStart(2, "0")).join(""); } catch (e) { return Math.random().toString(16).slice(2); } }
async function storePin(pin) { const salt = newSalt(); localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash: await hashPin(pin, salt) })); }
async function checkPin(pin) { try { const p = JSON.parse(localStorage.getItem(PIN_KEY)); return !!p && p.hash === await hashPin(pin, p.salt); } catch (e) { return false; } }
function clearPinData() {
  try { localStorage.removeItem(PIN_KEY); localStorage.removeItem(AUTOLOCK_KEY); localStorage.removeItem(LOCKOUT_KEY); } catch (e) { /* ignore */ }
  LOCK.mode = null; LOCK.entry = ""; LOCK.first = ""; LOCK.error = ""; LOCK.fails = 0; LOCK.until = 0;
}
const PIN_TITLES = { unlock: "Enter your PIN", set1: "Choose a 4-digit PIN", set2: "Confirm your PIN", verifyChange: "Enter your current PIN", verifyRemove: "Enter your PIN to turn the lock off" };
function lockSecondsLeft() { return Math.max(0, Math.ceil((LOCK.until - Date.now()) / 1000)); }
function pinDotsHtml() { return [0, 1, 2, 3].map(i => `<span class="pin-dot ${i < LOCK.entry.length ? "on" : ""}"></span>`).join(""); }
function viewLockScreen() {
  const keys = ["1","2","3","4","5","6","7","8","9"].map(k => `<button class="pin-key" onclick="pinPress('${k}')">${k}</button>`).join("")
    + `<span></span><button class="pin-key" onclick="pinPress('0')">0</button><button class="pin-key" onclick="pinBack()" aria-label="Delete">\u232B</button>`;
  return `<div class="lock-screen"><div class="lock-inner">
    <img src="icon-192.png" class="lock-logo" alt="PennyLog"/>
    <p class="lock-title">${PIN_TITLES[LOCK.mode] || ""}</p>
    <div id="pinDots" class="pin-dots">${pinDotsHtml()}</div>
    <p id="pinError" class="pin-error">${esc(LOCK.error)}</p>
    <div class="pin-pad">${keys}</div>
    ${LOCK.mode === "unlock" ? `<button class="pin-link" onclick="pinForgot()">Forgot PIN? Sign out</button>` : `<button class="pin-link" onclick="pinCancel()">Cancel</button>`}
  </div></div>`;
}
function refreshPinUi() {
  const d = document.getElementById("pinDots"); if (d) d.innerHTML = pinDotsHtml();
  const e = document.getElementById("pinError"); if (e) e.textContent = LOCK.error;
}
async function pinPress(k) {
  if (!LOCK.mode || LOCK.busy || LOCK.entry.length >= 4) return;
  if (LOCK.mode === "unlock" && lockSecondsLeft() > 0) { LOCK.error = "Too many attempts. Try again in " + lockSecondsLeft() + "s."; refreshPinUi(); return; }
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
    LOCK.fails++;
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
function lockNow() { if (!hasPin()) return; LOCK.mode = "unlock"; LOCK.entry = ""; LOCK.error = ""; render(); }
function pinCancel() { LOCK.mode = null; LOCK.entry = ""; LOCK.first = ""; LOCK.error = ""; render(); }
function pinForgot() {
  if (!confirm("Forgot your PIN? You will be signed out and the PIN removed from this device. Your cloud data stays safe; sign in again to get it back.")) return;
  doSignOut();
}
function setAutoLock(v) { try { localStorage.setItem(AUTOLOCK_KEY, v); } catch (e) { /* ignore */ } }
function onVisibilityChange() {
  if (document.visibilityState === "hidden") { LOCK.hiddenAt = Date.now(); return; }
  if (!hasPin() || LOCK.mode || !AUTH.user) return;
  const s = autoLockSetting();
  if (s === "off" || !LOCK.hiddenAt) return;
  if (Date.now() - LOCK.hiddenAt >= Number(s) * 60000) { LOCK.mode = "unlock"; LOCK.entry = ""; LOCK.error = ""; render(); }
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
        <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" onclick="lockNow()">Lock now</button>
        <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" onclick="changePin()">Change PIN</button>
        <button class="btn-ghost" style="flex:1;padding:10px 6px;font-size:12.5px" onclick="removePin()">Turn off</button>
      </div>
      <label class="fl">Lock automatically</label>
      <select onchange="setAutoLock(this.value)">${opt("0", "Whenever I leave the app")}${opt("1", "After 1 minute away")}${opt("5", "After 5 minutes away")}${opt("15", "After 15 minutes away")}${opt("off", "Only when the app is opened fresh")}</select>`
      : `<button class="btn-primary" onclick="startSetPin()">Set a PIN</button>`}
    <p style="font-size:11px;color:var(--ink-faint);margin:8px 0 0">The PIN stays on this device only. It is a privacy lock, not encryption. Forgot it? Sign out and sign in again.</p>
  </div>`

}

/* ==================== actions ==================== */
function openMobileMenu() { UI.mobileMenuOpen = true; renderDrawerOnly(); }
function closeMobileMenu() { UI.mobileMenuOpen = false; renderDrawerOnly(); }
function renderDrawerOnly() {
  const backdrop = document.querySelector(".drawer-backdrop");
  const drawer = document.querySelector(".drawer");
  if (backdrop) backdrop.classList.toggle("open", UI.mobileMenuOpen);
  if (drawer) drawer.classList.toggle("open", UI.mobileMenuOpen);
}
let swipeSetup = false;
function setupSwipeGestures() {
  if (swipeSetup) return;
  swipeSetup = true;
  let startX = null, startY = null;
  document.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    startX = t.clientX; startY = t.clientY;
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - startX, dy = t.clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 60) {
      if (dx > 0 && startX < 30 && !UI.mobileMenuOpen) openMobileMenu();
      else if (dx < 0 && UI.mobileMenuOpen) closeMobileMenu();
    }
    startX = null; startY = null;
  }, { passive: true });
}
function setTab(t) { UI.tab = t; render(); window.scrollTo(0, 0); }
function setListScope(k) { UI.listScope = k; render(); }
function setHistFilter(k) { UI.histFilter = k; render(); }
function openForm(type, presetId) {
  UI.formType = type; UI.editingId = null; UI.formSource = "income"; UI.formKind = ""; UI.kindTouched = false;
  UI.formAccount = acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount;
  UI.showForm = true; render();
  suggestKind();
  if (presetId) applyPreset(presetId);
}
function openEdit(id) {
  const t = DB.txns.find(x=>x.id===id);
  if (!t) return;
  if (t.type === "transfer") { openTransfer(id); return; }
  UI.formType = t.type; UI.editingId = id; UI.formSource = t.source === "external" ? "external" : "income";
  UI.formKind = (t.kind === "need" || t.kind === "want") ? t.kind : ""; UI.kindTouched = true;
  UI.formAccount = resolveAcct(t.account);
  UI.showForm = true; render();
}
function closeSheet() { UI.showForm = false; UI.editingId = null; render(); }
// Rebuilds the parts of the sheet that depend on the type, without touching what you've typed
function refreshSheetExtras() {
  const t = UI.formType;
  document.getElementById("sourceWrap").innerHTML = sourceBlock(t);
  document.getElementById("accountWrap").innerHTML = accountBlock(t);
  document.getElementById("presetWrap").innerHTML = presetBlock(t);
  refreshKind();
}
function setSheetType(t) {
  UI.formType = t;
  document.getElementById("fCategory").innerHTML = catsFor(t).map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
  document.querySelectorAll("#typeButtons button").forEach((btn,i)=>{
    const types = ["income","expense","saving"];
    const m = TYPE_META[types[i]];
    if (types[i]===t) { btn.classList.add("on"); btn.style.background=m.tint; btn.style.color=m.color; }
    else { btn.classList.remove("on"); btn.style.background=""; btn.style.color=""; }
  });
  UI.formSource = "income";
  UI.formKind = ""; UI.kindTouched = false;
  refreshSheetExtras();
  suggestKind();
}
function setSheetSource(s) {
  UI.formSource = s;
  document.querySelectorAll("#sourceButtons button").forEach((btn, i) => {
    btn.className = "srcbtn " + (i===0 ? (s==="income"?"on-income":"") : (s==="external"?"on-external":""));
  });
  document.getElementById("sourceHint").textContent = s === "external"
    ? "Won't reduce your cash in hand \u2014 use this for side-hustle earnings or money invested directly, that never sat in your account as tracked income."
    : "Will reduce your cash in hand, since this money is coming out of income you've already logged.";
  document.getElementById("accountWrap").innerHTML = accountBlock(UI.formType);
}
// One-tap quick fill from a saved preset
function applyPreset(id) {
  const p = DB.goals.presets.find(x => x.id === id);
  if (!p) return;
  if (UI.formType !== p.type) setSheetType(p.type);
  const amt = document.getElementById("fAmount"); if (amt) amt.value = p.amount;
  const note = document.getElementById("fNote"); if (note) note.value = p.label;
  const sel = document.getElementById("fCategory");
  if (sel) {
    if (!Array.from(sel.options || []).some(o => o.value === p.category)) sel.insertAdjacentHTML("beforeend", `<option value="${esc(p.category)}">${esc(p.category)}</option>`);
    sel.value = p.category;
  }
  if (p.type === "expense") {
    if (p.kind === "need" || p.kind === "want") { UI.formKind = p.kind; UI.kindTouched = true; refreshKind(); }
    else { UI.kindTouched = false; suggestKind(); }
  }
}
function submitSheet() {
  const amount = Number(document.getElementById("fAmount").value);
  const category = document.getElementById("fCategory").value;
  const date = document.getElementById("fDate").value;
  const note = document.getElementById("fNote").value.trim();
  const err = document.getElementById("fError");
  if (!amount || amount<=0) { err.textContent = "Enter an amount greater than 0."; err.style.display="block"; return; }
  if (!date) { err.textContent = "Pick a date."; err.style.display="block"; return; }
  const entry = { type: UI.formType, amount, category, date, note };
  if (UI.formType === "saving") entry.source = UI.formSource;
  if (UI.formType === "expense" && (UI.formKind === "need" || UI.formKind === "want")) entry.kind = UI.formKind;
  else if (UI.editingId) entry.kind = ""; // clears an old tag when editing
  if (sheetNeedsAccount(UI.formType)) {
    entry.account = resolveAcct(UI.formAccount);
    if (UI.formType === "expense" || UI.formType === "saving") {
      const warn = overdrawMessage(entry.account, amount, UI.editingId);
      if (warn && !confirm(warn + " Add it anyway?")) return;
    }
    UI.lastAccount = entry.account;
  }
  const pctBefore = entry.type === "expense" ? budgetPct(category) : null;
  if (UI.editingId) updateTxn(UI.editingId, entry);
  else addTxn(entry);
  UI.showForm = false; UI.editingId = null;
  render();
  if (pctBefore !== null) {
    const pctAfter = budgetPct(category);
    if (pctAfter >= 100 && pctBefore < 100) showToast(category + " is over its monthly budget.");
    else if (pctAfter >= 80 && pctBefore < 80) showToast(category + " has used " + Math.round(pctAfter) + "% of its monthly budget.");
  }
}
function doDeleteTxn() { if (UI.editingId) { const snap = takeSnap(); deleteTxn(UI.editingId); showToast("Entry deleted", snap); } UI.showForm=false; UI.editingId=null; render(); }

// ---- transfers ----
function openTransfer(id) {
  if (DB.goals.accounts.length < 2) { alert("Add a second account first (for example Cash and Bank / UPI) so you can move money between them."); openAccounts(); return; }
  UI.editingTransferId = id || null; UI.showTransfer = true; render();
}
function closeTransfer() { UI.showTransfer = false; UI.editingTransferId = null; render(); }
function submitTransfer() {
  const from = document.getElementById("tFrom").value, to = document.getElementById("tTo").value;
  const amount = Number(document.getElementById("tAmount").value);
  const date = document.getElementById("tDate").value;
  const note = document.getElementById("tNote").value.trim();
  const err = document.getElementById("tError");
  if (from === to) { err.textContent = "Pick two different accounts."; err.style.display = "block"; return; }
  if (!amount || amount <= 0) { err.textContent = "Enter an amount greater than 0."; err.style.display = "block"; return; }
  if (!date) { err.textContent = "Pick a date."; err.style.display = "block"; return; }
  const fa = acctById(from);
  const fromBal = accountBalances(UI.editingTransferId)[from] || 0;
  if (fa && !fa.credit && amount > fromBal) {
    err.textContent = fromBal > 0 ? `${fa.name} only has ${fmtINR(fromBal)}. Transfer less, or log the missing income first.` : `${fa.name} has no money to move (${fmtINR(fromBal)}). Add income or transfer money into it first.`;
    err.style.display = "block"; return;
  }
  const entry = { type: "transfer", amount, category: "Transfer", from, to, date, note };
  if (UI.editingTransferId) updateTxn(UI.editingTransferId, entry); else addTxn(entry);
  UI.lastAccount = to;
  UI.showTransfer = false; UI.editingTransferId = null; render();
}
function deleteTransfer() {
  if (UI.editingTransferId) { const snap = takeSnap(); deleteTxn(UI.editingTransferId); showToast("Transfer deleted", snap); }
  UI.showTransfer = false; UI.editingTransferId = null; render();
}

// ---- accounts ----
function openAccounts() { UI.showAccounts = true; render(); }
function closeAccounts() { UI.showAccounts = false; render(); }
function acctNameTaken(name, exceptId) {
  const n = name.trim().toLowerCase();
  return DB.goals.accounts.some(a => a.id !== exceptId && a.name.toLowerCase() === n);
}
function renameAccount(id, value) {
  const a = acctById(id); const name = value.trim();
  if (!a || name === a.name) { render(); return; }
  if (!name || acctNameTaken(name, id)) { alert(!name ? "An account needs a name." : "You already have an account with that name."); render(); return; }
  a.name = name; saveDB(); render();
}
// Typing your real balance adjusts the account's starting balance so everything lines up
function setAccountBalance(id, value) {
  const a = acctById(id); const v = Number(value);
  if (!a || value === "" || isNaN(v)) { render(); return; }
  a.opening = (a.opening || 0) + (v - accountBalances()[id]);
  saveDB(); render();
}
function makeDefaultAccount(id) { DB.goals.defaultAccount = id; saveDB(); render(); }
function addAccount() {
  const name = document.getElementById("newAcctName").value.trim();
  const bal = Number(document.getElementById("newAcctBal").value) || 0;
  const err = document.getElementById("acctError");
  if (!name) { err.textContent = "Give the account a name."; err.style.display = "block"; return; }
  if (acctNameTaken(name)) { err.textContent = "You already have an account with that name."; err.style.display = "block"; return; }
  DB.goals.accounts.push({ id: uid(), name, opening: bal });
  saveDB(); render();
}
// Deleting moves its entries and starting balance into your default account, so no money disappears
function deleteAccount(id) {
  const accts = DB.goals.accounts;
  if (accts.length <= 1) { alert("You need at least one account."); return; }
  const a = acctById(id); if (!a) return;
  const others = accts.filter(x => x.id !== id);
  const target = id === DB.goals.defaultAccount ? others[0] : acctById(DB.goals.defaultAccount);
  if (!confirm(`Delete "${a.name}"? Its entries and balance move to "${target.name}".`)) return;
  const snap = takeSnap();
  target.opening = (target.opening || 0) + (a.opening || 0);
  DB.txns.forEach(t => { if (t.account === id) t.account = target.id; if (t.from === id) t.from = target.id; if (t.to === id) t.to = target.id; });
  DB.txns = DB.txns.filter(t => !(t.type === "transfer" && resolveAcct(t.from) === resolveAcct(t.to)));
  DB.recurring.forEach(r => { if (r.account === id) r.account = target.id; });
  DB.goals.accounts = others;
  if (DB.goals.defaultAccount === id) DB.goals.defaultAccount = target.id;
  if (UI.lastAccount === id) UI.lastAccount = null;
  saveDB(); showToast("Account deleted", snap); render();
}

// ---- custom categories ----
function catListFor(type) { return type === "income" ? DB.goals.incomeCats : DB.goals.expenseCats; }
function catNameTaken(type, name, exceptIdx) {
  const n = name.trim().toLowerCase();
  if (n === CLEARANCE_CATEGORY.toLowerCase()) return true;
  return catListFor(type).some((c, i) => i !== exceptIdx && c.toLowerCase() === n);
}
function setCatTab(k) { UI.catTab = k; render(); }
function addCategory() {
  const type = UI.catTab; const name = document.getElementById("newCatName").value.trim();
  if (!name) return;
  if (catNameTaken(type, name, -1)) { alert("That category already exists."); return; }
  catListFor(type).push(name); saveDB(); render();
}
// Renaming also updates past entries, presets, recurring items and budgets
function renameCategory(type, idx, value) {
  const list = catListFor(type); const old = list[idx]; const name = value.trim();
  if (old === undefined || name === old) { render(); return; }
  if (LOCKED_CATS[type].includes(old)) { alert("This category is built in and can't be renamed."); render(); return; }
  if (!name || catNameTaken(type, name, idx)) { alert(!name ? "A category needs a name." : "That category already exists."); render(); return; }
  list[idx] = name;
  DB.txns.forEach(t => { if (t.type === type && t.category === old) t.category = name; });
  DB.recurring.forEach(r => { if (r.type === type && r.category === old) r.category = name; });
  DB.goals.presets.forEach(p => { if (p.type === type && p.category === old) p.category = name; });
  const b = DB.goals.monthlyBudgets;
  if (type === "expense" && b && Object.prototype.hasOwnProperty.call(b, old)) { b[name] = b[old]; delete b[old]; }
  saveDB(); render();
}
function deleteCategory(type, idx) {
  const list = catListFor(type); const name = list[idx];
  if (name === undefined || LOCKED_CATS[type].includes(name)) return;
  const n = DB.txns.filter(t => t.type === type && t.category === name).length;
  if (!confirm(n ? `Delete "${name}"? Its ${n} entr${n === 1 ? "y" : "ies"} will move to "Other".` : `Delete "${name}"?`)) return;
  const snap = takeSnap();
  DB.txns.forEach(t => { if (t.type === type && t.category === name) t.category = "Other"; });
  DB.recurring.forEach(r => { if (r.type === type && r.category === name) r.category = "Other"; });
  DB.goals.presets.forEach(p => { if (p.type === type && p.category === name) p.category = "Other"; });
  if (type === "expense" && DB.goals.monthlyBudgets) delete DB.goals.monthlyBudgets[name];
  list.splice(idx, 1);
  saveDB(); showToast("Category deleted", snap); render();
}

// ---- quick presets ----
function openPresetForm() { UI.presetFormOpen = true; UI.editingPresetId = null; render(); }
function editPreset(id) { if (!DB.goals.presets.some(p => p.id === id)) return; UI.presetFormOpen = true; UI.editingPresetId = id; render(); }
function closePresetForm() { UI.presetFormOpen = false; UI.editingPresetId = null; render(); }
function refreshPresetCats() {
  const type = document.getElementById("presetType").value;
  document.getElementById("presetCategory").innerHTML = catsFor(type).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
}
function submitPreset() {
  const label = document.getElementById("presetLabel").value.trim();
  const amount = Number(document.getElementById("presetAmount").value);
  const type = document.getElementById("presetType").value;
  const category = document.getElementById("presetCategory").value;
  const err = document.getElementById("presetError");
  if (!label) { err.textContent = "Give the preset a name."; err.style.display = "block"; return; }
  if (!amount || amount <= 0) { err.textContent = "Enter an amount greater than 0."; err.style.display = "block"; return; }
  const existing = UI.editingPresetId ? DB.goals.presets.find(p => p.id === UI.editingPresetId) : null;
  const pk = document.getElementById("presetKind"), kind = (type === "expense" && pk && (pk.value === "need" || pk.value === "want")) ? pk.value : "";
  if (existing) Object.assign(existing, { label, amount, type, category, kind });
  else DB.goals.presets.push({ id: uid(), label, amount, type, category, kind });
  UI.presetFormOpen = false; UI.editingPresetId = null; saveDB(); render();
}
function deletePreset(id) { DB.goals.presets = DB.goals.presets.filter(p => p.id !== id); if (UI.editingPresetId === id) { UI.editingPresetId = null; UI.presetFormOpen = false; } saveDB(); render(); }

function openWithdraw() { UI.showWithdraw = true; render(); }
function closeWithdraw() { UI.showWithdraw = false; render(); }
function submitWithdraw() {
  const amount = Number(document.getElementById("wAmount").value);
  const category = document.getElementById("wCategory").value;
  const date = document.getElementById("wDate").value;
  const note = document.getElementById("wNote").value.trim();
  const err = document.getElementById("wError");
  if (!amount || amount<=0) { err.textContent = "Enter an amount greater than 0."; err.style.display="block"; return; }
  const available = netSavedFor(category);
  if (amount > available) { err.textContent = `You've only got ${fmtINR(available)} net saved in this category.`; err.style.display="block"; return; }
  addTxn({ type: "withdrawal", amount, category, date, note, account: document.getElementById("wAccount").value });
  UI.showWithdraw = false;
  render();
}

function saveSalary() {
  const v = Number(document.getElementById("salaryInput").value) || 0;
  saveGoalsPatch({ monthlySalary: v });
  render();
}
function logSalaryThisMonth() {
  const amt = Number(document.getElementById("salaryInput").value) || DB.goals.monthlySalary || 0;
  if (amt<=0) return;
  addTxn({ type:"income", amount:amt, category:"Salary", date:todayIso(), note:"Monthly salary", account: DB.goals.defaultAccount });
  render();
}

function onBudgetChange(ci, val) {
  const cat = expenseCategories()[ci]; if (!cat) return;
  const budgets = { ...(DB.goals.monthlyBudgets||{}) };
  budgets[cat] = Number(val)||0;
  saveGoalsPatch({ monthlyBudgets: budgets });
  render();
}
function openGoalForm() { UI.goalFormOpen = true; render(); }
function closeGoalForm() { UI.goalFormOpen = false; render(); }
function goalNameTaken(name, exceptId) {
  const n = name.trim().toLowerCase();
  const taken = [...CATS_SAVING_BASE, "Other"].some(c => c.toLowerCase() === n)
    || (DB.goals.custom || []).some(g => g.id !== exceptId && g.name.toLowerCase() === n);
  return taken;
}
function submitGoal() {
  const name = document.getElementById("goalName").value.trim();
  const target = Number(document.getElementById("goalTarget").value) || 0;
  const date = document.getElementById("goalDate").value || "";
  const err = document.getElementById("goalError");
  if (!name) { err.textContent = "Give your goal a name."; err.style.display = "block"; return; }
  if (goalNameTaken(name)) { err.textContent = "You already have a goal or category with that name."; err.style.display = "block"; return; }
  DB.goals.custom.push({ id: uid(), name, target, date });
  UI.goalFormOpen = false;
  saveDB(); render();
}
function setGoalField(id, field, value) {
  const g = DB.goals.custom.find(x => x.id === id);
  if (!g) return;
  g[field] = field === "target" ? (Number(value) || 0) : value;
  saveDB(); render();
}
// Renaming also updates past entries so your history and progress stay attached to the goal
function renameGoal(id, value) {
  const g = DB.goals.custom.find(x => x.id === id);
  const name = value.trim();
  if (!g || name === g.name) { render(); return; }
  if (!name || goalNameTaken(name, id)) { alert(!name ? "A goal needs a name." : "You already have a goal or category with that name."); render(); return; }
  const old = g.name;
  DB.txns.forEach(t => { if ((t.type==="saving"||t.type==="withdrawal") && t.category === old) t.category = name; });
  DB.recurring.forEach(r => { if (r.type==="saving" && r.category === old) r.category = name; });
  g.name = name;
  saveDB(); render();
}
function deleteGoal(id) {
  const snap = takeSnap();
  DB.goals.custom = DB.goals.custom.filter(x => x.id !== id);
  saveDB(); showToast("Goal removed", snap); render();
}

function doLogRecurring(id) {
  const item = DB.recurring.find(r => r.id === id);
  if (item && (item.type === "expense" || (item.type === "saving" && item.source !== "external"))) {
    const warn = overdrawMessage(resolveAcct(item.account), item.amount);
    if (warn && !confirm(warn + " Log it anyway?")) return;
  }
  const stats = computeStats(); logRecurring(id, stats.thisMonth); render();
}

// ---- loans (borrowed and lent) ----
function openLoanForm(dir) { UI.loanFormDir = dir === "lend" ? "lend" : "borrow"; UI.showLoanForm = true; render(); }
function closeLoanForm() { UI.showLoanForm = false; render(); }
function setLoanView(v) { UI.loanView = v === "owed" ? "owed" : v === "people" ? "people" : "owe"; if (UI.tab === "loans") render(); }
function onLoanTypeChange() {
  const monthly = document.getElementById("loanType").value === "monthly";
  document.getElementById("loanRateWrap").style.display = monthly ? "block" : "none";
  updateLoanPreview();
}
function updateLoanPreview() {
  const amt = Number(document.getElementById("loanAmount").value) || 0;
  const rate = Number(document.getElementById("loanRate").value) || 0;
  document.getElementById("loanPreview").textContent = amt > 0 && rate > 0 ? `That's ${fmtINR(Math.round(amt * rate / 100))} of interest every month.` : "";
}
function submitLoan() {
  const dir = UI.loanFormDir === "lend" ? "lend" : "borrow";
  const lender = document.getElementById("loanLender").value.trim();
  const amount = Number(document.getElementById("loanAmount").value);
  const date = document.getElementById("loanDate").value;
  const monthly = document.getElementById("loanType").value === "monthly";
  const rate = Number(document.getElementById("loanRate").value) || 0;
  const account = document.getElementById("loanAccount").value;
  const note = document.getElementById("loanNote").value.trim();
  const err = document.getElementById("loanError");
  const fail = (m) => { err.textContent = m; err.style.display = "block"; };
  if (!lender) return fail(dir === "lend" ? "Who did you lend to?" : "Who did you borrow from?");
  if (!amount || amount <= 0) return fail("Enter an amount greater than 0.");
  if (!date) return fail("Pick a date.");
  if (monthly && !(rate > 0)) return fail("Enter the monthly interest rate, or choose No interest.");
  if (dir === "lend" && account) {
    const warn = overdrawMessage(account, amount);
    if (warn && !confirm(warn + " Lend it anyway?")) return;
  }
  const loan = { id: uid(), dir, lender, principal: amount, date, rate: monthly ? rate : 0, note, status: "open", closedDate: null };
  DB.goals.loans.unshift(loan);
  if (account) { DB.txns.unshift({ id: uid(), type: dir === "lend" ? "lend" : "borrow", amount, category: "Loan", date, loanId: loan.id, account, note: lender }); UI.lastAccount = account; }
  UI.showLoanForm = false;
  saveDB(); render();
}
function openLoanPay(id, mode) { UI.loanPay = { id, mode }; render(); }
function closeLoanPay() { UI.loanPay = null; render(); }
function updateCloseTotal() {
  const p = UI.loanPay; const loan = p && loanById(p.id); if (!loan) return;
  const s = loanStats(loan);
  document.getElementById("lpTotal").textContent = fmtINR(s.outstanding + (Number(document.getElementById("lpInterest").value) || 0));
}
function submitLoanPay() {
  const p = UI.loanPay; const loan = p && loanById(p.id); if (!loan) return;
  const lend = isLend(loan);
  const s = loanStats(loan);
  const account = document.getElementById("lpAccount").value;
  const date = document.getElementById("lpDate").value;
  const err = document.getElementById("lpError");
  const fail = (m) => { err.textContent = m; err.style.display = "block"; };
  if (!date) return fail("Pick a date.");
  let principalAmt = 0, interestAmt = 0;
  if (p.mode === "interest") { interestAmt = Number(document.getElementById("lpAmount").value); if (!(interestAmt > 0)) return fail("Enter an amount greater than 0."); }
  else if (p.mode === "principal") {
    principalAmt = Number(document.getElementById("lpAmount").value);
    if (!(principalAmt > 0)) return fail("Enter an amount greater than 0.");
    if (principalAmt > s.outstanding) return fail(lend ? `They only owe you ${fmtINR(s.outstanding)}.` : `You only owe ${fmtINR(s.outstanding)}.`);
  } else {
    principalAmt = s.outstanding;
    const el = document.getElementById("lpInterest");
    interestAmt = el ? Math.max(0, Number(el.value) || 0) : 0;
  }
  if (!lend) { // paying money out: warn if the account can't cover it
    const warn = overdrawMessage(account, principalAmt + interestAmt);
    if (warn && !confirm(warn + " Pay anyway?")) return;
  }
  if (principalAmt > 0) DB.txns.unshift({ id: uid(), type: lend ? "collect" : "repay", amount: principalAmt, category: lend ? "Loan collected" : "Loan repayment", date, loanId: loan.id, account, note: loan.lender });
  if (interestAmt > 0) DB.txns.unshift({ id: uid(), type: lend ? "income" : "expense", amount: interestAmt, category: lend ? "Interest" : LOAN_INTEREST_CATEGORY, date, loanId: loan.id, account, note: (lend ? "Interest from " : "Interest \u00b7 ") + loan.lender });
  if (p.mode === "close") {
    if (interestAmt < s.interestDue) loan.waived = (loan.waived || 0) + (s.interestDue - interestAmt);
    loan.status = "closed"; loan.closedDate = date;
  } else refreshLoanStatus(loan);
  UI.lastAccount = account; UI.loanPay = null;
  saveDB(); render();
}
function toggleLoanActivity(id) { UI.loanOpenId = UI.loanOpenId === id ? null : id; render(); }
function undoLoanTxn(id) {
  const t = DB.txns.find(x => x.id === id); if (!t) return;
  const snap = takeSnap();
  DB.txns = DB.txns.filter(x => x.id !== id);
  const loan = loanById(t.loanId); if (loan) refreshLoanStatus(loan);
  saveDB(); showToast("Entry removed", snap); render();
}
function deleteLoan(id) {
  const loan = loanById(id); if (!loan) return;
  if (!confirm(`Delete the loan ${isLend(loan) ? "to" : "from"} ${loan.lender}? Its entries are removed too, so your balances will change.`)) return;
  const snap = takeSnap();
  DB.goals.loans = DB.goals.loans.filter(l => l.id !== id);
  DB.txns = DB.txns.filter(t => t.loanId !== id);
  if (UI.loanOpenId === id) UI.loanOpenId = null;
  saveDB(); showToast("Loan deleted", snap); render();
}
function setAccountCredit(id, checked) { const a = acctById(id); if (a) { a.credit = !!checked; saveDB(); render(); } }
function doDeleteRecurring(id) { if (UI.editingRecId === id) { UI.editingRecId = null; UI.recurringOpen = false; } const snap = takeSnap(); deleteRecurring(id); showToast("Recurring item removed", snap); render(); }
function openRecurringForm() { UI.recurringOpen = true; UI.editingRecId = null; UI.recFormType = "expense"; UI.recSource = "income"; render(); }
function editRecurring(id) { const r = DB.recurring.find(x => x.id === id); if (!r) return; UI.recurringOpen = true; UI.editingRecId = id; UI.recFormType = r.type; UI.recSource = r.source || "income"; render(); }
function closeRecurringForm() { UI.recurringOpen = false; UI.editingRecId = null; render(); }
function setRecFormType(t) { UI.recFormType = t; render(); }
function setRecSource(s) { UI.recSource = s; render(); }
function submitRecurring() {
  const amount = Number(document.getElementById("recAmount").value);
  const day = Number(document.getElementById("recDay").value);
  const category = document.getElementById("recCategory").value;
  const note = document.getElementById("recNote").value.trim();
  const err = document.getElementById("recError");
  if (!amount || amount<=0) { err.textContent="Enter an amount greater than 0."; err.style.display="block"; return; }
  if (!day || day<1 || day>31) { err.textContent="Day should be between 1 and 31."; err.style.display="block"; return; }
  const entry = { type: UI.recFormType||"expense", amount, category, day, note };
  if (entry.type === "saving") entry.source = UI.recSource || "income";
  const ra = document.getElementById("recAccount"); if (ra) entry.account = ra.value;
  const rk = document.getElementById("recKind"); entry.kind = (entry.type === "expense" && rk && (rk.value === "need" || rk.value === "want")) ? rk.value : "";
  const existing = UI.editingRecId ? DB.recurring.find(r => r.id === UI.editingRecId) : null;
  if (existing) {
    ["source", "account"].forEach(k => { delete existing[k]; }); // drop fields the new type may not use
    Object.assign(existing, entry); saveDB();
  } else addRecurring(entry);
  UI.recurringOpen = false; UI.editingRecId = null;
  render();
}

function exportCsv() {
  const header = "date,type,category,amount,source,account,note,kind";
  const q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const rows = DB.txns.map(t => {
    const acct = t.type === "transfer" ? acctName(t.from) + " -> " + acctName(t.to) : (accountEffects(t).length ? acctName(t.account) : "");
    return [t.date, t.type, q(t.category), t.amount, t.source || "", q(acct), q(t.note), t.type === "expense" && (t.kind === "need" || t.kind === "want") ? t.kind : ""].join(",");
  });
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `pennylog-${todayIso()}.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---- backup, restore, reset ----
function buildBackup() { return JSON.stringify({ app: "PennyLog", version: APP_VERSION, exportedAt: new Date().toISOString(), data: cloudCopy() }, null, 2); }
function exportBackup() {
  const blob = new Blob([buildBackup()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `pennylog-backup-${todayIso()}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
const VALID_TYPES = ["income", "expense", "saving", "withdrawal", "transfer", "borrow", "repay", "lend", "collect"];
// Returns { ok, message, count }; replaces the current data only when the file looks right
function restoreFromText(text) {
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { return { ok: false, message: "That file isn't a valid PennyLog backup." }; }
  const d = parsed && parsed.data ? parsed.data : parsed;
  if (!d || !Array.isArray(d.txns) || typeof d.goals !== "object" || d.goals === null) return { ok: false, message: "That file isn't a valid PennyLog backup." };
  const bad = d.txns.find(t => !t || typeof t.id !== "string" || !VALID_TYPES.includes(t.type) || !isFinite(t.amount) || !/^\d{4}-\d{2}-\d{2}$/.test(t.date || ""));
  if (bad) return { ok: false, message: "This backup has a damaged entry, so nothing was changed." };
  DB = normalizeDB({ txns: d.txns, goals: d.goals, recurring: Array.isArray(d.recurring) ? d.recurring : [] });
  saveDB();
  return { ok: true, message: "Backup restored.", count: d.txns.length };
}
function onRestoreFile(input) {
  const f = input.files && input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (!confirm("Replace ALL your current data with this backup?")) { input.value = ""; return; }
    const r = restoreFromText(String(reader.result));
    alert(r.ok ? `${r.message} ${r.count} entries loaded.` : r.message);
    input.value = ""; render();
  };
  reader.readAsText(f);
}
// Like Android's "Clear app data": sign out and wipe everything stored on THIS device (cloud data is untouched)
async function resetThisDevice() {
  const unsynced = AUTH.syncState !== "synced" ? "\n\nSome recent changes may not have synced yet and would be lost." : "";
  if (!confirm("Reset PennyLog on this device?\n\nThis signs you out and clears everything stored here (saved data, offline copy, settings). Your cloud data stays safe and comes back when you sign in again." + unsynced)) return;
  const safely = async (fn) => { try { await fn(); } catch (e) { /* keep going: reset as much as possible */ } };
  if (unsubscribeSnap) { unsubscribeSnap(); unsubscribeSnap = null; }
  await safely(() => window.__fb.signOut(window.__fb.auth));
  await safely(() => window.__fb.wipeFirestoreCache && window.__fb.wipeFirestoreCache());
  await safely(() => { localStorage.clear(); sessionStorage.clear(); });
  await safely(async () => { if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); } });
  await safely(async () => { if (navigator.serviceWorker) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } });
  await safely(async () => {
    if (window.indexedDB && indexedDB.databases) {
      const dbs = await indexedDB.databases();
      await Promise.all(dbs.map(d => new Promise(res => { const rq = indexedDB.deleteDatabase(d.name); rq.onsuccess = rq.onerror = rq.onblocked = () => res(); })));
    }
  });
  DB = normalizeDB(emptyDB());
  location.reload();
}
function clearAllData() {
  if (!confirm("Delete ALL your data? Every entry, loan, account, goal and setting is erased on every device. This can't be undone. (Tap Cancel and use Download backup first if you might want it back.)")) return;
  const typed = prompt("To confirm, type DELETE");
  if (!typed || typed.trim().toUpperCase() !== "DELETE") { alert("Nothing was deleted."); return; }
  DB = normalizeDB(emptyDB());
  UI.tab = "home"; UI.showForm = false; UI.showWithdraw = false; UI.showTransfer = false; UI.showAccounts = false; UI.showLoanForm = false; UI.loanPay = null; UI.editingId = null; UI.loanOpenId = null;
  saveDB(); render();
}

/* ==================== init ==================== */
applyTheme();
if (window.addEventListener) window.addEventListener("afterprint", () => { const a = document.getElementById("printArea"); if (a) a.innerHTML = ""; });
render();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
