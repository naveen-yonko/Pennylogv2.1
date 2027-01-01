// The ledger (DB), screen state (UI), cleaning of incoming data, saving on this device.

/* ==================== storage ==================== */
const STORE_KEY = "pennylog-db-v1";
function emptyDB() { return { txns: [], goals: { monthlyBudgets: {}, sportsTarget: 0, monthlySalary: 0, custom: [] }, recurring: [] }; }
const VALID_TYPES = ["income", "expense", "saving", "withdrawal", "transfer", "borrow", "repay", "lend", "collect"];
const ENTRY_TYPES = ["income", "expense", "saving"]; // what presets and recurring items can be
function isIsoDate(v) { return typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v); }
// Cleans data from outside this page (cloud, backup file, localStorage). Ids and numbers go into HTML and
// handlers unescaped, so nothing may leave here with an unexpected type or character. Text is escaped by esc() instead.
function sanitizeDB(d) {
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const num = (v) => { const n = Number(v); return isFinite(n) ? n : 0; };
  const text = (v, max) => String(v == null ? "" : v).slice(0, max || 300);
  const safeId = (v) => String(v == null ? "" : v).replace(/[^\w-]/g, "").slice(0, 64);
  // keeps only real objects and gives every one a safe, unique id
  const list = (v, prefix) => {
    const seen = new Set();
    return (Array.isArray(v) ? v : []).filter(isObj).map((x, i) => {
      const base = safeId(x.id) || prefix + "-" + i;
      let id = base; for (let n = 2; seen.has(id); n++) id = base + "-" + n;
      seen.add(id); x.id = id; return x;
    });
  };
  const has = (o, k) => o[k] !== undefined;
  const refs = (x, keys) => keys.forEach(k => { if (has(x, k)) { if (x[k] == null) delete x[k]; else x[k] = safeId(x[k]); } });
  const tidy = (x) => {
    ["category", "note"].forEach(k => { if (has(x, k)) x[k] = text(x[k]); });
    if (has(x, "source") && x.source !== "external" && x.source !== "income") delete x.source;
    if (has(x, "kind") && x.kind !== "need" && x.kind !== "want" && x.kind !== "") delete x.kind;
  };
  // An entry with a broken date keeps its money: use the day it was created (stored in its id), else today
  const dateFor = (x) => {
    if (isIsoDate(x.date)) return x.date;
    const ms = parseInt(String(x.id).slice(0, 8), 36);
    return ms > 1.5e12 && ms <= Date.now() ? localIso(new Date(ms)) : todayIso();
  };
  d = isObj(d) ? d : emptyDB();
  d.txns = list(d.txns, "txn").filter(t => VALID_TYPES.includes(t.type) && t.amount !== null && isFinite(Number(t.amount)));
  d.txns.forEach(t => { t.amount = num(t.amount); t.date = dateFor(t); tidy(t); if (has(t, "recurringMonth") && !/^\d{4}-\d{2}$/.test(t.recurringMonth || "")) delete t.recurringMonth; refs(t, ["account", "from", "to", "loanId", "recurringId", "splitId", "groupId", "ref"]); });
  d.recurring = list(d.recurring, "rec").filter(r => ENTRY_TYPES.includes(r.type));
  d.recurring.forEach(r => {
    r.amount = num(r.amount); r.day = Math.min(31, Math.max(1, Math.round(num(r.day)) || 1)); tidy(r); refs(r, ["account"]);
    if (has(r, "lastLoggedMonth") && !/^\d{4}-\d{2}$/.test(r.lastLoggedMonth || "")) r.lastLoggedMonth = null;
    if (has(r, "autoLog")) r.autoLog = !!r.autoLog;
    if (has(r, "autoFrom") && !isIsoDate(r.autoFrom)) delete r.autoFrom;
    if (has(r, "autoThrough") && !/^\d{4}-\d{2}$/.test(r.autoThrough || "")) delete r.autoThrough;
    if (has(r, "skippedMonths")) r.skippedMonths = Array.isArray(r.skippedMonths) ? [...new Set(r.skippedMonths.filter(m => /^\d{4}-\d{2}$/.test(m)))] : [];
  });
  const g = d.goals = isObj(d.goals) ? d.goals : {};
  ["monthlySalary", "sportsTarget"].forEach(k => { if (has(g, k)) g[k] = Math.max(0, num(g[k])); });
  const budgets = {};
  if (isObj(g.monthlyBudgets)) Object.keys(g.monthlyBudgets).forEach(k => { if (k !== "__proto__") budgets[k] = Math.max(0, num(g.monthlyBudgets[k])); });
  g.monthlyBudgets = budgets;
  if (has(g, "started")) g.started = !!g.started;
  g.custom = list(g.custom, "goal");
  g.custom.forEach(x => { x.name = text(x.name, 80) || "Goal"; x.target = Math.max(0, num(x.target)); x.date = /^\d{4}-(0[1-9]|1[0-2])$/.test(x.date || "") ? x.date : ""; });
  if (Array.isArray(g.accounts)) { g.accounts = list(g.accounts, "acc"); g.accounts.forEach(a => { a.name = text(a.name, 80) || "Account"; a.opening = num(a.opening); if (has(a, "credit")) a.credit = !!a.credit; if (has(a, "lastChecked") && !isIsoDate(a.lastChecked)) delete a.lastChecked; }); }
  if (has(g, "defaultAccount")) g.defaultAccount = safeId(g.defaultAccount);
  ["expenseCats", "incomeCats"].forEach(k => { if (Array.isArray(g[k])) g[k] = [...new Set(g[k].filter(c => typeof c === "string" && c.trim()).map(c => text(c, 80)))]; });
  if (Array.isArray(g.presets)) { g.presets = list(g.presets, "pre").filter(p => ENTRY_TYPES.includes(p.type)); g.presets.forEach(p => { p.label = text(p.label, 80); p.amount = num(p.amount); tidy(p); }); }
  if (Array.isArray(g.loans)) {
    g.loans = list(g.loans, "loan");
    g.loans.forEach(l => {
      l.lender = text(l.lender, 80) || "Someone"; l.principal = Math.max(0, num(l.principal)); l.rate = Math.max(0, num(l.rate)); l.date = dateFor(l);
      if (has(l, "waived")) l.waived = Math.max(0, num(l.waived));
      if (has(l, "note")) l.note = text(l.note);
      if (has(l, "dir") && l.dir !== "lend") l.dir = "borrow";
      l.status = l.status === "closed" ? "closed" : "open";
      if (!isIsoDate(l.closedDate)) l.closedDate = null;
    });
  }
  return d;
}
// Fills in missing fields and moves the old hardcoded sports fund into a normal, editable goal (once)
function normalizeDB(d) {
  d = sanitizeDB(d);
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
  g.overallBudget = Number(g.overallBudget) > 0 ? Number(g.overallBudget) : 0; // 0 = no limit
  if (!d.goals.migratedV3) {
    const used = d.txns.some(t => t.category === LEGACY_SPORTS);
    if ((d.goals.sportsTarget > 0 || used) && !d.goals.custom.some(g => g.name === LEGACY_SPORTS)) {
      d.goals.custom.push({ id: "goal-legacy-sports", name: LEGACY_SPORTS, target: d.goals.sportsTarget || 0, date: "" });
    }
    d.goals.migratedV3 = true;
  }
  return d;
}
function loadLocalDB() {
  try { const raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return emptyDB();
}
// Returns false when the browser refuses (storage full or blocked); the cloud save still goes ahead
function saveLocalDB() { if (!ownsStorage()) return false; try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); return true; } catch (e) { return false; } }

let DB = normalizeDB(loadLocalDB());
let UI = { tab: "home", showForm: false, formType: "expense", editingId: null, recurringOpen: false, goalFormOpen: false, presetFormOpen: false, editingPresetId: null, editingRecId: null, personOpen: null, reviewYear: "", formKind: "", kindTouched: false, showTransfer: false, editingTransferId: null, showAccounts: false, checkAcct: null, showLoanForm: false, loanPay: null, loanOpenId: null, loanFormDir: "borrow", loanView: "owe", catTab: "expense", formAccount: null, lastAccount: null, formSource: "income", showWithdraw: false, pwVisible: false, mobileMenuOpen: false, listScope: "month", histFilter: "all", histQ: "", histCat: "", histAcct: "", histFrom: "", histTo: "", rowLimit: 200, formMore: false, quickMode: false, catTouched: false, catsAll: false, showStart: false, histOpen: false, budgetAll: false, open: {} };
let AUTH = { user: null, ready: false, mode: "login", error: "", syncState: "offline" };

const OWNER_KEY = "pennylog-owner";
let unsubscribeSnap = null;
// Firestore rejects `undefined` values, so always send a clean copy
function cloudCopy() { return JSON.parse(JSON.stringify(DB)); }
