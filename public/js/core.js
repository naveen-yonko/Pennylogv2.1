// Constants, icons and small helpers.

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
const APP_VERSION = "5.0";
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
  dots: '<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  filter: '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
  paste: '<rect x="5.5" y="5" width="13" height="15.500" rx="2"/><path d="M9 5V3.500h6V5M9 11h6M9 15h4"/>',
  share: '<path d="M12 15V4M8 7.500 12 3.500l4 4"/><path d="M6 12v7.500h12V12"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  history: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  transfer: '<path d="M4 8h13"/><path d="M14 4.5 17.5 8 14 11.5"/><path d="M20 16H7"/><path d="M10 12.5 6.5 16 10 19.5"/>',
  accounts: '<rect x="3.5" y="6.5" width="17" height="12" rx="2"/><path d="M3.5 10.5h17"/><path d="M15.5 14.5h2"/>',
  tag: '<path d="M3.5 12.5V5.5a2 2 0 0 1 2-2h7l8 8-9 9-8-8Z"/><circle cx="8.5" cy="8.5" r="1.1"/>',
  bolt: '<path d="M13 3.5 5.5 13.5H11L10 20.5l7.5-10H12L13 3.5Z"/>',
  food: '<path d="M7 3.5v6a2 2 0 0 0 2 2v9M5 3.5v5M9 3.5v5M11 3.5v6a2 2 0 0 1-2 2"/><path d="M16.5 20.5v-7h-2V8c0-2.6 1-4.2 2-4.5z"/>',
  bus: '<rect x="4.5" y="4" width="15" height="13" rx="2.5"/><path d="M4.5 11.5h15"/><path d="M7.5 17v2.5M16.5 17v2.5"/><circle cx="8" cy="14.3" r=".6" fill="currentColor"/><circle cx="16" cy="14.3" r=".6" fill="currentColor"/>',
  bag: '<path d="M5.5 8h13l1 12h-15z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
  film: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M10 9.2v5.6l4.6-2.8z"/>',
  book: '<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5Z"/><path d="M12 6.5v13"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M4 13h16M12 9v11"/><path d="M12 9C9 9 7.5 7.700 8 6c.6-1.900 3.500-1.200 4 3 .5-4.200 3.400-4.900 4-3 .5 1.700-1 3-4 3Z"/>',
  work: '<rect x="3.5" y="8" width="17" height="11.500" rx="2"/><path d="M9 8V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v2M3.500 13h17"/>',
  rupee: '<path d="M7.5 6h9M7.5 10h9"/><path d="M10 6c4.5 0 5.5 2 5.5 4S14 14 10 14l5.5 5"/>',
};
function icon(name, size) {
  size = size || 18;
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}
function catIcon(type) { return (type === "borrow" || type === "repay" || type === "lend" || type === "collect") ? "rupee" : type === "transfer" ? "transfer" : (type === "income" || type === "withdrawal") ? "income" : type === "saving" ? "sprout" : "expense"; }
// Picture and colour for a category. Your own categories are matched by the words in their name.
const CAT_LOOKS = [
  [/^food$|grocer|snack|lunch|dinner|coffee|tea|restaurant|dining/i, "food", "brass"],
  [/transport|travel|fuel|petrol|bus|train|auto|cab|bike|car\b/i, "bus", "loan"],
  [/^rent$|house|home|hostel|\bpg\b/i, "home", "expense"],
  [/utilit|bill|electric|internet|phone|mobile|recharge|water|gas/i, "bolt", "withdraw"],
  [/shop|cloth|gadget|amazon/i, "bag", "plum"],
  [/health|medic|doctor|gym|fitness/i, "heart", "saving"],
  [/entertain|movie|game|subscription|music|\bfun\b/i, "film", "income"],
  [/educat|book|course|college|school|fees|exam/i, "book", "loan"],
  [/gift|donat|charity/i, "gift", "plum"],
  [/interest|loan|emi\b/i, "rupee", "loan"],
];
function catLook(name) { const l = CAT_LOOKS.find(([re]) => re.test(name || "")); return l ? { icon: l[1], color: "var(--" + l[2] + ")" } : null; }
function txnLook(t) {
  if (t.type === "expense" && !t.auto) return catLook(t.category) || { icon: "tag", color: "var(--ink-soft)" };
  if (t.type === "income") return { icon: /salary|freelance|bonus|stipend/i.test(t.category) ? "work" : /gift/i.test(t.category) ? "gift" : "income", color: "var(--income)" };
  return { icon: catIcon(t.type), color: TYPE_META[t.type].color };
}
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
function catsFor(type) { return type === "income" ? incomeCategories() : (type === "saving" || type === "withdrawal") ? savingCategories() : expenseCategories(); }

/* ==================== helpers ==================== */
// Results worth sharing between the parts of ONE render() (ledger, stats, balances). It only exists while
// render() is building the page and is thrown away straight after, so it can never show old numbers.
let RC = null;
function once(key, make) {
  if (!RC) return make();
  if (RC.txns !== DB.txns || RC.n !== DB.txns.length) RC = { txns: DB.txns, n: DB.txns.length, got: {} };
  return key in RC.got ? RC.got[key] : (RC.got[key] = make());
}
// Building a formatter is slow, so rows share these (same output as toLocaleString / toLocaleDateString)
const INR_FORMAT = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" });
// Time + 10 random characters: a big import creates thousands of ids in the same millisecond, and none may repeat
function uid() {
  const r = Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
  return Date.now().toString(36) + r;
}
function fmtINR(n) {
  const v = Math.round(Number(n || 0)) || 0; // whole rupees; also avoids "-0"
  const sign = v < 0 ? "\u2212" : "";
  return sign + "\u20B9" + INR_FORMAT.format(Math.abs(v));
}
function byteSize(str) { return new TextEncoder().encode(str).length; } // Firestore counts bytes; Hindi or Tamil text takes 3 per letter
function round2(x) { return Math.round(x * 100) / 100; } // keeps floating-point dust out of balances
function fmtDateShort(iso) { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? "Invalid Date" : DAY_FORMAT.format(d); }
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
function accountBalances(excludeId) { return excludeId === undefined ? once("balances", () => sumBalances()) : sumBalances(excludeId); }
function sumBalances(excludeId) {
  const bal = {};
  DB.goals.accounts.forEach(a => { bal[a.id] = a.opening || 0; });
  DB.txns.forEach(t => { if (t.id !== excludeId) accountEffects(t).forEach(([id, d]) => { bal[id] += d; }); });
  Object.keys(bal).forEach(k => { bal[k] = round2(bal[k]); });
  return bal;
}
// Warning text when paying `outflow` from an account would push it below zero ("" if fine)
function overdrawMessage(accId, outflow, excludeId) {
  const a = acctById(accId);
  if (!a || a.credit || !(outflow > 0) || !balanceKnown()) return "";
  const bal = accountBalances(excludeId)[accId] || 0;
  if (round2(bal - outflow) >= 0) return "";
  return bal >= 0
    ? `${a.name} only has ${fmtINR(bal)}, so this would take it to ${fmtINR(bal - outflow)}.`
    : `${a.name} is already at ${fmtINR(bal)}; this would take it to ${fmtINR(bal - outflow)}.`;
}
function openingTotal() { return round2(DB.goals.accounts.reduce((s, a) => s + (a.opening || 0), 0)); }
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
function sortTxns(list) { return [...list].sort((a,b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0); }
function monthLabel(key) { const [y,m] = key.split("-"); return new Date(Number(y), Number(m)-1, 1).toLocaleDateString("en-GB", { month: "short" }); }
function fyRange(now) {
  now = now || new Date();
  const y = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return { start: new Date(y,3,1), end: new Date(y+1,2,31,23,59,59), label: `FY ${y}-${String(y+1).slice(2)}` };
}
function inRange(iso, r) { const d = new Date(iso + "T00:00:00"); return d >= r.start && d <= r.end; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
