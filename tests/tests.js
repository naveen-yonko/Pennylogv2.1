// PennyLog regression tests. Run:  npm test   (no install needed; it stubs the browser)
// It loads the files in public/js, pretends today is 12 Oct 2026, and checks the money logic and every page.
const fs = require("fs");
const path = require("path");
const store = {};
global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; }, clear: () => { for (const k of Object.keys(store)) delete store[k]; } };
let sessionCleared = 0; global.sessionStorage = { clear() { sessionCleared++; } };
const root = { innerHTML: "" };
const els = {};
const mk = (v = "") => ({ value: v, style: {}, textContent: "", innerHTML: "", options: [], insertAdjacentHTML() {}, classList: { add() {}, remove() {} } });
global.document = { getElementById: (id) => els[id] || (id === "root" ? root : mk()), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}), body: {} };
global.window = global; global.window.scrollTo = () => {};
global.navigator = {}; global.PENNYLOG_TEST = true; // render() re-throws instead of showing its recovery page
let CONFIRM = true; global.confirm = () => CONFIRM;
let PROMPT = "DELETE"; global.prompt = () => PROMPT;
let lastAlert = ""; global.alert = (m) => { lastAlert = m; };
const RealDate = Date;
global.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super("2026-10-12T11:00:00"); } static now() { return new RealDate("2026-10-12T11:00:00").getTime(); } };
const SITE = path.join(__dirname, "..", "public");
const HTML = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
const SCRIPTS = [...HTML.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]).filter(f => f !== "js/theme.js");
const APP = SCRIPTS.map(f => fs.readFileSync(path.join(SITE, f), "utf8")).join("\n"); // same files, same order as the page
eval(APP + `
;global.__t = { get DB(){return DB;}, setDB:(d)=>{DB=normalizeDB(d);}, UI, AUTH, computeStats, buildLedger, viewHome, viewHistory, viewList, viewIncome, viewGoals, viewSheet, viewTransferSheet, viewAccountsSheet, viewCategoriesCard, viewPresetsCard, viewSettings, viewLoans, viewLoanSheet, viewLoanPaySheet, homeLoansCard, safeToSpendCard, reconcileCard, render, accountBalances, openingTotal, acctName, savingCategories, catsFor, submitSheet, submitTransfer, openTransfer, openForm, openEdit, applyPreset, setSheetType, setSheetSource, submitPreset, deletePreset, addCategory, renameCategory, deleteCategory, addAccount, renameAccount, setAccountBalance, deleteAccount, makeDefaultAccount, setAccountCredit, logRecurring, doLogRecurring, exportCsv, onBudgetChange, submitWithdraw, viewWithdrawSheet, normalizeDB, txnRow, quickChips, setCatTab, viewTxns, submitGoal, renameGoal, deleteGoal, setGoalField, goalNameTaken, monthsUntil, goalCaption, loanStats, loanSuggestions, loanById, addMonthsIso, refreshLoanStatus, submitLoan, submitLoanPay, openLoanPay, undoLoanTxn, deleteLoan, overdrawMessage, updateCloseTotal, toggleLoanActivity, doSignOut, openLoans, openDebts, openLends, isLend, setLoanView, openLoanForm, doGoogleSignIn, friendlyAuthError, resetThisDevice, viewAuth, clearAllData, buildBackup, restoreFromText, fmtINR, inRange, fyRange, round2, histMatch, histResultsHtml, histActive, onHistFilter, clearHistFilters, statementHtml, printStatement, categoryBreakdownCard, incomeSpendCard, chartMonthsData, hasPin, get LOCK(){return LOCK;}, pinPress, pinBack, startSetPin, changePin, removePin, lockNow, pinCancel, setAutoLock, checkPin, viewLockScreen, viewSecurityCard, clearPinData, onVisibilityChange, themeMode, effectiveTheme, applyTheme, setTheme, viewAppearanceCard, takeSnap, showToast, doUndo, hideToast, budgetStatus, budgetAlertsCard, budgetPct, doDeleteTxn, deleteTransfer, doDeleteRecurring, get UNDO(){return UNDO;}, kindBlock, setFormKind, suggestKind, kindTotals, kindMonthly, stackedKindBars, needsWantsCard, untaggedCard, setKind, needsWantsTrendCard, loanPeople, viewPeople, togglePerson, reviewData, viewReview, setReviewYear, groupedBars, parseCsv, parseCsvDate, parseCsvAmount, guessHeaderRow, guessCsvMap, csvStart, csvCandidates, csvMapSet, csvOptSet, csvToggle, csvImportDo, viewCsvSheet, csvCancel, csvHeaderRowSet, onCsvFile, get CSV(){return CSV;}, editPreset, closePresetForm, openPresetForm, editRecurring, submitRecurring, openRecurringForm, closeRecurringForm, setRecFormType, viewRecurring, saveDB:()=>{}, realSaveDB: saveDB, get SYNC(){return SYNC;}, mergeData, mergeDB, sameData, sanitizeDB, flushSync, endSession, deleteMyAccount, submitAuth, doForgotPassword, renderSoon, authMessage, uid, viewDataCard, get SPLIT(){return SPLIT;}, splitPlan, splitBlock, toggleSplit, setSplitMode, addSplitPerson, removeSplitPerson, splitPreviewText, presetBlock, frequentEntries, applyFrequent, monthSpent, overallPct, onOverallBudgetChange, overallBudgetCard, monthForecast, forecastCard, netSavedFor, autoLogRecurring, skipRecurring, unskipRecurring, recurringMonthlyOut, ACTIONS, runAction, newsCard, closeNews, drawUpdateBar, get UPDATE(){return UPDATE;}, parseQuick, applyQuick, openShortcut, partsPlan, deletePurchase, get PARTS(){return PARTS;}, openBalanceCheck, submitBalanceCheck, updateBalanceGap, viewBalanceCheckSheet, balanceToday, sumAmount, catTiles, catsByUse, quickCategory, needsStart, balanceKnown, startCard, saveStart, skipStart, safeToSpend, showCategory, spendCalendarCard, showLoan, overdrawMessage, NAV, syncHistory, onBack, navWanted, parseCsv, parsePhonePe, looksLikePhonePe, statementStart, csvCatSet, csvAcctSet, csvOptSet, csvImportDo, pdfStart };`);
const t = global.__t;
let fails = 0, passes = 0;
const chk = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); ok ? passes++ : fails++; console.log((ok ? "PASS" : "FAIL") + "  " + name + (ok ? "" : "  -> got " + JSON.stringify(got) + ", wanted " + JSON.stringify(want))); };
let id = 0; const tx = (type, amount, category, date, extra = {}) => ({ id: "i" + (id++), type, amount, category, date, note: "", ...extra });
t.AUTH.user = { email: "a@b.c" }; t.AUTH.ready = true;

{
console.log('=== Part 1: ledger, goals, previous-balance expense ===');

console.log("--- A. your exact case: Sept deficit, Oct salary ---");
t.setDB({ goals:{monthlyBudgets:{},sportsTarget:200000,monthlySalary:20000}, recurring:[], txns:[
  tx("income",14124,"Salary","2026-09-05"), tx("expense",13300,"Food","2026-09-20"),
  tx("saving",2000,"Sports fund (Hyrox/IRONMAN)","2026-09-25",{source:"income"}),
  tx("income",20000,"Salary","2026-10-07") ]});
let s = t.computeStats();
chk("cash in hand unchanged", s.cashInHand, 18824);
chk("spent this month now includes the 1,176 clearance", s.monthExpense, 1176);
chk("clearance amount", s.monthClearance, 1176);
chk("left over = cash in hand", s.leftover, 18824);
chk("top-spending has 'Previous balance' 1,176", s.byCat["Previous balance"], 1176);
const spend = t.viewList("expense","x");
chk("Spend page lists 'Previous balance'", spend.includes("Previous balance"), true);
chk("...as automatic, read-only (Auto pill, no edit click)", spend.includes(">Auto<") && !spend.includes("openEdit('auto-"), true);
chk("Sept 'spent' unaffected (13,300, no clearance)", t.buildLedger()[1].spent, 13300);

console.log("--- B. withdraw from savings, then spend ---");
t.DB.txns.unshift(tx("withdrawal",5000,"Sports fund (Hyrox/IRONMAN)","2026-10-10"));
t.DB.txns.unshift(tx("expense",3000,"Food","2026-10-11"));
s = t.computeStats();
chk("spent = 3,000 real + 1,176 clearance", s.monthExpense, 4176);
chk("cash = 18,824 + 5,000 - 3,000", s.cashInHand, 20824);
chk("left over matches cash", s.leftover, 20824);
chk("withdrawn shown", s.monthWithdrawn, 5000);

console.log("--- C. surplus month carries forward (no expense) ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",10000,"Salary","2026-09-05"), tx("expense",4000,"Food","2026-09-10"), tx("income",20000,"Salary","2026-10-05") ]});
s = t.computeStats();
chk("no clearance", s.monthClearance, 0);
chk("carry = 6,000", s.openingCarry, 6000);
chk("left over = 26,000", s.leftover, 26000);
chk("spent = 0", s.monthExpense, 0);
chk("History shows what was left from last month", t.viewHistory().includes("Left over from"), true);

console.log("--- D. two deficit months in a row ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",1000,"Salary","2026-08-05"), tx("expense",1500,"Food","2026-08-10"), tx("expense",676,"Food","2026-09-10"), tx("income",20000,"Salary","2026-10-05") ]});
const L = t.buildLedger();
chk("Aug closing -500", L[2].closing, -500);
chk("Sept clearance 500", L[1].clearance, 500);
chk("Sept closing -1,176", L[1].closing, -1176);
chk("Oct clearance 1,176", L[0].clearance, 1176);
chk("Oct left over = 18,824", t.computeStats().leftover, 18824);
chk("cash = left over", t.computeStats().cashInHand, t.computeStats().leftover);

console.log("--- E. goals: migration + customizing ---");
t.setDB({ goals:{monthlyBudgets:{},sportsTarget:200000}, recurring:[], txns:[ tx("saving",2000,"Sports fund (Hyrox/IRONMAN)","2026-09-25",{source:"income"}) ]});
chk("legacy sports fund migrated to an editable goal", t.DB.goals.custom.length, 1);
chk("...with its old target", t.DB.goals.custom[0].target, 200000);
chk("...and its progress", t.computeStats().goalProgress[0].saved, 2000);
const again = t.normalizeDB(JSON.parse(JSON.stringify(t.DB)));
chk("migration does not run twice", again.goals.custom.length, 1);
els.goalName={value:"Laptop"}; els.goalTarget={value:"60000"}; els.goalDate={value:"2027-03"}; els.goalError={style:{},textContent:""};
t.submitGoal();
chk("new goal added", t.DB.goals.custom.length, 2);
chk("new goal is a savings category", t.savingCategories().includes("Laptop"), true);
chk("add-saving form offers it", t.viewList("saving","x").length>0 && t.savingCategories().indexOf("Laptop") < t.savingCategories().indexOf("Other"), true);
chk("duplicate name rejected", t.goalNameTaken("laptop"), true);
chk("built-in name rejected", t.goalNameTaken("PPF"), true);
const lap = t.DB.goals.custom.find(g=>g.name==="Laptop");
t.DB.txns.unshift(tx("saving",10000,"Laptop","2026-10-01",{source:"income"}));
t.renameGoal(lap.id, "New laptop");
chk("rename moves past entries too", t.DB.txns.find(x=>x.amount===10000).category, "New laptop");
chk("renamed goal keeps its progress", t.computeStats().goalProgress.find(g=>g.name==="New laptop").saved, 10000);
t.DB.txns.unshift(tx("withdrawal",4000,"New laptop","2026-10-02"));
chk("withdrawal lowers goal progress", t.computeStats().goalProgress.find(g=>g.name==="New laptop").saved, 6000);
chk("monthly amount needed (to Mar 2027)", t.monthsUntil("2027-03"), 6);
chk("caption: 54,000 left / 6 months = 9,000/month", t.goalCaption({target:60000,saved:6000,date:"2027-03"}).startsWith("₹9,000/month"), true);
const hasSports = t.DB.goals.custom.find(g=>g.name==="Sports fund (Hyrox/IRONMAN)");
t.deleteGoal(hasSports.id);
chk("deleting a goal does not bring it back on reload", t.normalizeDB(JSON.parse(JSON.stringify(t.DB))).goals.custom.some(g=>g.name==="Sports fund (Hyrox/IRONMAN)"), false);
chk("past entries of a deleted goal stay selectable", t.savingCategories().includes("Sports fund (Hyrox/IRONMAN)"), true);

console.log("--- F. every page renders ---");
t.setDB({ goals:{monthlyBudgets:{}}, recurring:[{id:"r1",type:"expense",amount:5000,category:"Rent",day:15,lastLoggedMonth:null}], txns:[ tx("income",14124,"Salary","2026-09-05"), tx("expense",13300,"Food","2026-09-20"), tx("income",20000,"Salary","2026-10-07") ]});
for (const tab of ["home","income","expenses","savings","history","goals","settings"]) { t.UI.tab=tab; root.innerHTML=""; t.render(); chk("render "+tab, root.innerHTML.length>500, true); }
t.UI.tab="home"; t.render();
chk("safe-to-spend card shown", root.innerHTML.includes("Safe to spend"), true);
t.UI.tab = "goals"; t.render(); chk("goals prompt when none", root.innerHTML.includes("No goals yet"), true);
}

{
console.log('=== Part 2: accounts, transfers, presets, categories ===');
const setup = () => t.setDB({ goals:{monthlyBudgets:{Food:5000},sportsTarget:200000,monthlySalary:20000}, recurring:[], txns:[
  tx("income",14124,"Salary","2026-09-05"), tx("expense",13300,"Food","2026-09-20"),
  tx("saving",2000,"Sports fund (Hyrox/IRONMAN)","2026-09-25",{source:"income"}), tx("income",20000,"Salary","2026-10-07") ]});

console.log("--- A. your existing data after upgrade ---");
setup();
chk("two default accounts created", t.DB.goals.accounts.map(a=>a.name), ["Cash","Bank / UPI"]);
chk("default account is Bank / UPI", t.DB.goals.defaultAccount, "acc-bank");
let s = t.computeStats();
chk("cash in hand unchanged", s.cashInHand, 18824);
chk("left over unchanged", s.leftover, 18824);
chk("spent incl. previous-balance clearance unchanged", s.monthExpense, 1176);
let bal = t.accountBalances();
chk("old entries land in default account (Bank)", bal["acc-bank"], 18824);
chk("Cash is 0", bal["acc-cash"], 0);
chk("accounts add up to cash in hand", bal["acc-bank"]+bal["acc-cash"], s.cashInHand);
chk("default presets seeded", t.DB.goals.presets.length, 4);
chk("default categories seeded", t.DB.goals.expenseCats.includes("Food") && t.DB.goals.incomeCats.includes("Gift"), true);
chk("migrated twice = same (deterministic ids)", t.normalizeDB(JSON.parse(JSON.stringify(t.DB))).goals.accounts.map(a=>a.id), ["acc-cash","acc-bank"]);

console.log("--- B. transfer Bank -> Cash ---");
els.tFrom={value:"acc-bank"}; els.tTo={value:"acc-cash"}; els.tAmount={value:"2000"}; els.tDate={value:"2026-10-12"}; els.tNote={value:"ATM"}; els.tError={style:{},textContent:""};
t.submitTransfer();
bal = t.accountBalances(); s = t.computeStats();
chk("bank -2000", bal["acc-bank"], 16824);
chk("cash +2000", bal["acc-cash"], 2000);
chk("total cash in hand unchanged", s.cashInHand, 18824);
chk("transfer is NOT income/expense", [s.monthIncome, s.monthExpense], [20000, 1176]);
chk("left over unchanged by transfer", s.leftover, 18824);
chk("history shows 'Bank / UPI → Cash'", t.viewHistory().includes("Bank / UPI \u2192 Cash"), true);
chk("Money moved filter chip exists", t.viewHistory().includes("setHistFilter('transfer')"), true);
t.UI.histFilter = "transfer"; chk("transfer filter shows it", t.viewHistory().includes("ATM")||t.viewHistory().includes("Cash"), true);
t.UI.histFilter = "all";
els.tFrom={value:"acc-cash"}; els.tTo={value:"acc-cash"}; t.submitTransfer();
chk("same-account transfer rejected", els.tError.textContent, "Pick two different accounts.");

console.log("--- C. spend from Cash, income into Bank, withdraw into Cash ---");
t.UI.showForm=true; t.UI.formType="expense"; t.UI.formSource="income"; t.UI.formAccount="acc-cash"; t.UI.editingId=null;
els.fAmount={value:"150"}; els.fCategory={value:"Food"}; els.fDate={value:"2026-10-12"}; els.fNote={value:"Lunch"}; els.fError={style:{},textContent:""};
t.submitSheet();
bal = t.accountBalances();
chk("lunch paid from Cash", bal["acc-cash"], 1850);
chk("bank untouched", bal["acc-bank"], 16824);
chk("cash in hand = 18,674", t.computeStats().cashInHand, 18674);
chk("remembers last used account", t.UI.lastAccount, "acc-cash");
t.DB.txns.unshift(tx("withdrawal",1000,"Sports fund (Hyrox/IRONMAN)","2026-10-12",{account:"acc-cash"}));
chk("withdrawal lands in chosen account", t.accountBalances()["acc-cash"], 2850);
t.DB.txns.unshift(tx("saving",500,"PPF","2026-10-12",{source:"external"}));
chk("outside-income saving touches no account", t.accountBalances()["acc-bank"], 16824);
t.DB.txns.unshift(tx("saving",700,"PPF","2026-10-12",{source:"income",account:"acc-bank"}));
chk("saving from cash reduces chosen account", t.accountBalances()["acc-bank"], 16124);
let sum = Object.values(t.accountBalances()).reduce((a,b)=>a+b,0);
chk("accounts still add up to cash in hand", sum, t.computeStats().cashInHand);

console.log("--- D. manage accounts ---");
els.newAcctName={value:"Credit card"}; els.newAcctBal={value:"0"}; els.acctError={style:{},textContent:""};
t.addAccount();
const cc = t.DB.goals.accounts.find(a=>a.name==="Credit card");
chk("account added", !!cc, true);
t.DB.txns.unshift(tx("expense",3000,"Shopping","2026-10-12",{account:cc.id}));
chk("card goes negative (owed)", t.accountBalances()[cc.id], -3000);
els.tFrom={value:"acc-bank"}; els.tTo={value:cc.id}; els.tAmount={value:"3000"}; els.tDate={value:"2026-10-12"}; els.tNote={value:"pay card bill"}; t.UI.editingTransferId=null; t.submitTransfer();
chk("paying the card bill via transfer clears it", t.accountBalances()[cc.id], 0);
const before = t.computeStats().cashInHand;
t.setAccountBalance("acc-bank", "10000");
chk("set balance to match real life", t.accountBalances()["acc-bank"], 10000);
chk("...cash in hand follows", t.computeStats().cashInHand, before + (10000 - (before - (t.accountBalances()["acc-cash"]+t.accountBalances()[cc.id]))));
sum = Object.values(t.accountBalances()).reduce((a,b)=>a+b,0);
chk("accounts still add up after balance edit", sum, t.computeStats().cashInHand);
chk("left over still matches cash", t.computeStats().leftover, t.computeStats().cashInHand);
t.renameAccount(cc.id, "HDFC card"); chk("rename works", t.acctName(cc.id), "HDFC card");
t.renameAccount(cc.id, "cash"); chk("duplicate name rejected", t.acctName(cc.id), "HDFC card");
const cashBefore = t.computeStats().cashInHand;
t.deleteAccount(cc.id);
chk("delete moves entries; total cash unchanged", t.computeStats().cashInHand, cashBefore);
chk("account removed", t.DB.goals.accounts.some(a=>a.id===cc.id), false);
sum = Object.values(t.accountBalances()).reduce((a,b)=>a+b,0);
chk("accounts add up after delete", sum, t.computeStats().cashInHand);

console.log("--- E. quick presets ---");
els.fAmount=mk(); els.fNote=mk(); els.fCategory=mk(); t.UI.editingId=null; t.openForm("expense","pre-tea");
chk("openForm with preset doesn't crash and tracks type", t.UI.formType, "expense");
els.fAmount=mk(); els.fNote=mk(); els.fCategory=mk(); t.applyPreset("pre-tea");
chk("preset fills amount", els.fAmount.value, 30);
chk("preset fills note", els.fNote.value, "Tea");
chk("preset fills category", els.fCategory.value, "Food");
chk("Spend page shows quick chips", t.viewList("expense","x").includes("Tea \u20B930"), true);
chk("Income page has no expense chips", t.viewIncome(t.computeStats()).includes("Tea \u20B930"), false);
els.presetLabel={value:"Salary bonus"}; els.presetAmount={value:"5000"}; els.presetType={value:"income"}; els.presetCategory={value:"Bonus"}; els.presetError={style:{},textContent:""};
t.submitPreset();
chk("custom preset added", t.DB.goals.presets.some(p=>p.label==="Salary bonus"&&p.type==="income"), true);
chk("income chips show it", t.viewIncome(t.computeStats()).includes("Salary bonus"), true);
t.deletePreset("pre-tea"); chk("preset deleted", t.DB.goals.presets.some(p=>p.id==="pre-tea"), false);
chk("add-sheet shows presets only for new entries", t.viewSheet().includes("applyPreset("), true);

console.log("--- F. custom categories ---");
t.UI.catTab="expense"; els.newCatName={value:"Gym"}; t.addCategory();
chk("expense category added", t.catsFor("expense").includes("Gym"), true);
chk("shows in add form", t.viewSheet().includes(">Gym<"), true);
t.addCategory(); chk("duplicate rejected (still one Gym)", t.catsFor("expense").filter(c=>c==="Gym").length, 1);
t.DB.txns.unshift(tx("expense",800,"Gym","2026-10-12",{account:"acc-bank"}));
t.DB.goals.monthlyBudgets["Gym"]=1000;
t.DB.goals.presets.push({id:"p-gym",label:"Gym day",amount:100,type:"expense",category:"Gym"});
const gi = t.DB.goals.expenseCats.indexOf("Gym");
t.renameCategory("expense", gi, "Fitness");
chk("rename updates past entries", t.DB.txns.find(x=>x.amount===800).category, "Fitness");
chk("rename moves the budget", [t.DB.goals.monthlyBudgets["Fitness"], t.DB.goals.monthlyBudgets["Gym"]], [1000, undefined]);
chk("rename updates presets", t.DB.goals.presets.find(p=>p.id==="p-gym").category, "Fitness");
t.renameCategory("expense", t.DB.goals.expenseCats.indexOf("Other"), "Misc"); chk("built-in 'Other' can't be renamed", t.DB.goals.expenseCats.includes("Other"), true);
t.renameCategory("income", t.DB.goals.incomeCats.indexOf("Salary"), "Pay"); chk("built-in 'Salary' can't be renamed", t.DB.goals.incomeCats.includes("Salary"), true);
t.renameCategory("expense", t.DB.goals.expenseCats.indexOf("Fitness"), "Previous balance"); chk("reserved name rejected", t.DB.goals.expenseCats.includes("Previous balance"), false);
t.deleteCategory("expense", t.DB.goals.expenseCats.indexOf("Fitness"));
chk("delete moves entries to Other", t.DB.txns.find(x=>x.amount===800).category, "Other");
chk("delete removes it from the list", t.catsFor("expense").includes("Fitness"), false);
chk("delete removes its budget", "Fitness" in t.DB.goals.monthlyBudgets, false);
t.deleteCategory("expense", t.DB.goals.expenseCats.indexOf("Other")); chk("can't delete 'Other'", t.catsFor("expense").includes("Other"), true);
t.DB.goals.expenseCats.push("Mom's gift");
const gi2 = t.DB.goals.expenseCats.indexOf("Mom's gift");
t.onBudgetChange(gi2, "700"); chk("budget works for names with apostrophes", t.DB.goals.monthlyBudgets["Mom's gift"], 700);
chk("Goals page renders budgets via index (no quote in handler)", t.viewGoals(t.computeStats()).includes("onBudgetChange("+gi2+","), true);
t.DB.txns.unshift(tx("expense",50,"Old category","2026-10-12",{account:"acc-bank"}));
const oldEntry = t.DB.txns[0]; t.UI.editingId = oldEntry.id; t.UI.formType = "expense";
chk("editing an entry whose category was removed keeps it selectable", t.viewSheet().includes(">Old category<"), true);
t.UI.editingId = null;

console.log("--- G. edge cases ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",1000,"Salary","2026-10-05") ] });
t.DB.goals.accounts[1].opening = 5000;
let s2 = t.computeStats();
chk("opening balances count in cash in hand", s2.cashInHand, 6000);
chk("left over matches cash with an opening balance", s2.leftover, 6000);
chk("first month shows the starting balance in History", t.viewHistory().includes("Starting balance"), true);
t.DB.goals.accounts[1].opening = -2000;
s2 = t.computeStats();
chk("negative opening balance still reconciles", s2.leftover, s2.cashInHand);
t.DB.goals.accounts[1].opening = 0;
t.setDB({ goals:{}, recurring:[{id:"r1",type:"expense",amount:5000,category:"Rent",day:12,lastLoggedMonth:null,account:"acc-cash"}], txns:[ tx("income",20000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
t.logRecurring("r1","2026-10");
chk("recurring bill is paid from its account", t.accountBalances()["acc-cash"], -5000);
t.DB.goals.accounts = t.DB.goals.accounts.slice(0,1); t.DB.goals.defaultAccount = t.DB.goals.accounts[0].id;
t.openTransfer(); chk("transfer needs 2 accounts (alerts)", lastAlert.includes("second account"), true);
t.UI.showAccounts=false;

console.log("--- H. every page + sheet renders ---");
t.setDB({ goals:{monthlyBudgets:{}}, recurring:[{id:"r1",type:"expense",amount:5000,category:"Rent",day:15,lastLoggedMonth:null}], txns:[ tx("income",14124,"Salary","2026-09-05"), tx("expense",13300,"Food","2026-09-20"), tx("income",20000,"Salary","2026-10-07"), tx("transfer",500,"Transfer","2026-10-08",{from:"acc-bank",to:"acc-cash"}) ] });
for (const tab of ["home","income","expenses","savings","history","goals","settings"]) { t.UI.tab=tab; root.innerHTML=""; t.render(); chk("render "+tab, root.innerHTML.length>500, true); }
t.UI.tab="home"; t.render(); chk("Home shows Accounts card with Transfer + Manage", root.innerHTML.includes("Accounts")&&root.innerHTML.includes("Transfer")&&root.innerHTML.includes("Manage"), true);
t.UI.tab="settings"; t.render(); chk("Settings leads to Categories and Shortcuts", [root.innerHTML.includes("setTab('categories')"), root.innerHTML.includes("setTab('shortcuts')")], [true, true]);
t.UI.showAccounts=true; t.UI.showTransfer=true; t.UI.showForm=true; t.UI.showWithdraw=true; t.UI.presetFormOpen=true; t.UI.recurringOpen=true; t.UI.recFormType="expense"; t.UI.catTab="income";
root.innerHTML=""; t.render(); chk("all sheets + forms render together", root.innerHTML.length>3000, true);
chk("withdraw sheet has account picker", t.viewWithdrawSheet().includes("wAccount"), true);
chk("transfer row has no edit crash", t.txnRow({id:"x",type:"transfer",amount:5,category:"Transfer",from:"acc-bank",to:"acc-cash",date:"2026-10-08",note:""}, true).includes("openEdit"), true);
}

{
console.log("=== Part 3: loans, overdraft guards, screenshot case, About ===");
const SEPT_OCT = () => [ tx("income",14124,"Salary","2026-09-05"), tx("expense",13300,"Food","2026-09-20"), tx("saving",2000,"Sports fund (Hyrox/IRONMAN)","2026-09-25",{source:"income"}), tx("income",20000,"Salary","2026-10-07") ];

console.log("--- I. screenshot case: Saved this month / withdrawals ---");
t.setDB({ goals:{}, recurring:[], txns:[ ...SEPT_OCT(), tx("expense",12700,"Food","2026-10-08",{account:"acc-bank"}), tx("withdrawal",1700,"Sports fund (Hyrox/IRONMAN)","2026-10-09",{account:"acc-bank"}) ] });
let s = t.computeStats();
chk("left over 7,824 matches cash in hand", [s.leftover, s.cashInHand], [7824, 7824]);
chk("spent = 12,700 + 1,176 clearance", s.monthExpense, 13876);
chk("'Saved this month' is no longer negative", s.monthSaving, 0);
let home = t.viewHome(s);
chk("withdrawal shown as a note instead", home.includes("taken out"), true);
chk("savings rate never negative", t.safeToSpendCard(s).includes("savings rate 0%") && !t.safeToSpendCard(s).includes("savings rate -"), true);

console.log("--- J. overdraft guards (Cash can't go below zero by accident) ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",20000,"Salary","2026-10-07",{account:"acc-bank"}) ] });
chk("Cash starts at 0", t.accountBalances()["acc-cash"], 0);
els.tFrom={value:"acc-cash"}; els.tTo={value:"acc-bank"}; els.tAmount={value:"500"}; els.tDate={value:"2026-10-12"}; els.tNote={value:""}; els.tError={style:{},textContent:""}; t.UI.editingTransferId=null;
const n0 = t.DB.txns.length;
t.submitTransfer();
chk("transfer from an account with 0 is blocked", t.DB.txns.length, n0);
chk("...with a clear message", els.tError.textContent.includes("no money to move"), true);
els.tFrom={value:"acc-bank"}; els.tTo={value:"acc-cash"}; els.tAmount={value:"30000"}; els.tError={style:{},textContent:""}; t.submitTransfer();
chk("transfer bigger than the balance is blocked", [t.DB.txns.length, els.tError.textContent.includes("only has")], [n0, true]);
els.tAmount={value:"1000"}; els.tError={style:{},textContent:""}; t.submitTransfer();
chk("a valid transfer still works", t.accountBalances()["acc-cash"], 1000);
t.UI.showForm=true; t.UI.formType="expense"; t.UI.formSource="income"; t.UI.formAccount="acc-cash"; t.UI.editingId=null;
els.fAmount={value:"1500"}; els.fCategory={value:"Food"}; els.fDate={value:"2026-10-12"}; els.fNote={value:"x"}; els.fError={style:{},textContent:""};
const n1 = t.DB.txns.length; CONFIRM = false; t.submitSheet(); CONFIRM = true;
chk("expense beyond the account balance asks first; 'Cancel' adds nothing", t.DB.txns.length, n1);
chk("warning text is helpful", t.overdrawMessage("acc-cash", 1500).includes("only has"), true);
t.UI.showForm=true; t.UI.formAccount="acc-cash"; CONFIRM = true; t.submitSheet();
chk("'OK' lets you add it anyway", t.DB.txns.length, n1 + 1);
chk("fine when there is enough money", t.overdrawMessage("acc-bank", 100), "");
t.setAccountCredit("acc-cash", true);
chk("credit-card style accounts may go negative without a warning", t.overdrawMessage("acc-cash", 5000), "");
t.setAccountCredit("acc-cash", false);
t.render(); t.UI.tab = "home"; t.render();
chk("Home explains a below-zero account", root.innerHTML.includes("is below zero"), true);

console.log("--- K. loans: interest-free (a friend) ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",20000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
const addLoan = (lender, amount, date, type, rate, acct) => { els.loanLender={value:lender}; els.loanAmount={value:String(amount)}; els.loanDate={value:date}; els.loanType={value:type}; els.loanRate={value:String(rate)}; els.loanAccount={value:acct}; els.loanNote={value:""}; els.loanError={style:{},textContent:""}; t.submitLoan(); return t.DB.goals.loans[0]; };
let ravi = addLoan("Ravi", 5000, "2026-10-10", "none", 0, "acc-cash");
s = t.computeStats();
chk("borrowed money lands in Cash", t.accountBalances()["acc-cash"], 5000);
chk("cash in hand goes up", s.cashInHand, 25000);
chk("it is NOT counted as income", s.monthIncome, 20000);
chk("or as spending", s.monthExpense, 0);
chk("left over = cash in hand", s.leftover, 25000);
chk("accounts add up", Object.values(t.accountBalances()).reduce((a,b)=>a+b,0), 25000);
chk("you owe 5,000", t.loanStats(ravi).outstanding, 5000);
chk("no interest accrues", t.loanStats(ravi).interestDue, 0);
chk("Home shows 'Money you owe'", t.viewHome(s).includes("Money you owe"), true);
chk("line-by-line shows the borrowed money", t.reconcileCard(s).includes("Borrowed"), true);
t.UI.loanPay = { id: ravi.id, mode: "principal" }; els.lpAmount={value:"2000"}; els.lpAccount={value:"acc-cash"}; els.lpDate={value:"2026-10-11"}; els.lpError={style:{},textContent:""}; t.submitLoanPay();
s = t.computeStats();
chk("partial repay: owe 3,000", t.loanStats(ravi).outstanding, 3000);
chk("cash drops by 2,000", s.cashInHand, 23000);
chk("repaying principal is not an expense", s.monthExpense, 0);
chk("left over still = cash", s.leftover, 23000);
chk("loan still open", ravi.status, "open");
t.UI.loanPay = { id: ravi.id, mode: "principal" }; els.lpAmount={value:"9999"}; t.submitLoanPay();
chk("can't repay more than you owe", els.lpError.textContent.includes("only owe"), true);
t.UI.loanPay = { id: ravi.id, mode: "close" }; els.lpInterest = undefined; t.submitLoanPay();
s = t.computeStats();
chk("close: nothing owed", t.loanStats(ravi).totalOwed, 0);
chk("close: status closed", ravi.status, "closed");
chk("close: cash back to 20,000", s.cashInHand, 20000);
chk("closed loan listed on Loans tab", t.viewLoans(s).includes("Closed loans"), true);
chk("home card disappears when nothing is owed", t.homeLoansCard(s), "");

console.log("--- L. loans: monthly interest ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",30000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
let muthu = addLoan("Muthu", 10000, "2026-08-12", "monthly", 2, "acc-bank");
let ls = t.loanStats(muthu);
chk("2 full months at 2% -> 400 interest due", ls.interestDue, 400);
chk("monthly cost 200", ls.monthly, 200);
chk("next interest date", ls.nextDate, "2026-11-12");
t.UI.loanPay = { id: muthu.id, mode: "interest" }; els.lpAmount={value:"400"}; els.lpAccount={value:"acc-bank"}; els.lpDate={value:"2026-10-12"}; t.submitLoanPay();
ls = t.loanStats(muthu); s = t.computeStats();
chk("interest-only payment: principal untouched", ls.outstanding, 10000);
chk("interest due cleared", ls.interestDue, 0);
chk("interest IS a real expense this month", s.monthExpense, 400);
chk("...under 'Loan interest'", s.byCat["Loan interest"], 400);
chk("loan still open", muthu.status, "open");
chk("cash: +10,000 borrowed -400 interest", s.cashInHand, 30000 + 10000 - 400);
chk("left over = cash", s.leftover, s.cashInHand);
t.UI.loanPay = { id: muthu.id, mode: "close" }; els.lpInterest={value:"0"}; t.submitLoanPay();
chk("close with interest already paid", [muthu.status, t.loanStats(muthu).totalOwed], ["closed", 0]);
chk("cash after closing = 30000 - 400", t.computeStats().cashInHand, 29600);

console.log("--- M. loans: partial repayment lowers interest; edge cases ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",30000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
let loanB = addLoan("Karthik", 10000, "2026-08-12", "monthly", 2, "acc-bank");
t.DB.txns.unshift({ id:"r-early", type:"repay", amount:5000, category:"Loan repayment", date:"2026-09-10", loanId: loanB.id, account:"acc-bank", note:"" });
chk("repaying before a month starts lowers that month's interest (200 + 100)", t.loanStats(loanB).accrued, 300);
chk("addMonthsIso clamps month ends", [t.addMonthsIso("2026-01-31",1), t.addMonthsIso("2026-12-15",2), t.addMonthsIso("2026-10-12",0)], ["2026-02-28","2027-02-15","2026-10-12"]);
chk("loan entries are not editable from lists", t.txnRow({id:"x",type:"expense",amount:5,category:"Loan interest",date:"2026-10-01",note:"",loanId:"l1",account:"acc-bank"}, true).includes("openEdit"), false);
chk("borrow rows read well", t.txnRow(t.DB.txns[t.DB.txns.length-1].type==="income" ? t.DB.txns.find(x=>x.type==="borrow") : t.DB.txns[0], true).includes("Borrowed from Karthik"), true);
els.loanLender={value:""}; els.loanError={style:{},textContent:""}; const nl = t.DB.goals.loans.length; t.submitLoan();
chk("loan needs a lender", [t.DB.goals.loans.length, els.loanError.textContent.length>0], [nl, true]);
els.loanLender={value:"Z"}; els.loanAmount={value:"1000"}; els.loanType={value:"monthly"}; els.loanRate={value:"0"}; els.loanError={style:{},textContent:""}; t.submitLoan();
chk("monthly interest needs a rate", [t.DB.goals.loans.length, els.loanError.textContent.includes("rate")], [nl, true]);
els.loanType={value:"none"}; els.loanAccount={value:""}; els.loanDate={value:"2026-10-01"}; els.loanError={style:{},textContent:""};
const cashBefore = t.computeStats().cashInHand; t.submitLoan();
chk("'already had this money' adds the loan without touching balances", [t.DB.goals.loans.length, t.computeStats().cashInHand], [nl + 1, cashBefore]);
// undo a payment reopens a closed loan; deleting a loan removes its entries
let loanC = t.DB.goals.loans[0];
t.UI.loanPay = { id: loanC.id, mode: "close" }; els.lpAccount={value:"acc-bank"}; els.lpDate={value:"2026-10-12"}; t.submitLoanPay();
chk("closed", loanC.status, "closed");
const repayTxn = t.DB.txns.find(x => x.loanId === loanC.id && x.type === "repay");
t.undoLoanTxn(repayTxn.id);
chk("undoing the repayment reopens the loan", loanC.status, "open");
const cashA = t.computeStats().cashInHand;
t.deleteLoan(loanB.id);
chk("deleting a loan removes its entries", t.DB.txns.some(x => x.loanId === loanB.id), false);
chk("...and the loan", !!t.loanById(loanB.id), false);
chk("accounts still add up", Object.values(t.accountBalances()).reduce((a,b)=>a+b,0), t.computeStats().cashInHand);

console.log("--- N. close suggestions (highest interest first) ---");
t.setDB({ goals:{}, recurring:[], txns:[] });
const mkLoan = (lender, principal, rate) => { const l = { id:"L-"+lender, lender, principal, date:"2026-08-12", rate, note:"", status:"open", closedDate:null }; t.DB.goals.loans.push(l); return l; };
mkLoan("Muthu", 10000, 2); mkLoan("Friend", 5000, 0);
let sg = t.loanSuggestions(18000);
chk("enough for both: costly loan first", sg.canClose.map(c => c.l.lender), ["Muthu", "Friend"]);
chk("cash left after both", sg.canClose[1].cashAfter, 18000 - 10400 - 5000);
sg = t.loanSuggestions(12000);
chk("enough for the costly one only", sg.canClose.map(c => c.l.lender), ["Muthu"]);
sg = t.loanSuggestions(6000);
chk("not enough: don't burn cash on the interest-free loan", sg.canClose.length, 0);
chk("...tell you how short you are for the costly one", [sg.short && sg.short.l.lender, sg.shortBy], ["Muthu", 4400]);
sg = t.loanSuggestions(0);
chk("no cash, no suggestion", [sg.canClose.length, sg.short], [0, null]);
t.DB.goals.loans[0].status = "closed"; t.DB.goals.loans[0].closedDate = "2026-10-01";
sg = t.loanSuggestions(5000);
chk("interest-free loan alone: suggest closing it", sg.canClose.map(c => c.l.lender), ["Friend"]);
chk("suggestion text names the lender", t.viewLoans({cashInHand:5000, thisMonth:"2026-10"}).includes("You can close Friend now"), true);
t.DB.goals.loans = []; mkLoan("Muthu", 10000, 2);
chk("safe-to-spend subtracts loan interest already due", t.safeToSpendCard({ leftover: 5000, thisMonth:"2026-10", monthIncome:0, monthSaving:0 }).includes("loan interest still due"), true);

console.log("--- O. About page, categories, pages ---");
const about = t.viewSettings();
chk("About: correct repo link", about.includes("github.com/naveen-yonko/Pennylogv2.1/issues/new"), true);
chk("About: real contact email, no placeholder", about.includes("mailto:naveen2992005@gmail.com") && !about.includes("example.com"), true);
chk("About: current version", about.includes("Version 5.1"), true);
t.setDB({ goals:{expenseCats:["Food","Other"]}, recurring:[], txns:[] });
chk("existing users get the built-in 'Loan interest' category", t.DB.goals.expenseCats.includes("Loan interest"), true);
t.deleteCategory("expense", t.DB.goals.expenseCats.indexOf("Loan interest"));
chk("...and it can't be deleted", t.DB.goals.expenseCats.includes("Loan interest"), true);
t.setDB({ goals:{monthlyBudgets:{}}, recurring:[], txns:[ ...SEPT_OCT(), tx("transfer",500,"Transfer","2026-10-08",{from:"acc-bank",to:"acc-cash"}) ] });
addLoan("Ravi", 2000, "2026-10-05", "monthly", 3, "acc-bank");
for (const tab of ["home","income","expenses","savings","loans","history","goals","settings"]) { t.UI.tab=tab; root.innerHTML=""; t.render(); chk("render "+tab, root.innerHTML.length>500, true); }
t.UI.tab="home"; t.render();
chk("nav has a Loans tab", root.innerHTML.includes("setTab('loans')"), true);
t.UI.histFilter = "loan"; chk("History 'Loans' filter shows loan entries", t.viewHistory().includes("Borrowed from Ravi"), true); t.UI.histFilter = "all";
t.UI.showLoanForm = true; t.UI.loanPay = { id: t.DB.goals.loans[0].id, mode: "interest" }; t.UI.showAccounts = true;
root.innerHTML=""; t.render(); chk("loan form + pay sheet + accounts sheet render together", root.innerHTML.length > 3000, true);
for (const mode of ["interest","principal","close"]) { t.UI.loanPay = { id: t.DB.goals.loans[0].id, mode }; chk("pay sheet ("+mode+") renders", t.viewLoanPaySheet().length > 300, true); }
chk("accounts sheet has the credit-card toggle", t.viewAccountsSheet().includes("Can go below zero"), true);
chk("CSV export doesn't crash", (() => { global.Blob = class {}; global.URL = { createObjectURL: () => "", revokeObjectURL() {} }; global.document.createElement = () => ({ click() {} }); global.document.body = { appendChild() {}, removeChild() {} }; try { t.exportCsv(); return true; } catch (e) { return e.message; } })(), true);
}

(async () => {
const tick = () => new Promise(r => setTimeout(r, 0));
{
console.log("=== Part 4: sync safety, backup / reset, rounding, wording ===");
// A pretend cloud: one document, transactions, a live listener and a switch for "no connection"
let cloud = null, unsubs = 0, snapCb = null, signedOut = 0, offline = false, writes = 0, beforeCommit = null;
const copy = (v) => JSON.parse(JSON.stringify(v));
const snapOf = (v, meta) => ({ exists: () => v !== null, data: () => copy(v), metadata: { hasPendingWrites: false, fromCache: false, ...meta } });
window.__fb = { auth: {}, dbFs: {}, doc: (d, c, u) => ({ c, u }),
  runTransaction: async (d, fn) => {
    await null; if (offline) throw { code: "unavailable" };
    let out = null; const r = await fn({ get: async () => snapOf(cloud), set: (ref, val) => { out = copy(val); } });
    if (beforeCommit) await beforeCommit();
    cloud = out; writes++; return r;
  },
  onSnapshot: (ref, o, cb) => { snapCb = cb; return () => { unsubs++; }; }, signOut: async () => { signedOut++; } };
const signIn = (u) => window.onAuthChange({ uid: u, email: u + "@b.c" });
const remoteTx = (...list) => ({ txns: list, goals: {}, recurring: [] });
const names = () => t.DB.txns.map(x => x.note).sort();

console.log("--- P. cloud sync can't break on empty fields ---");
store["pennylog-owner"] = "u1"; store["pennylog-db-v1"] = JSON.stringify({ goals:{}, recurring:[{id:"r1",type:"expense",amount:100,category:"Rent",day:1,lastLoggedMonth:null}], txns:[ tx("income",1000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
signIn("u1"); snapCb(snapOf(null)); await tick();
t.logRecurring("r1","2026-10"); await tick();
chk("an older recurring bill (no account saved) logs fine", t.DB.txns[0].category, "Rent");
chk("data sent to the cloud has no 'undefined'", JSON.stringify(cloud).includes("undefined"), false);
chk("...the empty field is simply left out", Object.prototype.hasOwnProperty.call(cloud.txns[0], "account"), false);
chk("saved: nothing left to send", [t.SYNC.dirty, t.AUTH.syncState], [false, "synced"]);

console.log("--- Q. one device, two accounts ---");
const unsubBefore = unsubs; cloud = null;
signIn("u2");
chk("the previous person's data is NOT copied into a new account", t.DB.txns.length, 0);
snapCb(snapOf(null)); await tick();
chk("a brand-new account is saved clean", cloud.txns.length, 0);
chk("device now belongs to the new account", store["pennylog-owner"], "u2");
chk("the previous sync listener is closed on every sign-in (no duplicates)", unsubs - unsubBefore, 1);
t.setDB(remoteTx(tx("income",999,"Salary","2026-10-01"))); t.UI.histQ = "secret";
delete store["pennylog-owner"]; delete store["pennylog-db-v1"]; delete store["pennylog-sync-v1"]; // what signing out in ANOTHER tab does
window.onAuthChange(null);
chk("signed out in another tab: this tab forgets the ledger too", [t.DB.txns.length, t.UI.histQ], [0, ""]);
cloud = null; signIn("u3"); snapCb(snapOf(null)); await tick();
chk("...so the next person's new account starts empty", cloud.txns.length, 0);

console.log("--- Q2. the cloud copy is never overwritten by an empty or partial one ---");
await t.endSession(); store["pennylog-owner"] = undefined;
cloud = remoteTx(tx("income",500,"Salary","2026-10-01",{note:"old"})); writes = 0;
signIn("u1");
chk("a new device waits for the cloud instead of showing an empty ledger", root.innerHTML.includes("Opening your ledger"), true);
snapCb(snapOf(null, { fromCache: true })); await tick();
chk("offline 'does not exist' answers are ignored", [writes, cloud.txns.length], [0, 1]);
t.DB.txns.unshift(tx("expense",20,"Food","2026-10-02",{note:"early"})); t.realSaveDB(); await tick();
chk("a change made before the first load is held back", [writes, t.SYNC.dirty], [0, true]);
snapCb(snapOf(cloud)); await tick();
chk("...then merged with the cloud copy", [names(), cloud.txns.length], [["early","old"], 2]);
snapCb(snapOf(remoteTx(), { hasPendingWrites: true }));
chk("our own save echoing back is ignored", t.DB.txns.length, 2);
cloud = remoteTx(tx("expense",50,"Food","2026-10-02",{note:"other device"})); snapCb(snapOf(cloud));
chk("changes from another device replace local data", names(), ["other device"]);

console.log("--- Q3. two devices, both offline for a while ---");
offline = true;
t.DB.txns.unshift(tx("expense",70,"Food","2026-10-03",{note:"phone"})); t.realSaveDB(); await tick();
chk("offline: kept on this device and marked unsent", [t.SYNC.dirty, JSON.parse(store["pennylog-db-v1"]).txns.length, JSON.parse(store["pennylog-sync-v1"]).dirty], [true, 2, true]);
cloud = copy(cloud); cloud.txns.unshift(tx("expense",80,"Food","2026-10-03",{note:"laptop"}));
signIn("u1"); // app closed and opened again
chk("unsent changes survive closing the app", [t.SYNC.dirty, names()], [true, ["other device","phone"]]);
offline = false; snapCb(snapOf(cloud)); await tick();
chk("back online: both devices' entries are kept", [names(), cloud.txns.map(x => x.note).sort()], [["laptop","other device","phone"], ["laptop","other device","phone"]]);
chk("nothing left to send", t.SYNC.dirty, false);

console.log("--- Q3b. deleted things stay deleted ---");
{
  cloud = remoteTx(tx("expense",11,"Food","2026-10-01",{note:"keep"}), tx("expense",22,"Food","2026-10-01",{note:"bin"}));
  const reopen = () => signIn("u1"); // app closed and opened again, everything was synced
  snapCb(snapOf(cloud)); await tick(); reopen();
  t.DB.txns = t.DB.txns.filter(x => x.note !== "bin"); t.realSaveDB(); await tick();
  cloud = copy(cloud); cloud.txns.unshift(tx("expense",33,"Food","2026-10-02",{note:"other phone"}));
  snapCb(snapOf(cloud)); await tick();
  chk("an entry deleted before the cloud answers does not come back", [names(), cloud.txns.map(x => x.note).sort()], [["keep","other phone"], ["keep","other phone"]]);
  reopen(); t.setDB({ goals:{}, recurring:[], txns:[] }); t.realSaveDB(); await tick(); snapCb(snapOf(cloud)); await tick();
  chk("'Erase all my data' while offline really erases", [t.DB.txns.length, cloud.txns.length], [0, 0]);
  cloud = remoteTx(tx("expense",11,"Food","2026-10-01",{note:"keep"})); snapCb(snapOf(cloud)); await tick(); reopen(); cloud = null; writes = 0; snapCb(snapOf(null)); await tick();
  chk("an account deleted on another device is not recreated by this one", [t.DB.txns.length, writes], [0, 0]);
  const oldLoc = global.location; let reloads = 0; global.location = { hash:"", reload(){ reloads++; } };
  store["pennylog-owner"] = "someone-else"; store["pennylog-db-v1"] = "THEIRS"; t.DB.txns.unshift(tx("expense",1,"Food","2026-10-01")); t.realSaveDB(); await tick();
  chk("a sleeping tab never writes into the next person's account", [store["pennylog-db-v1"], reloads > 0, writes], ["THEIRS", true, 0]);
  global.location = oldLoc; store["pennylog-owner"] = "u1"; delete store["pennylog-db-v1"]; delete store["pennylog-sync-v1"];
  cloud = remoteTx(tx("expense",70,"Food","2026-10-03",{note:"phone"})); signIn("u1"); snapCb(snapOf(cloud)); await tick();
  store["pennylog-pin"] = "x"; const keepUser = "u1"; window.onAuthChange(null); chk("a session that ends by itself takes its PIN with it", store["pennylog-pin"], undefined);
  signIn(keepUser); snapCb(snapOf(cloud)); await tick();
}
console.log("--- Q4. timing ---");
beforeCommit = async () => { beforeCommit = null; t.DB.txns.unshift(tx("expense",5,"Food","2026-10-04",{note:"while saving"})); t.realSaveDB(); };
t.DB.txns.unshift(tx("expense",6,"Food","2026-10-04",{note:"first"})); t.realSaveDB(); for (let k = 0; k < 4; k++) await tick();
chk("an entry added while another is saving is sent too", [cloud.txns.some(x => x.note === "while saving"), cloud.txns.some(x => x.note === "first"), t.SYNC.dirty], [true, true, false]);
root.innerHTML = "FORM"; t.UI.showForm = true;
cloud = copy(cloud); cloud.txns.unshift(tx("expense",9,"Food","2026-10-04",{note:"remote while typing"})); snapCb(snapOf(cloud));
chk("a change from another device never redraws a form being filled in", [root.innerHTML, names().includes("remote while typing")], ["FORM", true]);
t.UI.showForm = false;
t.DB.txns.unshift(tx("expense",3,"Food","2026-10-04",{note:"z"})); t.realSaveDB();
chk("saving doesn't redraw the page either", root.innerHTML, "FORM"); await tick();

console.log("--- Q5. merge rules ---");
const B = { txns:[{id:"a",amount:1,note:"x"},{id:"b",amount:2}], goals:{ monthlySalary:10, expenseCats:["Food","Other"], monthlyBudgets:{Food:5} } };
const mg = (mine, theirs) => { const m = copy(B), h = copy(B); mine(m); theirs(h); return t.mergeData(B, m, h); };
chk("delete here, untouched there: deleted", mg(m => m.txns.shift(), () => {}).txns.map(x => x.id), ["b"]);
chk("delete there, untouched here: deleted", mg(() => {}, h => h.txns.shift()).txns.map(x => x.id), ["b"]);
chk("edit here, delete there: the edit is kept", mg(m => { m.txns[0].amount = 9; }, h => h.txns.shift()).txns.map(x => [x.id, x.amount]), [["a",9],["b",2]]);
chk("different fields of one entry: both kept", mg(m => { m.txns[0].amount = 9; }, h => { h.txns[0].note = "y"; }).txns[0], { id:"a", amount:9, note:"y" });
chk("settings merge field by field", mg(m => { m.goals.monthlySalary = 20; }, h => { h.goals.monthlyBudgets.Rent = 7; }).goals, { monthlySalary:20, expenseCats:["Food","Other"], monthlyBudgets:{Food:5,Rent:7} });
chk("category lists: additions and removals both apply", mg(m => { m.goals.expenseCats.push("Gym"); }, h => { h.goals.expenseCats = ["Other","Pets"]; }).goals.expenseCats, ["Other","Gym","Pets"]);
chk("key order doesn't count as a change (Firestore sorts keys)", t.sameData({a:1,b:{c:2,d:undefined}}, {b:{c:2},a:1}), true);

console.log("--- Q6. hostile or damaged data is cleaned ---");
const evil = `x"><img src=x onerror=alert(1)>`, quote = `a');alert(1);//`;
const dirty = () => ({ txns:[ {id:evil,type:"expense",amount:"12.5",category:"Food",date:"2026-10-01",note:"ok"}, {id:"nan",type:"expense",amount:"<b>",date:"2026-10-01"}, {id:"t2",type:"weird",amount:1,date:"2026-10-01"}, null, {id:"t3",type:"withdrawal",amount:10,category:"PPF",date:""}, {id:"t3",type:"expense",amount:1,category:"Food",date:"2026-10-02"} ],
  recurring:[null,{id:quote,type:"expense",amount:evil,day:evil,category:"Rent"},{id:"q",type:"nope"}],
  goals:{ monthlySalary:evil, monthlyBudgets:{Food:evil}, custom:[null,{id:evil,name:"G",target:evil,date:evil}], presets:[{id:quote,type:"zzz"},{id:quote,type:"expense",label:"T",amount:evil}], loans:[null,{id:quote,lender:evil,principal:evil,rate:evil,date:evil,closedDate:evil}], accounts:[{id:quote,name:evil,opening:evil}], defaultAccount:quote, expenseCats:["Food",5,null,evil] } });
await t.endSession(); t.AUTH.user = { uid:"u1", email:"a@b.c" }; t.AUTH.hasLocal = true; t.SYNC.loaded = true;
t.setDB(dirty());
chk("numbers saved as text become numbers; unusable rows are dropped", t.DB.txns.map(x => x.amount), [12.5, 10, 1]);
chk("every id is safe and unique", [t.DB.txns, t.DB.recurring, t.DB.goals.custom, t.DB.goals.presets, t.DB.goals.loans, t.DB.goals.accounts].every(l => l.every(x => /^[\w-]{1,64}$/.test(x.id)) && new Set(l.map(x => x.id)).size === l.length), true);
chk("an entry with no date gets a valid one, so its money isn't lost", /^\d{4}-\d{2}-\d{2}$/.test(t.DB.txns[1].date), true);
let raw = false; for (const tab of ["home","income","expenses","savings","loans","history","goals","review","settings"]) { t.UI.tab = tab; t.render(); if (/<img src=x|alert\(1\);\/\/'/.test(root.innerHTML)) raw = tab; } t.UI.tab = "home";
t.UI.showAccounts = true; t.render(); if (/<img src=x/.test(root.innerHTML)) raw = "accounts"; t.UI.showAccounts = false;
chk("no page runs or breaks on it", raw, false);
chk("cleaning twice changes nothing more", t.sameData(t.normalizeDB(copy(t.DB)), t.DB), true);
chk("a number saved as text can't slip through a backup as text", (() => { t.restoreFromText(JSON.stringify({ txns:[{id:"s",type:"income",amount:"5",category:"Salary",date:"2026-10-01"}], goals:{} })); return t.DB.txns[0].amount; })(), 5);
chk("ids never repeat in a big import", new Set(Array.from({ length: 20000 }, t.uid)).size, 20000);

console.log("--- R. sign out leaves nothing behind ---");
const enter = async () => { offline = false; cloud = remoteTx(tx("income",5,"Salary","2026-10-01")); signIn("u1"); snapCb(snapOf(cloud)); await tick(); };
await enter(); signedOut = 0;
await t.doSignOut();
chk("data wiped from memory", t.DB.txns.length, 0);
chk("data wiped from the device", [store["pennylog-db-v1"], store["pennylog-owner"], store["pennylog-sync-v1"]], [undefined, undefined, undefined]);
chk("signed out of Firebase", signedOut, 1);
await enter(); offline = true; t.DB.txns.unshift(tx("income",6,"Salary","2026-10-01")); t.realSaveDB(); await tick();
CONFIRM = false; await t.doSignOut(); CONFIRM = true;
chk("unsynced changes: asks first, and Cancel keeps you signed in", [signedOut, t.DB.txns.length], [1, 2]);
window.onAuthChange(null);
chk("session ended by itself with unsent changes: they are kept for the same person", !!store["pennylog-db-v1"], true);
signIn("u9");
chk("...but never shown to anyone else", [t.DB.txns.length, store["pennylog-db-v1"]], [0, undefined]);

console.log("--- R2. delete my account ---");
let docGone = 0, userGone = 0; window.__fb.deleteDoc = async () => { docGone++; }; window.__fb.deleteUser = async () => { userGone++; };
await enter(); t.AUTH.user = { uid:"u1", email:"a@b.c", metadata: { lastSignInTime: "Mon, 12 Oct 2026 01:00:00 GMT" } }; PROMPT = "DELETE";
await t.deleteMyAccount();
chk("an old sign-in must be renewed first; nothing is deleted", [docGone, userGone, t.DB.txns.length], [0, 0, 1]);
t.AUTH.user.metadata.lastSignInTime = new Date(Date.now() - 60000).toUTCString();
await t.deleteMyAccount();
chk("a fresh sign-in deletes the data and the login", [docGone, userGone, t.DB.txns.length], [1, 1, 0]);

console.log("--- R3. login form ---");
els.authEmail = { value: "a@b.c" }; els.authPassword = { value: "short" }; els.authMsg = { style: {}, textContent: "" };
t.AUTH.mode = "signup"; t.submitAuth();
chk("new passwords need 8 characters", els.authMsg.textContent.includes("at least 8"), true);
chk("unknown email and wrong password look the same", t.friendlyAuthError("auth/user-not-found") === t.friendlyAuthError("auth/wrong-password"), true);
window.__fb.sendPasswordResetEmail = async () => { throw { code: "auth/user-not-found" }; }; await t.doForgotPassword();
chk("password reset doesn't reveal who has an account", els.authMsg.textContent.startsWith("If that email has an account"), true);
t.AUTH.mode = "login"; t.AUTH.error = "";

await enter();
console.log("--- S. clear all data ---");
const loaded = () => { t.setDB({ goals:{ custom:[{id:"g1",name:"Laptop",target:5000,date:""}] }, recurring:[{id:"r1",type:"expense",amount:1,category:"Rent",day:1,lastLoggedMonth:null}], txns:[ tx("income",5000,"Salary","2026-10-01",{account:"acc-bank"}), tx("expense",100,"Food","2026-10-02",{account:"acc-bank"}) ] }); t.DB.goals.loans.push({id:"L1",lender:"Ravi",principal:100,date:"2026-10-01",rate:0,status:"open",closedDate:null}); t.DB.goals.accounts.push({id:"x1",name:"Wallet",opening:50}); t.DB.goals.expenseCats.push("Gym"); };
loaded(); PROMPT = "nope"; t.clearAllData();
chk("wrong confirmation word: nothing deleted", t.DB.txns.length, 2);
PROMPT = "DELETE"; CONFIRM = false; t.clearAllData(); CONFIRM = true;
chk("Cancel on the first warning: nothing deleted", t.DB.txns.length, 2);
t.clearAllData();
chk("entries cleared", t.DB.txns.length, 0);
chk("loans, recurring, goals cleared", [t.DB.goals.loans.length, t.DB.recurring.length, t.DB.goals.custom.length], [0, 0, 0]);
chk("accounts and categories back to the defaults", [t.DB.goals.accounts.map(a => a.name), t.DB.goals.expenseCats.includes("Gym")], [["Cash","Bank / UPI"], false]);
chk("cash in hand is zero", t.computeStats().cashInHand, 0);
await tick(); chk("the empty state was sent to the cloud", cloud.txns.length, 0);
t.render(); chk("app renders after a reset", root.innerHTML.length > 500, true);
chk("Settings has backup and erase", (t.UI.tab = "settings", t.render(), root.innerHTML.includes("clearAllData()") && root.innerHTML.includes("exportBackup()")), true);

console.log("--- T. backup & restore ---");
loaded();
const backup = t.buildBackup();
chk("backup is valid JSON with the app name", JSON.parse(backup).app, "PennyLog");
chk("backup contains no 'undefined'", backup.includes("undefined"), false);
t.setDB({ goals:{}, recurring:[], txns:[] });
let r = t.restoreFromText(backup);
chk("restore succeeds", [r.ok, r.count], [true, 2]);
chk("entries, loans, goals, accounts all come back", [t.DB.txns.length, t.DB.goals.loans.length, t.DB.goals.custom.length, t.DB.goals.accounts.some(a => a.name === "Wallet")], [2, 1, 1, true]);
chk("cash in hand matches the original", t.computeStats().cashInHand, 5000 - 100 + 50);
const keep = t.DB.txns.length;
r = t.restoreFromText("not json"); chk("garbage file is rejected", [r.ok, t.DB.txns.length], [false, keep]);
r = t.restoreFromText(JSON.stringify({ data: { txns: [ { id:"a", type:"hack", amount:1, date:"2026-10-01" } ], goals:{} } })); chk("a damaged entry rejects the whole file", [r.ok, t.DB.txns.length], [false, keep]);
r = t.restoreFromText(JSON.stringify({ hello: 1 })); chk("wrong kind of JSON is rejected", r.ok, false);
r = t.restoreFromText(JSON.stringify({ txns: [], goals: {} })); chk("a bare {txns, goals} file also works", r.ok, true);

console.log("--- U. rounding and wording ---");
chk("no '-₹0' from floating-point dust", [t.fmtINR(-0.3), t.fmtINR(0.4), t.fmtINR(-1176), t.fmtINR(1234567)], ["₹0", "₹0", "\u2212₹1,176", "₹12,34,567"]);
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",0.1,"Salary","2026-10-01"), tx("income",0.2,"Salary","2026-10-02") ] });
chk("0.1 + 0.2 is exactly 0.3 in cash in hand", t.computeStats().cashInHand, 0.3);
const fy = t.fyRange(new Date(2026, 9, 12));
chk("financial year boundaries (Apr 1 – Mar 31) are exact", [t.inRange("2026-04-01", fy), t.inRange("2026-03-31", fy), t.inRange("2027-03-31", fy), t.inRange("2027-04-01", fy)], [true, false, true, false]);
t.setDB({ goals:{}, recurring:[{id:"r9",type:"expense",amount:5000,category:"Rent",day:15,lastLoggedMonth:null}], txns:[] });
const base = { thisMonth:"2026-10", monthIncome:1000, monthSaving:500, monthSavingFromCash:100 };
chk("safe-to-spend: below zero says so", t.safeToSpendCard({ ...base, leftover:-300 }).includes("below zero"), true);
chk("safe-to-spend: money left but bills bigger says 'short'", (h => h.includes("short") && h.includes("bills still due"))(t.safeToSpendCard({ ...base, leftover:100 })), true);
chk("savings rate counts only what you saved out of income (100/1000)", t.safeToSpendCard({ ...base, leftover:100 }).includes("savings rate 10%"), true);
}

{
console.log("=== Part 5: lending (money owed to you), About account card ===");
const sumAcc = () => Object.values(t.accountBalances()).reduce((a, b) => a + b, 0);
const lendLoan = (who, amount, date, type, rate, acct) => { t.UI.loanFormDir = "lend"; els.loanLender={value:who}; els.loanAmount={value:String(amount)}; els.loanDate={value:date}; els.loanType={value:type}; els.loanRate={value:String(rate)}; els.loanAccount={value:acct}; els.loanNote={value:""}; els.loanError={style:{},textContent:""}; t.submitLoan(); t.UI.loanFormDir = "borrow"; return t.DB.goals.loans[0]; };
const payLoan = (loan, mode, amount, date, acct, interest) => { t.UI.loanPay = { id: loan.id, mode }; els.lpAmount={value:String(amount)}; els.lpAccount={value:acct||"acc-bank"}; els.lpDate={value:date||"2026-10-12"}; els.lpError={style:{},textContent:""}; els.lpInterest = interest === undefined ? undefined : {value:String(interest)}; t.submitLoanPay(); };

console.log("--- V. lend money, interest-free ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",20000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
let arun = lendLoan("Arun", 3000, "2026-10-10", "none", 0, "acc-bank");
let s = t.computeStats();
chk("the loan is marked as lent", [arun.dir, arun.status], ["lend", "open"]);
chk("lending takes the money out of the account", t.accountBalances()["acc-bank"], 17000);
chk("cash in hand drops by 3,000", s.cashInHand, 17000);
chk("lending is NOT spending", s.monthExpense, 0);
chk("left over = cash in hand", s.leftover, 17000);
chk("accounts add up", sumAcc(), 17000);
chk("they owe you 3,000", t.loanStats(arun).outstanding, 3000);
chk("not on the 'I owe' list", t.openLoans().length, 0);
chk("on the 'owed to me' list", t.openLends().length, 1);
chk("line-by-line shows 'Lent out'", t.reconcileCard(s).includes("Lent out"), true);
chk("Home shows an 'Owed to you' card, not 'Money you owe'", [t.homeLoansCard(s).includes("Owed to you"), t.homeLoansCard(s).includes("Money you owe")], [true, false]);
chk("the row reads 'Lent to Arun'", t.txnRow(t.DB.txns[0], true).includes("Lent to Arun"), true);
chk("History month totals count it as money out", t.buildLedger()[0].lent, 3000);
payLoan(arun, "principal", 1000, "2026-10-11");
s = t.computeStats();
chk("collect 1,000: they owe 2,000", t.loanStats(arun).outstanding, 2000);
chk("cash +1,000", s.cashInHand, 18000);
chk("money coming back is NOT income", s.monthIncome, 20000);
chk("left over = cash", s.leftover, 18000);
chk("the row reads 'Collected from Arun'", t.txnRow(t.DB.txns[0], true).includes("Collected from Arun"), true);
payLoan(arun, "principal", 9999, "2026-10-11");
chk("can't collect more than they owe", els.lpError.textContent.includes("owe you"), true);
payLoan(arun, "close", 0, "2026-10-12");
s = t.computeStats();
chk("mark as paid: closed and nothing owed", [arun.status, t.loanStats(arun).totalOwed], ["closed", 0]);
chk("all the money is back", s.cashInHand, 20000);
chk("accounts add up", sumAcc(), 20000);
chk("History 'Loans' filter shows lent entries", (t.UI.histFilter = "loan", t.viewHistory().includes("Lent to Arun")), true); t.UI.histFilter = "all";

console.log("--- W. lend with monthly interest ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",30000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
let kiran = lendLoan("Kiran", 10000, "2026-08-12", "monthly", 2, "acc-bank");
let ks = t.loanStats(kiran);
chk("2 full months at 2% -> 400 interest due to you", [ks.interestDue, ks.monthly], [400, 200]);
chk("interest owed TO you doesn't reduce safe-to-spend", t.safeToSpendCard({ leftover:5000, thisMonth:"2026-10", monthIncome:0, monthSavingFromCash:0 }).includes("still due"), false);
payLoan(kiran, "interest", 400, "2026-10-12");
s = t.computeStats();
chk("interest you receive IS income", s.monthIncome, 30400);
chk("...under 'Interest'", t.DB.txns[0].type === "income" && t.DB.txns[0].category === "Interest", true);
chk("principal still owed, interest cleared", [t.loanStats(kiran).outstanding, t.loanStats(kiran).interestDue], [10000, 0]);
chk("cash: -10,000 lent +400 interest", s.cashInHand, 30000 - 10000 + 400);
chk("left over = cash", s.leftover, s.cashInHand);
chk("interest-income row can't be edited from lists", t.txnRow(t.DB.txns[0], true).includes("openEdit"), false);
payLoan(kiran, "close", 0, "2026-10-12", "acc-bank", 0);
chk("closing after interest was received", [kiran.status, t.computeStats().cashInHand], ["closed", 30400]);
t.undoLoanTxn(t.DB.txns.find(x => x.type === "collect").id);
chk("undoing the collection reopens it", kiran.status, "open");

console.log("--- X. both directions together ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",20000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
t.DB.goals.loans.push({ id:"b1", lender:"Ravi", principal:5000, date:"2026-10-01", rate:0, note:"", status:"open", closedDate:null });
t.DB.goals.loans.push({ id:"l1", dir:"lend", lender:"Arun", principal:3000, date:"2026-10-01", rate:0, note:"", status:"open", closedDate:null });
s = t.computeStats(); t.UI.loanView = "owe";
chk("'I owe' view lists only what you owe", [t.viewLoans(s).includes("Ravi"), t.viewLoans(s).includes("Arun")], [true, false]);
chk("net position says you owe 2,000 more", t.viewLoans(s).includes("You owe <strong>\u20B92,000</strong> more"), true);
chk("add button matches the view", t.viewLoans(s).includes("openLoanForm('borrow')"), true);
t.setLoanView("owed");
chk("'Owed to me' view lists only what's owed to you", [t.viewLoans(s).includes("Ravi"), t.viewLoans(s).includes("Arun")], [false, true]);
chk("...with an I lent money button", t.viewLoans(s).includes("openLoanForm('lend')") && t.viewLoans(s).includes("I lent money"), true);
chk("borrow suggestions ignore money lent out", t.loanSuggestions(10000).canClose.map(c => c.l.lender), ["Ravi"]);
t.UI.loanFormDir = "lend"; chk("lend form uses lend wording", t.viewLoanSheet().includes("Who did you lend to?"), true);
t.UI.loanFormDir = "borrow"; chk("borrow form keeps its wording", t.viewLoanSheet().includes("Who did you borrow from?"), true);
t.UI.loanPay = { id:"l1", mode:"close" }; chk("collect sheet wording", t.viewLoanPaySheet().includes("Mark as fully paid back"), true);
t.UI.loanPay = { id:"b1", mode:"close" }; chk("repay sheet wording is unchanged", t.viewLoanPaySheet().includes("Close this loan"), true);
t.UI.loanPay = null; t.setLoanView("owe");

console.log("--- Y. overdraft on lending, backup of lent entries ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",1000,"Salary","2026-10-01",{account:"acc-bank"}) ] });
const count0 = t.DB.goals.loans.length;
CONFIRM = false; lendLoan("Z", 5000, "2026-10-12", "none", 0, "acc-bank"); CONFIRM = true;
chk("lending more than the account holds asks first; Cancel adds nothing", [t.DB.goals.loans.length, t.DB.txns.length], [count0, 1]);
lendLoan("Z", 500, "2026-10-12", "none", 0, "acc-bank");
chk("lending within the balance is fine", t.DB.goals.loans.length, count0 + 1);
const bk = t.buildBackup(); t.setDB({ goals:{}, recurring:[], txns:[] });
chk("a backup with lent entries restores", [t.restoreFromText(bk).ok, t.DB.txns.some(x => x.type === "lend"), t.computeStats().cashInHand], [true, true, 500]);
lendLoan("Old", 800, "2026-09-01", "none", 0, "");
chk("'lent before tracking' leaves balances alone", [t.computeStats().cashInHand, t.DB.goals.loans[0].dir], [500, "lend"]);

console.log("--- Z. About page account card, login screen ---");
t.AUTH.user = { uid:"u1", email:"me@example.org" };
const ab = t.viewSettings();
chk("About has Sign out, Reset this device and Erase all my data", ["Sign out", "Reset this device", "Erase all my data"].every(x => ab.includes(x)), true);
chk("...and shows who is signed in", ab.includes("me@example.org"), true);
t.AUTH.user = null; chk("signed-out About page has no account card", t.viewSettings().includes("Reset this device"), false);
chk("login screen offers Continue with Google", t.viewAuth().includes("Continue with Google"), true);
chk("...above the email form", t.viewAuth().indexOf("Continue with Google") < t.viewAuth().indexOf('id="authEmail"'), true);
chk("friendly messages for Google errors", [t.friendlyAuthError("auth/popup-closed-by-user"), t.friendlyAuthError("auth/popup-blocked").includes("pop-ups"), t.friendlyAuthError("auth/unauthorized-domain").includes("Authorized domains")], ["Google sign-in was cancelled.", true, true]);
t.AUTH.user = { uid:"u1", email:"a@b.c" };
}

console.log("=== Part 6: Google sign-in and reset this device (async) ===");
let googleCalls = 0, googleFail = null;
window.__fb.signInWithGoogle = () => { googleCalls++; return googleFail ? Promise.reject({ code: googleFail }) : Promise.resolve({}); };
t.AUTH.user = null; t.AUTH.error = "";
t.doGoogleSignIn(); await tick();
chk("the Google button calls Firebase", googleCalls, 1);
googleFail = "auth/popup-closed-by-user"; t.doGoogleSignIn(); await tick();
chk("cancelling shows a friendly message", t.AUTH.error, "Google sign-in was cancelled.");
googleFail = "auth/unauthorized-domain"; t.doGoogleSignIn(); await tick();
chk("an unlisted domain explains how to fix it", t.AUTH.error.includes("Authorized domains"), true);
delete window.__fb.signInWithGoogle; t.doGoogleSignIn(); await tick();
chk("if Firebase isn't ready it says so", t.AUTH.error.includes("isn't ready"), true);

t.AUTH.user = { uid:"u1", email:"a@b.c" }; t.AUTH.syncState = "synced";
let cacheDel = [], unreg = 0, idbDel = [], reloaded = 0, wiped = 0;
global.caches = { keys: async () => ["c1", "c2"], delete: async (k) => { cacheDel.push(k); return true; } };
Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { getRegistrations: async () => [{ unregister: async () => { unreg++; } }] } });
global.indexedDB = { databases: async () => [{ name: "firebaseLocalStorageDb" }, { name: "firestore/x" }], deleteDatabase: (n) => { idbDel.push(n); const rq = {}; setTimeout(() => rq.onsuccess && rq.onsuccess(), 0); return rq; } };
global.location = { reload: () => { reloaded++; } };
window.__fb.wipeFirestoreCache = async () => { wiped++; };
let soCount = 0; window.__fb.signOut = () => { soCount++; };
store["pennylog-db-v1"] = "x"; store["pennylog-owner"] = "u1"; store["other"] = "y";
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",5,"Salary","2026-10-01") ] });
CONFIRM = false; await t.resetThisDevice(); CONFIRM = true;
chk("Cancel: nothing is touched", [reloaded, cacheDel.length, Object.keys(store).length > 0, t.DB.txns.length], [0, 0, true, 1]);
await t.resetThisDevice();
chk("signs out of Firebase", soCount, 1);
chk("deletes Firestore's offline copy", wiped, 1);
chk("clears everything saved on the device", [Object.keys(store).length, sessionCleared > 0], [0, true]);
chk("deletes the app's cached files", cacheDel, ["c1", "c2"]);
chk("removes the service worker", unreg, 1);
chk("deletes the browser databases", idbDel, ["firebaseLocalStorageDb", "firestore/x"]);
chk("the in-memory data is emptied too", t.DB.txns.length, 0);
chk("reloads the app so it starts fresh", reloaded, 1);
window.__fb.wipeFirestoreCache = async () => { throw new Error("boom"); };
global.caches = { keys: async () => { throw new Error("no"); } };
await t.resetThisDevice();
chk("one failing step never stops the reset", reloaded, 2);


console.log("\n=== Part 7: history search, charts, PIN lock ===");
t.AUTH.user = { uid:"u1", email:"a@b.c" };
t.setDB({ goals:{}, recurring:[], txns:[
  tx("income",20000,"Salary","2026-10-01"), tx("expense",150,"Food","2026-10-03",{note:"Tea and samosa",account:"acc-cash"}),
  tx("expense",1500,"Transport","2026-10-05",{note:"Train pass",account:"acc-bank"}), tx("expense",900,"Food","2026-09-20",{note:"Dinner"}),
  tx("saving",2000,"PPF","2026-10-06",{source:"income"}), tx("income",15000,"Salary","2026-09-01") ]});
Object.assign(t.UI, { histFilter:"all", histQ:"", histCat:"", histAcct:"", histFrom:"", histTo:"" });
chk("no filters: carry rows still shown", t.viewHistory().includes("Month end"), true);
t.UI.histQ = "tea"; let h = t.histResultsHtml();
chk("search finds a note", h.includes("Tea and samosa") && !h.includes("Train pass"), true);
chk("search shows an entry count", h.includes("<strong style=\"color:var(--ink)\">1</strong> entry"), true);
t.UI.histQ = "1,500"; chk("search by amount ignores commas", t.histResultsHtml().includes("Train pass"), true);
t.UI.histQ = "train bank"; chk("search words match across note and account", t.histResultsHtml().includes("Train pass"), true);
t.UI.histQ = "zzz"; chk("no match says so", t.histResultsHtml().includes("No entries match"), true);
t.UI.histQ = ""; t.UI.histCat = "Food"; h = t.histResultsHtml();
chk("category filter keeps only Food", h.includes("Tea and samosa") && h.includes("Dinner") && !h.includes("Train pass"), true);
t.UI.histCat = ""; t.UI.histFrom = "2026-10-01"; h = t.histResultsHtml();
chk("date range excludes September", !h.includes("Dinner") && h.includes("Train pass"), true);
t.UI.histTo = "2026-10-03"; h = t.histResultsHtml();
chk("date range 1-3 Oct leaves salary and tea", h.includes("Tea and samosa") && !h.includes("Train pass"), true);
chk("filtered view drops the month end and carry rows", !h.includes("Month end") && !h.includes("Starting balance"), true);
t.UI.histFrom = ""; t.UI.histTo = ""; t.UI.histAcct = "acc-bank"; h = t.histResultsHtml();
chk("account filter keeps only that account", h.includes("Train pass") && !h.includes("Tea and samosa"), true);
t.UI.histAcct = ""; t.UI.histCat = "Salary"; h = t.histResultsHtml();
chk("summary totals money in", h.includes(t.fmtINR(35000)), true);
els.histQ = { value: "dinner" }; els.histCat = { value: "" }; els.histAcct = { value: "" }; els.histFrom = { value: "" }; els.histTo = { value: "" };
els.histResults = { innerHTML: "" }; t.onHistFilter();
chk("typing updates only the results box", t.UI.histQ === "dinner" && els.histResults.innerHTML.includes("Dinner") && !els.histResults.innerHTML.includes("Train pass"), true);
let printed = 0; window.print = () => { printed++; }; els.printArea = { innerHTML: "" };
t.printStatement();
chk("print builds the statement and opens print", printed === 1 && els.printArea.innerHTML.includes("PennyLog statement") && els.printArea.innerHTML.includes("Dinner"), true);
chk("statement lists the filter used", els.printArea.innerHTML.includes("Search: dinner"), true);
els.histQ.value = "nothing-matches"; t.printStatement();
chk("nothing to print: warns, no print", printed === 1 && lastAlert.includes("Nothing to print"), true);
t.clearHistFilters();
chk("clear filters resets everything", [t.UI.histQ, t.UI.histCat, t.UI.histAcct, t.UI.histFrom, t.UI.histTo, t.UI.histFilter], ["", "", "", "", "", "all"]);

console.log("--- charts ---");
const cm = t.chartMonthsData(6);
chk("six months of chart data, oldest first", [cm.length, cm[5].key], [6, "2026-10"]);
chk("October income/spend/saved", [cm[5].income, cm[5].spent, cm[5].saved], [20000, 1650, 2000]);
chk("September spend", cm[4].spent, 900);
chk("Home shows the income vs spending chart", t.viewHome(t.computeStats()).includes("Income vs spending"), true);
t.setDB({ goals:{}, recurring:[], txns:[] });
chk("empty data: no chart card", t.incomeSpendCard(), "");
t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",600,"Food","2026-10-02"), tx("expense",300,"Transport","2026-10-03"), tx("expense",100,"Other","2026-10-04") ]});
t.UI.listScope = "month"; const sp = t.viewList("expense", "x");
chk("Spend page shows the category breakdown", sp.includes("Where your money went") && sp.includes("60%") && sp.includes("30%"), true);
chk("breakdown only on the Spend page", t.viewList("saving", "x").includes("Where your money went"), false);
chk("no expenses: no breakdown", t.categoryBreakdownCard([], "t"), "");
const many = ["A","B","C","D","E","F","G","H"].map((c, i) => ({ type:"expense", category:c, amount:100 + i }));
chk("more than 6 categories are grouped into Others", t.categoryBreakdownCard(many, "t").includes("Others"), true);

console.log("--- PIN lock ---");
t.AUTH.syncState = "synced";
const press = async (digits) => { for (const d of digits) await t.pinPress(d); };
chk("no PIN at first", [t.hasPin(), t.LOCK.mode], [false, null]);
chk("Security card offers 'Set a PIN'", t.viewSecurityCard().includes("Set a PIN"), true);
t.startSetPin(); chk("setup asks for a PIN", t.viewLockScreen().includes("Choose a 4-digit PIN"), true);
await press("1234"); chk("then asks to confirm", t.LOCK.mode, "set2");
await press("4321"); chk("mismatch restarts setup with a message", [t.LOCK.mode, t.hasPin(), t.LOCK.error.includes("didn't match")], ["set1", false, true]);
await press("1234"); await press("1234");
chk("matching PINs turn the lock on", [t.hasPin(), t.LOCK.mode], [true, null]);
chk("PIN is not stored in plain text", !store["pennylog-pin"].includes("1234"), true);
chk("checkPin accepts the right PIN only", [await t.checkPin("1234"), await t.checkPin("1235")], [true, false]);
t.lockNow(); chk("Lock now shows the lock screen only", [t.LOCK.mode, root.innerHTML.includes("lock-screen"), root.innerHTML.includes("navbar")], ["unlock", true, false]);
await press("0000"); chk("wrong PIN stays locked and counts tries", [t.LOCK.mode, t.LOCK.error], ["unlock", "Wrong PIN. 4 tries left."]);
await press("1234"); chk("right PIN unlocks the app", [t.LOCK.mode, root.innerHTML.includes("navbar")], [null, true]);
t.lockNow();
for (let i = 0; i < 5; i++) await press("9999");
chk("5 wrong tries lock you out for a while", t.LOCK.error.includes("Too many attempts"), true);
await press("1234"); chk("even the right PIN is refused during lockout", t.LOCK.mode, "unlock");
chk("lockout survives a reload (saved on device)", !!store["pennylog-pin-lockout"], true);
t.LOCK.until = 0; { const o = JSON.parse(store["pennylog-pin-lockout"] || "null"); if (o) store["pennylog-pin-lockout"] = JSON.stringify({ ...o, until: t.LOCK.until }); } await press("1234"); chk("after the wait the right PIN works again", t.LOCK.mode, null);
chk("lockout record cleared on success", store["pennylog-pin-lockout"], undefined);
t.changePin(); await press("1111"); chk("change PIN: wrong current PIN is rejected", t.LOCK.mode, "verifyChange");
await press("1234"); chk("change PIN: right current PIN moves to new PIN", t.LOCK.mode, "set1");
await press("5555"); await press("5555");
chk("PIN changed", [await t.checkPin("5555"), await t.checkPin("1234")], [true, false]);
t.removePin(); await press("5555"); chk("turning the lock off needs the PIN", [t.hasPin(), t.LOCK.mode], [false, null]);
t.startSetPin(); t.pinCancel(); chk("Cancel leaves things as they were", [t.hasPin(), t.LOCK.mode], [false, null]);
t.startSetPin(); await press("2468"); await press("2468");
t.setAutoLock("0"); document.visibilityState = "hidden"; t.onVisibilityChange(); document.visibilityState = "visible"; t.onVisibilityChange();
chk("auto-lock after leaving the app", t.LOCK.mode, "unlock");
await press("2468"); t.setAutoLock("5");
document.visibilityState = "hidden"; t.onVisibilityChange(); document.visibilityState = "visible"; t.onVisibilityChange();
chk("a short trip away does not lock when set to 5 minutes", t.LOCK.mode, null);
t.setAutoLock("off"); t.LOCK.hiddenAt = Date.now() - 3600000; t.onVisibilityChange();
chk("'only when opened fresh' never auto-locks", t.LOCK.mode, null);
let so = 0; window.__fb.signOut = () => { so++; }; await t.doSignOut();
chk("signing out removes the PIN from the device", [t.hasPin(), t.LOCK.mode], [false, null]);


console.log("\n=== Part 8: dark mode ===");
const attrs = {}; document.documentElement = { setAttribute: (k, v) => { attrs[k] = v; } };
delete global.matchMedia;
chk("default is Auto", t.themeMode(), "auto");
chk("Auto with no system info is light", t.effectiveTheme(), "light");
global.matchMedia = () => ({ matches: true });
chk("Auto follows a dark system", t.effectiveTheme(), "dark");
t.setTheme("light"); chk("Light overrides a dark system", [store["pennylog-theme"], attrs["data-theme"]], ["light", "light"]);
t.setTheme("dark"); chk("Dark is stored and applied", [store["pennylog-theme"], attrs["data-theme"], t.themeMode()], ["dark", "dark", "dark"]);
global.matchMedia = () => ({ matches: false });
t.setTheme("auto"); chk("back to Auto follows a light system", attrs["data-theme"], "light");
store["pennylog-theme"] = "nonsense"; chk("junk value falls back to Auto", t.themeMode(), "auto");
t.setTheme("dark"); chk("About has the Appearance card with the current choice highlighted", t.viewSettings().includes("Appearance") && /chip on[^>]*>Dark/.test(t.viewSettings()), true);
chk("signing out keeps the theme choice", (() => { t.AUTH.user = { uid:"u1", email:"a@b.c" }; window.__fb.signOut = () => {}; t.doSignOut(); return store["pennylog-theme"]; })(), "dark");
const css = fs.readFileSync(path.join(SITE, "css", "style.css"), "utf8");
const rootBlock = css.match(/:root \{([^}]*)\}/)[1], darkBlock = css.match(/:root\[data-theme="dark"\] \{([^}]*)\}/)[1];
const names = (b) => [...b.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]);
chk("dark theme redefines every colour variable", names(rootBlock).filter(n => !names(darkBlock).includes(n)), []);
chk("no light-only rgba(28,27,25) tint left in the app", APP.includes("rgba(28,27,25"), false);


console.log("\n=== Part 9: undo + budget alerts ===");
els.toast = { className: "toast", innerHTML: "" };
t.AUTH.user = null; t.hideToast();
t.setDB({ goals:{ monthlyBudgets:{ Food: 1000, Transport: 500 } }, recurring:[{ id:"r1", type:"expense", amount:99, category:"Food", title:"Netflix", day:5 }], txns:[
  tx("income",20000,"Salary","2026-10-01"), tx("expense",900,"Food","2026-10-04"), tx("expense",600,"Transport","2026-10-05"), tx("expense",100,"Other","2026-10-06") ]});
console.log("--- budget alerts ---");
let bs = t.budgetStatus(t.computeStats());
chk("Food (90%) and Transport (120%) are flagged, worst first", bs.map(b => [b.cat, Math.round(b.pct), b.over]), [["Transport",120,true],["Food",90,false]]);
let home = t.viewHome(t.computeStats());
chk("Home shows the budgets with 'over' and '% used'", home.includes("Budget this month") && home.includes(t.fmtINR(100) + " over") && home.includes("90% used"), true);
t.DB.goals.monthlyBudgets = { Food: 5000 };
chk("under 80%: no alert card", t.budgetAlertsCard(t.computeStats()), "");
t.DB.goals.monthlyBudgets = { Food: 0 };
chk("budget 0 means no budget", t.budgetStatus(t.computeStats()), []);
t.DB.goals.monthlyBudgets = { Food: 1500 };
chk("budgetPct for a budgeted category", Math.round(t.budgetPct("Food")), 60);
chk("budgetPct is null without a budget", t.budgetPct("Other"), null);
const addExpense = (amt) => { t.UI.showForm=true; t.UI.formType="expense"; t.UI.formSource="income"; t.UI.formAccount="acc-bank"; t.UI.editingId=null;
  els.fAmount={value:String(amt), focus(){}}; els.fCategory={value:"Food"}; els.fDate={value:"2026-10-12"}; els.fNote={value:""}; els.fError={style:{},textContent:""}; t.submitSheet(); };
t.hideToast(); addExpense(400);
chk("a save is confirmed with Undo, and says when 80% is crossed", [els.toast.innerHTML.includes("Added \u20B9400"), els.toast.innerHTML.includes("used 87% of its monthly budget"), els.toast.innerHTML.includes("Undo")], [true, true, true]);
t.hideToast(); addExpense(10);
chk("already past 80%: no repeat notice", els.toast.innerHTML.includes("budget"), false);
addExpense(300);
chk("crossing 100% says over budget", els.toast.innerHTML.includes("Food is over its monthly budget"), true);
t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",50,"Food","2026-10-02") ] });
t.hideToast(); addExpense(60);
chk("no budget set: no notice", els.toast.innerHTML.includes("budget"), false);

console.log("--- undo ---");
t.setDB({ goals:{ custom:[{ id:"g1", name:"Bike", target:5000 }] }, recurring:[{ id:"r1", type:"expense", amount:99, category:"Food", title:"Netflix", day:5 }], txns:[ tx("expense",150,"Food","2026-10-04",{ id:"e1" }), tx("expense",70,"Food","2026-10-05",{ id:"e2" }) ] });
t.hideToast();
t.UI.showForm=true; t.UI.editingId="e1"; CONFIRM = false; t.doDeleteTxn(); CONFIRM = true;
chk("deleting an entry no longer asks first, and removes it", t.DB.txns.map(x => x.id), ["e2"]);
chk("an Undo toast appears", [els.toast.className, els.toast.innerHTML.includes("Entry deleted"), els.toast.innerHTML.includes("Undo")], ["toast show", true, true]);
t.doUndo();
chk("Undo brings the entry back", t.DB.txns.map(x => x.id).sort(), ["e1", "e2"]);
chk("toast is gone after undo", [els.toast.className, t.UNDO], ["toast", null]);
t.doUndo(); chk("a second undo does nothing", t.DB.txns.length, 2);
t.UI.editingId="e2"; t.doDeleteTxn();
t.setDB({ goals: t.DB.goals, recurring: t.DB.recurring, txns: t.DB.txns }); // unrelated change below should retire the undo
t.DB.txns.push(tx("expense",5,"Food","2026-10-06")); t.DB.goals.custom = t.DB.goals.custom; t.saveDB && 0;
els.fAmount={value:"20"}; els.fCategory={value:"Food"}; els.fDate={value:"2026-10-07"}; els.fNote={value:""}; els.fError={style:{},textContent:""};
t.UI.showForm=true; t.UI.formType="expense"; t.UI.formAccount="acc-bank"; t.UI.editingId=null; t.submitSheet();
chk("saving anything else replaces the Undo, so it can only take back the newest change", JSON.parse(t.UNDO.snap).txns.some(x => x.date === "2026-10-06"), true);
t.setDB({ goals:{ custom:[{ id:"g1", name:"Bike", target:5000 }] }, recurring:[{ id:"r1", type:"expense", amount:99, category:"Food", title:"Netflix", day:5 }], txns:[] });
t.deleteGoal("g1");
chk("goal removed without a prompt, with Undo", [t.DB.goals.custom.length, els.toast.innerHTML.includes("Goal removed")], [0, true]);
t.doUndo(); chk("goal restored", t.DB.goals.custom.map(g => g.name), ["Bike"]);
t.doDeleteRecurring("r1"); chk("recurring item removed with Undo", [t.DB.recurring.length, els.toast.innerHTML.includes("Undo")], [0, true]);
t.doUndo(); chk("recurring item restored", t.DB.recurring.map(r => r.id), ["r1"]);
t.setDB({ goals:{}, recurring:[], txns:[ tx("transfer",300,"Transfer","2026-10-04",{ id:"tr1", from:"acc-bank", to:"acc-cash" }) ] });
t.UI.editingTransferId = "tr1"; t.deleteTransfer();
chk("transfer deleted with Undo", [t.DB.txns.length, els.toast.innerHTML.includes("Transfer deleted")], [0, true]);
t.doUndo(); chk("transfer restored", t.DB.txns.map(x => x.id), ["tr1"]);
t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",10,"Food","2026-10-04") ] });
const cc2 = t.DB.goals.accounts.length;
t.addAccount && 0;
t.deleteCategory("expense", t.DB.goals.expenseCats.indexOf("Entertainment"));
chk("category delete still asks, then offers Undo", els.toast.innerHTML.includes("Category deleted"), true);
t.doUndo(); chk("category restored", t.DB.goals.expenseCats.includes("Entertainment"), true);
t.hideToast(); t.showToast("Hello <b>"); chk("plain notices are escaped", els.toast.innerHTML.includes("&lt;b&gt;"), true);


console.log("\n=== Part 10: editable presets, recurring income + editing ===");
t.AUTH.user = null; t.hideToast();
t.setDB({ goals:{ presets:[{ id:"p1", label:"Tea", amount:15, type:"expense", category:"Food" }] }, recurring:[], txns:[] });
let pc = t.viewPresetsCard();
chk("each preset has an edit button", pc.includes("editPreset('p1')"), true);
t.editPreset("p1"); pc = t.viewPresetsCard();
chk("edit opens the form filled with the preset", [t.UI.presetFormOpen, pc.includes('value="Tea"'), pc.includes('value="15"'), pc.includes("Save changes")], [true, true, true, true]);
chk("category is preselected", /<option value="Food" selected>/.test(pc), true);
els.presetLabel = { value: "Chai" }; els.presetAmount = { value: "20" }; els.presetType = { value: "expense" }; els.presetCategory = { value: "Food" }; els.presetError = { style:{}, textContent:"" };
t.submitPreset();
chk("saving changes updates the same preset (no duplicate)", t.DB.goals.presets.map(p => [p.id, p.label, p.amount]), [["p1","Chai",20]]);
chk("form closes after saving", [t.UI.presetFormOpen, t.UI.editingPresetId], [false, null]);
els.presetLabel.value = ""; t.editPreset("p1"); t.submitPreset();
chk("empty name is still rejected while editing", [els.presetError.textContent, t.DB.goals.presets[0].label], ["Give the shortcut a name.", "Chai"]);
t.closePresetForm(); t.openPresetForm();
chk("'Add a preset' after an edit starts blank", [t.UI.editingPresetId, t.viewPresetsCard().includes('value="Chai"')], [null, false]);
els.presetLabel = { value: "Salary" }; els.presetAmount = { value: "30000" }; els.presetType = { value: "income" }; els.presetCategory = { value: "Salary" };
t.submitPreset(); chk("adding still works", t.DB.goals.presets.length, 2);
t.editPreset("p1"); t.deletePreset("p1"); chk("deleting the preset being edited closes the form", [t.UI.presetFormOpen, t.DB.goals.presets.length], [false, 1]);

console.log("--- recurring income ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",1000,"Salary","2026-10-01") ] });
t.openRecurringForm(); t.setRecFormType("income");
let rv = t.viewRecurring("2026-10");
chk("form has an Income tab and says 'Goes into'", rv.includes("setRecFormType('income')") && rv.includes("Goes into"), true);
els.recAmount = { value: "30000" }; els.recDay = { value: "1" }; els.recCategory = { value: "Salary" }; els.recNote = { value: "Stipend" }; els.recError = { style:{}, textContent:"" }; els.recAccount = { value: "acc-bank" };
t.submitRecurring();
const ri = t.DB.recurring[0];
chk("recurring income saved with its account", [ri.type, ri.amount, ri.category, ri.account, ri.note], ["income", 30000, "Salary", "acc-bank", "Stipend"]);
const st0 = t.computeStats();
chk("pending income is NOT counted as a bill in safe-to-spend", t.safeToSpendCard(st0).includes("of bills"), false);
t.doLogRecurring(ri.id);
const incTx = t.DB.txns.find(x => x.note === "Stipend");
chk("logging it adds an income entry into that account", [incTx.type, incTx.amount, incTx.account], ["income", 30000, "acc-bank"]);
chk("month income now includes it", t.computeStats().monthIncome >= 30000, true);
chk("it shows as Received", t.viewRecurring(t.computeStats().thisMonth).includes("Received"), true);

console.log("--- editing recurring items ---");
t.setDB({ goals:{}, recurring:[{ id:"r9", type:"saving", source:"external", amount:5000, category:"PPF", day:10, note:"SIP", lastLoggedMonth:"2026-09" }], txns:[] });
t.editRecurring("r9"); rv = t.viewRecurring("2026-10");
chk("edit opens the form with the saved values", [t.UI.recFormType, rv.includes('value="5000"'), rv.includes('value="10"'), rv.includes('value="SIP"'), rv.includes("Save changes")], ["saving", true, true, true, true]);
els.recAmount = { value: "6000" }; els.recDay = { value: "12" }; els.recCategory = { value: "PPF" }; els.recNote = { value: "SIP" }; delete els.recAccount;
t.UI.recSource = "external"; t.submitRecurring();
chk("saving edits keeps the same item and its logged month", t.DB.recurring.map(r => [r.id, r.amount, r.day, r.source, r.lastLoggedMonth]), [["r9", 6000, 12, "external", "2026-09"]]);
t.editRecurring("r9"); t.setRecFormType("expense"); els.recCategory = { value: "Rent" }; els.recAccount = { value: "acc-cash" }; t.submitRecurring();
chk("changing the type drops fields it does not use", [t.DB.recurring[0].type, t.DB.recurring[0].source, t.DB.recurring[0].account, t.DB.recurring.length], ["expense", undefined, "acc-cash", 1]);
t.openRecurringForm(); chk("'Add' after an edit starts blank", [t.UI.editingRecId, t.viewRecurring("2026-10").includes('value="6000"')], [null, false]);
t.closeRecurringForm();


console.log("\n=== Part 11: people view, year in review, CSV import ===");
t.AUTH.user = null; t.hideToast();
const LN = (id, lender, principal, dir, status) => ({ id, lender, principal, date:"2026-08-12", rate:0, note:"", status: status || "open", closedDate: status === "closed" ? "2026-09-01" : null, dir });
t.setDB({ goals:{ loans:[ LN("a","Ravi",5000,"lend"), LN("b","ravi ",2000,"borrow"), LN("c","Anu",3000,"borrow","closed"), LN("d","D'Souza",800,"lend") ] }, recurring:[], txns:[] });
const ppl = t.loanPeople();
chk("same person (any case/spacing) is grouped", ppl.map(p => p.name), ["Ravi", "D'Souza", "Anu"]);
const rv0 = ppl[0];
chk("Ravi: lent 5000, borrowed 2000, net +3000", [rv0.owedToYou, rv0.youOwe, rv0.net, rv0.openCount], [5000, 2000, 3000, 2]);
chk("settled person sorts last", [ppl[2].openCount, ppl[2].closedCount], [0, 1]);
t.setLoanView("people");
let pv = t.viewLoans(t.computeStats());
chk("People chip shows totals and per-person status", pv.includes("Across all people") && pv.includes("Owes you " + t.fmtINR(3000)) && pv.includes("All settled"), true);
chk("totals add up across people", pv.includes(t.fmtINR(5800)) && pv.includes(t.fmtINR(2000)), true);
t.togglePerson("ravi"); pv = t.viewLoans(t.computeStats());
chk("opening a person shows the breakdown and their loans", pv.includes("You lent (still out)") && pv.includes("You borrowed (still owed)"), true);
chk("only one person is open at a time", t.UI.personOpen, "ravi");
t.togglePerson("ravi"); chk("tap again closes it", t.UI.personOpen, null);
pv = t.viewLoans(t.computeStats());
chk("names with an apostrophe don't break the click handler", pv.includes("togglePerson('d%27souza')"), true);
t.togglePerson("d%27souza"); chk("...and still open the right person", t.UI.personOpen, "d'souza");
t.setLoanView("owe"); chk("I owe view still works", t.viewLoans(t.computeStats()).includes("Across all people"), false);
t.setDB({ goals:{}, recurring:[], txns:[] }); t.setLoanView("people");
chk("no loans: friendly empty state", t.viewLoans(t.computeStats()).includes("shows up here"), true);
t.setLoanView("owe");

console.log("--- year in review ---");
t.setDB({ goals:{}, recurring:[], txns:[
  tx("income",20000,"Salary","2026-01-05"), tx("expense",5000,"Rent","2026-01-06"), tx("saving",1000,"PPF","2026-01-07",{source:"income"}),
  tx("income",20000,"Salary","2026-02-05"), tx("expense",18000,"Shopping","2026-02-10"), tx("saving",500,"PPF","2026-02-11",{source:"external"}),
  tx("income",20000,"Salary","2026-03-05"), tx("expense",30000,"Other","2026-03-15",{note:"Laptop"}), tx("withdrawal",200,"PPF","2026-03-20"),
  tx("expense",999,"Other","2026-03-21",{auto:true}), tx("income",100,"Other","2025-12-01") ]});
const rd = t.reviewData("2026");
chk("totals for the year (auto rows ignored)", [rd.income, rd.spent, rd.saved, rd.savedCash, rd.withdrawn], [60000, 53000, 1500, 1000, 200]);
chk("savings rate = cash saved / income", rd.savingsRate, 2);
chk("best / toughest / priciest month", [rd.best.key, rd.worst.key, rd.priciest.key], ["2026-01", "2026-03", "2026-03"]);
chk("biggest expense first", [rd.topExpenses[0].amount, rd.topExpenses[0].note], [30000, "Laptop"]);
chk("active months and average spend", [rd.activeMonths, rd.avgSpend], [3, round2(53000 / 3)]);
t.UI.reviewYear = "2026"; let rvw = t.viewReview();
chk("review page shows the highlights", rvw.includes("2026 in review") && rvw.includes("Best month") && rvw.includes("January 2026") && rvw.includes("Toughest month") && rvw.includes("Biggest expenses") && rvw.includes("Laptop"), true);
chk("a year switcher appears when more than one year has data", rvw.includes("setReviewYear('2025')"), true);
t.setReviewYear("2025"); chk("other year loads", t.viewReview().includes("2025 in review"), true);
t.UI.reviewYear = "2024"; chk("unknown year falls back to the current year", t.viewReview().includes("2026") || t.viewReview().includes("Nothing logged"), true);
t.setDB({ goals:{}, recurring:[], txns:[] }); t.UI.reviewYear = "2026";
chk("empty year shows a friendly message", t.viewReview().includes("Nothing logged in 2026"), true);
t.AUTH.user = { uid:"u1", email:"a@b.c" }; t.AUTH.ready = true; t.AUTH.hasLocal = true; t.UI.tab = "review"; t.render(); chk("review tab renders without crashing", root.innerHTML.includes("Nothing logged in 2026"), true); t.UI.tab = "home"; t.AUTH.user = null;
chk("12-month chart uses narrower bars", t.groupedBars(Array.from({length:12}, (_, i) => ({ key:"2026-"+String(i+1).padStart(2,"0"), income:1, spent:1, saved:1 }))).includes('width="5"'), true);
chk("6-month chart keeps the original bar width", t.groupedBars(Array.from({length:6}, (_, i) => ({ key:"2026-"+String(i+1).padStart(2,"0"), income:1, spent:1, saved:1 }))).includes('width="7"'), true);
chk("History has the Year in review button", t.viewHistory().includes("openReview()"), true);

console.log("--- CSV parsing helpers ---");
chk("quotes, commas, doubled quotes, newline in a field, CRLF, BOM", t.parseCsv('\uFEFFa,b,c\r\n"x, y","say ""hi""","line1\nline2"\r\n'), [["a","b","c"],["x, y",'say "hi"',"line1\nline2"]]);
chk("semicolon files are detected", t.parseCsv("a;b;c\n1;2;3"), [["a","b","c"],["1","2","3"]]);
chk("blank lines are dropped", t.parseCsv("a,b\n\n1,2\n,\n").length, 2);
chk("dates: day/month/year", [t.parseCsvDate("05/10/2026","dmy"), t.parseCsvDate("5-10-26","dmy")], ["2026-10-05", "2026-10-05"]);
chk("dates: month/day/year", t.parseCsvDate("10/05/2026","mdy"), "2026-10-05");
chk("dates: ISO and 05-Oct-2026 and '5 October 2026'", [t.parseCsvDate("2026-10-05","dmy"), t.parseCsvDate("05-Oct-2026","dmy"), t.parseCsvDate("5 October 2026","dmy")], ["2026-10-05","2026-10-05","2026-10-05"]);
chk("dates: impossible or empty are rejected", [t.parseCsvDate("31/02/2026","dmy"), t.parseCsvDate("","dmy"), t.parseCsvDate("hello","dmy"), t.parseCsvDate("13/13/2026","dmy")], [null,null,null,null]);
chk("amounts", [t.parseCsvAmount("1,200.50"), t.parseCsvAmount("(500)"), t.parseCsvAmount("-500"), t.parseCsvAmount("\u20B9 2,000 Dr"), t.parseCsvAmount("1500 CR"), t.parseCsvAmount(""), t.parseCsvAmount("abc")], [1200.5, -500, -500, -2000, 1500, null, null]);
chk("header row found below a bank's preamble", t.guessHeaderRow([["Account Statement","","",""],["Customer","X","",""],["Date","Narration","Debit","Credit","Balance"],["01/10/26","a","1","","2"]]), 2);
const gm = t.guessCsvMap(["Txn Date","Value Date","Description","Debit","Credit","Balance"]);
chk("columns guessed from header names", [gm.map.date, gm.map.desc, gm.map.debit, gm.map.credit, gm.mode], [0, 2, 3, 4, "split"]);
const gm2 = t.guessCsvMap(["date","type","category","amount","source","account","note"]);
chk("PennyLog's own export is recognised", [gm2.mode, gm2.map.type, gm2.map.amount, gm2.map.note, gm2.map.desc], ["typed", 1, 3, undefined, 6]);

console.log("--- CSV import flow ---");
const stmt = ["Account Statement,,,,", "Customer,Name,,,", "Date,Narration,Debit,Credit,Balance", "01/10/26,SWIGGY ORDER,250.00,,10000", "02/10/26,SALARY OCT,,30000,40000", '03/10/26,"UPI-Uber ride, airport",120.00,,39880', "bad,Foo,10,,0", "05/10/26,Opening note,,,"].join("\n");
t.setDB({ goals:{}, recurring:[], txns:[] });
t.csvStart("stmt.csv", stmt);
chk("file opens the import sheet with detected settings", [!!t.CSV, t.CSV.headerRow, t.CSV.mode], [true, 2, "split"]);
let cands = t.csvCandidates();
chk("5 data rows read", cands.length, 5);
chk("expense row: date, amount, guessed category", [cands[0].type, cands[0].date, cands[0].amount, cands[0].category], ["expense", "2026-10-01", 250, "Food"]);
chk("income row: salary category", [cands[1].type, cands[1].amount, cands[1].category], ["income", 30000, "Salary"]);
chk("quoted description with a comma stays whole", [cands[2].note, cands[2].category], ["UPI-Uber ride, airport", "Transport"]);
chk("bad rows are skipped with a reason", [cands[3].skip, cands[4].skip, cands[3].include, cands[4].include], ["Couldn\u2019t read the date", "No amount", false, false]);
chk("sheet shows counts and the preview", t.viewCsvSheet().includes("3 to import") && t.viewCsvSheet().includes("2 skipped") && t.viewCsvSheet().includes("SWIGGY ORDER"), true);
t.csvOptSet("autoCat", false); chk("guessing off falls back to Other", t.csvCandidates()[0].category, "Other"); t.csvOptSet("autoCat", true);
t.csvOptSet("account", "acc-cash"); t.csvImportDo();
chk("import adds the 3 good rows to the chosen account", [t.DB.txns.length, t.DB.txns.every(x => x.account === "acc-cash"), t.CSV], [3, true, null]);
chk("Undo toast offered", els.toast.innerHTML.includes("Imported 3 entries") && els.toast.innerHTML.includes("Undo"), true);
t.doUndo(); chk("Undo removes the whole import", t.DB.txns.length, 0);
t.csvStart("stmt.csv", stmt); t.csvImportDo(); t.csvStart("stmt.csv", stmt);
cands = t.csvCandidates();
chk("importing the same file again flags every row as a duplicate", [cands.filter(x => x.duplicate).length, cands.filter(x => x.include).length], [3, 0]);
chk("sheet says so", t.viewCsvSheet().includes("3 possible duplicates"), true);
t.csvToggle(0); chk("a duplicate can be ticked to import anyway", t.csvCandidates()[0].include, true);
t.csvImportDo(); chk("...and then it is imported", t.DB.txns.length, 4);
t.csvToggle && 0;
console.log("--- duplicates: matching is one-to-one ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",50,"Food","2026-10-02") ] });
t.csvStart("x.csv", "Date,Narration,Amount\n02/10/2026,Chai,-50\n02/10/2026,Chai,-50\n02/10/2026,Chai,50");
cands = t.csvCandidates();
chk("two identical rows vs one existing entry: only the first is a duplicate", [cands[0].duplicate, cands[1].duplicate], [true, false]);
chk("same amount but income is not a duplicate of an expense", cands[2].duplicate, false);
chk("single amount column: minus = expense, plus = income", [cands[0].type, cands[2].type], ["expense", "income"]);
t.csvOptSet("invert", true); cands = t.csvCandidates();
chk("flip signs reverses them (credit-card statements)", [cands[0].type, cands[2].type], ["income", "expense"]);
t.csvCancel(); chk("cancel closes without importing", [t.CSV, t.DB.txns.length], [null, 1]);

console.log("--- own export + category column + header row ---");
t.setDB({ goals:{}, recurring:[], txns:[] });
t.csvStart("pennylog.csv", 'date,type,category,amount,source,account,note\n2026-10-01,expense,food,300,,Cash,"Lunch"\n2026-10-02,income,Salary,5000,,Bank,Pay\n2026-10-03,transfer,Transfer,200,,Cash -> Bank,Move\n2026-10-04,borrow,Loan,900,,Cash,Friend');
cands = t.csvCandidates();
chk("own export: type column drives income/expense", [cands[0].type, cands[1].type], ["expense", "income"]);
chk("category column is matched case-insensitively", cands[0].category, "Food");
chk("transfers and loans are skipped with a reason", [cands[2].skip.includes("transfer"), cands[3].skip.includes("borrow")], [true, true]);
t.csvImportDo(); chk("only the importable rows came in", t.DB.txns.map(x => x.note).sort(), ["Lunch", "Pay"]);
t.csvStart("p2.csv", "junk line\nDate,Narration,Amount\n01/10/2026,A,-10");
chk("header row can be moved by hand", (() => { t.csvHeaderRowSet(1); return [t.CSV.headerRow, t.csvCandidates().length]; })(), [0, 2]);
t.csvHeaderRowSet(2); chk("...and back", [t.CSV.headerRow, t.csvCandidates()[0].amount], [1, 10]);
t.csvMapSet("date", -1); chk("no date column: rows are skipped, not crashed", t.csvCandidates()[0].skip, "Couldn\u2019t read the date");
t.csvImportDo(); chk("nothing selected is refused with a message", t.CSV.error, "Nothing selected to import.");
t.csvCancel();
t.setDB({ goals:{}, recurring:[], txns: Array.from({ length: 1200 }, () => tx("expense",1,"Food","2026-10-02",{ note: "\u0B85".repeat(280) })) }); // 3 bytes per Tamil letter
t.csvStart("big.csv", "Date,Narration,Amount\n01/10/2026,A,-10"); t.csvImportDo();
chk("too-large data is blocked (cloud document limit)", t.CSV && t.CSV.error.includes("too large"), true);
t.csvCancel();
t.setDB({ goals:{}, recurring:[], txns:[] });
await t.onCsvFile({ size: 50, name: "f.csv", text: () => Promise.resolve("Date,Narration,Amount\n01/10/2026,A,-10") }); await new Promise(r => setTimeout(r, 10));
chk("a chosen file is read and opens the sheet", !!t.CSV && t.CSV.name === "f.csv", true);
t.csvCancel(); lastAlert = ""; await t.onCsvFile({ size: 4 * 1024 * 1024, name: "huge.csv", text: () => Promise.resolve("") });
chk("oversized files are refused", [lastAlert.includes("too big"), t.CSV], [true, null]);
t.csvStart("e.csv", "just one line"); chk("a file with no rows is refused", [lastAlert.includes("Couldn't find any rows"), t.CSV], [true, null]);


console.log("\n=== Part 12: needs vs wants ===");
t.AUTH.user = null; t.hideToast();
t.setDB({ goals:{ presets:[{ id:"pk", label:"Rent", amount:9000, type:"expense", category:"Rent", kind:"need" }, { id:"pn", label:"Movie", amount:300, type:"expense", category:"Entertainment" }] }, recurring:[], txns:[
  tx("income",20000,"Salary","2026-10-01"), tx("expense",9000,"Rent","2026-10-02",{kind:"need",id:"k1"}), tx("expense",2000,"Entertainment","2026-10-03",{kind:"want",id:"k2"}),
  tx("expense",1000,"Food","2026-10-04",{id:"k3"}), tx("expense",400,"Shopping","2026-10-05",{id:"k4"}), tx("expense",50,"Food","2026-10-06",{id:"k5"}),
  tx("expense",777,"Other","2026-10-07",{auto:true}), tx("saving",500,"PPF","2026-10-08",{source:"income"}) ]});
console.log("--- the tag in the sheet ---");
t.UI.formType = "income"; chk("income form has no need/want control", t.kindBlock("income"), "");
chk("expense form does", t.kindBlock("expense").includes("Need or want?"), true);
els.kindWrap = { innerHTML: "" }; els.fCategory = { value: "Rent", options: [], innerHTML: "" };
t.UI.formType = "expense"; t.UI.formKind = ""; t.UI.kindTouched = false; t.suggestKind();
chk("a starting suggestion for Rent is Need", [t.UI.formKind, els.kindWrap.innerHTML.includes("on-income")], ["need", true]);
els.fCategory.value = "Entertainment"; t.suggestKind(); chk("...and Entertainment is Want", t.UI.formKind, "want");
els.fCategory.value = "Food"; t.suggestKind(); chk("no guess for Food (ambiguous)", t.UI.formKind, "");
t.DB.txns.unshift(tx("expense",100,"Food","2026-10-09",{kind:"need"})); t.suggestKind();
chk("what you chose last time for a category wins", t.UI.formKind, "need");
t.setFormKind("want"); els.fCategory.value = "Rent"; t.suggestKind();
chk("once you pick yourself, changing category no longer overrides it", [t.UI.formKind, t.UI.kindTouched], ["want", true]);
t.setFormKind("want"); chk("tapping the same choice clears it", t.UI.formKind, "");
console.log("--- saving the tag ---");
const fillForm = (amt, cat) => { els.fAmount={value:String(amt)}; els.fCategory={value:cat}; els.fDate={value:"2026-10-10"}; els.fNote={value:"n"}; els.fError={style:{},textContent:""}; };
t.DB.txns = t.DB.txns.filter(x => x.date !== "2026-10-09");
t.openForm("expense"); t.UI.formKind = ""; t.setFormKind("need"); fillForm(120, "Food"); t.UI.formAccount = "acc-bank"; t.submitSheet();
chk("new expense is saved with its tag", t.DB.txns[0].kind, "need");
t.openForm("expense"); fillForm(30, "Food"); els.fCategory.value = "Food"; t.UI.formKind = ""; t.UI.kindTouched = true; t.submitSheet();
chk("untagged expense is saved without one", t.DB.txns[0].kind, undefined);
t.openEdit("k1"); chk("editing opens with the saved tag", t.UI.formKind, "need");
t.setFormKind("need"); fillForm(9000, "Rent"); t.submitSheet();
chk("clearing the tag while editing removes it", t.DB.txns.find(x => x.id === "k1").kind, "");
t.openEdit("k1"); t.setFormKind("want"); fillForm(9000, "Rent"); t.submitSheet();
chk("edit can switch need to want", t.DB.txns.find(x => x.id === "k1").kind, "want");
t.DB.txns.find(x => x.id === "k1").kind = "need";
chk("the row shows a Need pill", t.txnRow(t.DB.txns.find(x => x.id === "k1"), true).includes(">Need<"), true);
chk("an untagged row shows none", /Need<|Want</.test(t.txnRow(t.DB.txns.find(x => x.id === "k3"), true)), false);
console.log("--- totals and graphs ---");
t.setDB({ goals:{}, recurring:[], txns:[
  tx("income",20000,"Salary","2026-10-01"), tx("expense",9000,"Rent","2026-10-02",{kind:"need",id:"k1"}), tx("expense",2000,"Entertainment","2026-10-03",{kind:"want",id:"k2"}),
  tx("expense",1000,"Food","2026-10-04",{id:"k3"}), tx("expense",400,"Shopping","2026-10-05",{id:"k4"}), tx("expense",50,"Food","2026-10-06",{id:"k5"}),
  tx("expense",777,"Other","2026-10-07",{auto:true}), tx("expense",3000,"Rent","2026-09-02",{kind:"need"}), tx("expense",500,"Food","2026-09-05",{kind:"want"}) ]});
const oct = t.kindTotals(t.DB.txns.filter(x => x.date.startsWith("2026-10")));
chk("totals: auto rows and income are ignored; untagged counted separately", [oct.need, oct.want, oct.none, oct.total], [9000, 2000, 1450, 12450]);
const km = t.kindMonthly(6);
chk("six months, oldest first, with September's split", [km.length, km[5].key, km[4].need, km[4].want], [6, "2026-10", 3000, 500]);
let nw = t.needsWantsCard(t.DB.txns.filter(x => x.date.startsWith("2026-10") && x.type === "expense"), "Needs vs wants", 20000);
chk("card shows needs, wants and untagged with percentages", nw.includes(t.fmtINR(9000)) && nw.includes("72%") && nw.includes("16%") && nw.includes("Not tagged yet"), true);
chk("card compares with income (rule of thumb)", nw.includes("45% of your income") && nw.includes("10%") && nw.includes("50% needs and 30% wants"), true);
chk("no income: no comparison line", t.needsWantsCard(t.DB.txns.filter(x => x.type === "expense"), "x", 0).includes("rule of thumb"), false);
chk("nothing tagged: friendly hint instead of a bar", t.needsWantsCard([tx("expense",100,"Food","2026-10-01")], "x", 0).includes("Nothing is tagged yet"), true);
chk("no expenses: no card", t.needsWantsCard([], "x", 0), "");
chk("stacked chart has needs, wants and six month labels", (() => { const g = t.stackedKindBars(km); return g.includes("Needs, Oct") && g.includes("Wants, Oct") && (g.match(/<text/g) || []).length === 6; })(), true);
chk("trend card appears once something is tagged", t.needsWantsTrendCard().includes("last 6 months"), true);
t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",10,"Food","2026-10-01") ] });
chk("trend card hidden while nothing is tagged", t.needsWantsTrendCard(), "");
console.log("--- tagging existing expenses ---");
t.setDB({ goals:{}, recurring:[], txns: Array.from({length: 10}, (_, i) => tx("expense", 100 + i, "Food", "2026-10-0" + (i % 9 + 1), { id: "u" + i })).concat([tx("expense",5000,"Rent","2026-10-02",{id:"big"})]) });
let uc = t.untaggedCard(t.DB.txns);
chk("untagged card lists the biggest first and caps at 8", uc.includes("setKind('big','need')") && (uc.match(/setKind\('[a-z0-9]+','need'\)/g) || []).length === 8 && uc.includes("3 more"), true);
t.setKind("big", "need"); chk("tapping Need tags it", t.DB.txns.find(x => x.id === "big").kind, "need");
chk("it leaves the untagged list", t.untaggedCard(t.DB.txns).includes("setKind('big'"), false);
t.setKind("u1", "bogus"); chk("an invalid tag is ignored", t.DB.txns.find(x => x.id === "u1").kind, undefined);
t.setKind("nope", "want"); chk("an unknown id is ignored", true, true);
chk("all tagged: card disappears", t.untaggedCard(t.DB.txns.map(x => ({ ...x, kind: "need" }))), "");
console.log("--- on the Spend page and in the year review ---");
t.setDB({ goals:{}, recurring:[], txns:[ tx("income",20000,"Salary","2026-10-01"), tx("expense",9000,"Rent","2026-10-02",{kind:"need"}), tx("expense",400,"Food","2026-10-05") ] });
t.UI.listScope = "month"; let sv = t.viewList("expense", "x");
chk("Spend page has the needs/wants card and the tag helper", sv.includes("Needs vs wants") && sv.includes("Tag your spending"), true);
chk("Spend page keeps the category donut", sv.includes("Where your money went"), true);
chk("Savings page does not get them", t.viewList("saving", "x").includes("Needs vs wants"), false);
t.UI.reviewYear = "2026"; chk("year in review includes needs vs wants", t.viewReview().includes("Needs vs wants"), true);
console.log("--- presets and recurring carry the tag ---");
t.setDB({ goals:{ presets:[{ id:"pk", label:"Rent", amount:9000, type:"expense", category:"Rent", kind:"need" }, { id:"pn", label:"Movie", amount:300, type:"expense", category:"Entertainment" }] }, recurring:[], txns:[] });
t.UI.formType = "expense"; els.fAmount = { value: "" }; els.fNote = { value: "" }; els.fCategory = { value: "Food", options: [], insertAdjacentHTML(){} };
t.UI.kindTouched = false; t.UI.formKind = ""; t.applyPreset("pk");
chk("a preset with a tag fills it in", [t.UI.formKind, t.UI.kindTouched], ["need", true]);
t.UI.kindTouched = false; t.UI.formKind = ""; els.fCategory.value = "Entertainment"; t.applyPreset("pn");
chk("a preset without a tag falls back to the suggestion", t.UI.formKind, "want");
t.editPreset("pn"); els.presetLabel = { value: "Movie" }; els.presetAmount = { value: "300" }; els.presetType = { value: "expense" }; els.presetCategory = { value: "Entertainment" }; els.presetKind = { value: "want" }; els.presetError = { style:{}, textContent:"" };
t.submitPreset(); chk("preset form saves the tag", t.DB.goals.presets.find(p => p.id === "pn").kind, "want");
t.openRecurringForm(); t.setRecFormType("expense"); els.recAmount = { value: "500" }; els.recDay = { value: "5" }; els.recCategory = { value: "Utilities" }; els.recNote = { value: "WiFi" }; els.recKind = { value: "need" }; els.recError = { style:{}, textContent:"" }; els.recAccount = { value: "acc-bank" };
t.submitRecurring(); const rk = t.DB.recurring[0];
chk("recurring expense stores the tag", rk.kind, "need");
t.logRecurring(rk.id, "2026-10"); chk("logging it creates a tagged expense", t.DB.txns[0].kind, "need");
t.editRecurring(rk.id); chk("editing shows the saved tag", t.viewRecurring("2026-10").includes('value="need" selected'), true);
els.recKind = { value: "" }; t.submitRecurring(); chk("clearing it on a recurring item works", t.DB.recurring[0].kind, "");
t.openRecurringForm(); t.setRecFormType("income"); chk("income recurring has no need/want choice", t.viewRecurring("2026-10").includes('id="recKind"'), false); t.closeRecurringForm();
console.log("--- CSV round trip keeps the tag ---");
t.setDB({ goals:{}, recurring:[], txns:[] });
t.csvStart("p.csv", 'date,type,category,amount,source,account,note,kind\n2026-10-01,expense,Rent,9000,,Bank,"Rent",need\n2026-10-02,expense,Food,300,,Bank,"Lunch",\n2026-10-03,income,Salary,100,,Bank,"Pay",need');
chk("sheet mentions the tag column", t.viewCsvSheet().includes("Need / want tags"), true);
t.csvImportDo();
chk("expenses keep their tag; untagged and income get none", t.DB.txns.map(x => [x.note, x.kind]).sort((a, b) => a[0].localeCompare(b[0])), [["Lunch", undefined], ["Pay", undefined], ["Rent", "need"]]);

console.log("\n=== Part 13: split a bill, frequent entries, total budget, forecast ===");
{
const r2 = t.round2, sumOf = (l) => r2(l.reduce((a, x) => a + x.amount, 0));
const BANK = { id: "acc-bank", name: "Bank / UPI", opening: 10000 }, CASH = { id: "acc-cash", name: "Cash", opening: 0 };
const splitForm = (amount, mode, people, extra = {}) => {
  t.openForm("expense");
  els.fAmount = { value: String(amount) }; els.fCategory = { value: "Food", options: [], insertAdjacentHTML() {} }; els.fDate = { value: "2026-10-12" }; els.fNote = { value: "Dinner" }; els.fError = { style: {}, textContent: "" };
  Object.assign(els, Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, { value: v }])));
  t.SPLIT.on = true; t.SPLIT.mode = mode; t.SPLIT.rows = people.map(() => ({ name: "", amt: "" }));
  people.forEach(([n, a], i) => { els["splitName" + i] = { value: n }; els["splitAmt" + i] = { value: a === undefined ? "" : String(a) }; });
};
const fresh = (goals = {}, txns = [], recurring = []) => t.setDB({ goals: { accounts: [{ ...CASH }, { ...BANK }], presets: [], ...goals }, recurring, txns });

console.log("--- split: shares always add up ---");
let odd = [];
for (let bill = 1; bill <= 3000; bill += 7) for (let n = 1; n <= 9; n++) {
  const p = t.splitPlan(bill / 100, "equal", Array.from({ length: n }, (_, i) => ({ name: "p" + i, amt: "" })));
  if (p.error) { if (bill >= n + 1) odd.push([bill, n]); continue; }
  const paise = Math.round(p.own * 100) + p.shares.reduce((a, s) => a + Math.round(s.amount * 100), 0);
  const gap = Math.round((p.own - p.shares[0].amount) * 100);
  if (paise !== bill || gap < 0 || gap > n) odd.push([bill, n]);
}
chk("equal shares sum to the bill to the paisa, you take the odd paise", odd, []);
let pl = t.splitPlan(100, "equal", [{ name: "Ravi" }, { name: "Asha" }]);
chk("100 three ways", [pl.own, pl.shares.map(x => x.amount), pl.owed], [33.34, [33.33, 33.33], 66.66]);
pl = t.splitPlan(1000.55, "custom", [{ name: "Ravi", amt: "300.10" }, { name: "Asha", amt: "0.45" }]);
chk("custom: your share is the rest", [pl.own, pl.owed], [700, 300.55]);
chk("custom above the bill is refused", t.splitPlan(100, "custom", [{ name: "A", amt: "100.01" }]).error.includes("more than the bill"), true);
chk("custom zero, negative or blank is refused", ["0", "-5", ""].every(a => !!t.splitPlan(100, "custom", [{ name: "A", amt: a }]).error), true);
chk("blank and repeated names are refused", [!!t.splitPlan(100, "equal", [{ name: " " }]).error, t.splitPlan(100, "equal", [{ name: "Ravi" }, { name: " ravi " }]).error], [true, "ravi is listed twice."]);

console.log("--- split: saving ---");
fresh();
const dbBefore = JSON.stringify(t.DB), before = t.computeStats();
splitForm(1000, "equal", [["Ravi"], ["Asha O'Neil"]]); t.submitSheet();
let st = t.computeStats();
chk("cash drops by exactly the full bill", r2(before.cashInHand - st.cashInHand), 1000);
chk("the paying account drops by the full bill", st.accountBalances["acc-bank"], 9000);
chk("accounts still add up to cash, left over too", [r2(Object.values(st.accountBalances).reduce((a, b) => a + b, 0)), st.leftover], [st.cashInHand, st.cashInHand]);
chk("only your share is spending", [st.monthExpense, st.byCat.Food], [333.34, 333.34]);
chk("the rest is lent, and every part sums to the bill", [st.monthLent, sumOf(t.DB.txns)], [666.66, 1000]);
chk("two interest-free loans owed to you", t.openLends().map(o => [o.l.lender, o.s.outstanding, o.l.rate]), [["Asha O'Neil", 333.33, 0], ["Ravi", 333.33, 0]]);
t.setLoanView("people"); chk("they show in the People view", t.viewLoans(st).includes("Ravi") && t.viewLoans(st).includes("Asha O&#39;Neil"), true);
const ravi = t.DB.goals.loans.find(l => l.lender === "Ravi");
chk("one Undo is offered", !!t.UNDO, true);
t.doUndo(); chk("...and reverses all of it", [t.DB.txns, t.DB.recurring, t.DB.goals], [JSON.parse(dbBefore).txns, JSON.parse(dbBefore).recurring, JSON.parse(dbBefore).goals]);
splitForm(1000, "equal", [["Ravi"], ["Asha"]]); t.submitSheet();
const rl = t.DB.goals.loans.find(l => l.lender === "Ravi");
t.openLoanPay(rl.id, "close"); els.lpAccount = { value: "acc-bank" }; els.lpDate = { value: "2026-10-12" }; els.lpError = { style: {}, textContent: "" }; els.lpInterest = null; t.submitLoanPay();
chk("collecting a share closes it, adds the cash, and is not income", [t.loanById(rl.id).status, t.computeStats().cashInHand, t.computeStats().monthIncome], ["closed", 9333.33, 0]);
delete els.lpInterest;
t.openEdit(t.DB.txns.find(x => x.type === "expense").id);
chk("editing your share explains the split and offers no new one", t.viewSheet().includes("your share of a split bill") && !t.viewSheet().includes('id="splitOn"'), true);
fresh(); splitForm(500, "custom", [["Ravi", 500]]); t.submitSheet();
chk("paid it all for someone else: no expense, all lent", [t.DB.txns.map(x => x.type), t.computeStats().monthExpense, t.computeStats().cashInHand], [["lend"], 0, 9500]);
fresh(); splitForm(500, "custom", [["Ravi", 600]]); t.submitSheet();
chk("a bad split saves nothing and says why", [t.DB.txns.length, t.DB.goals.loans.length, els.fError.style.display], [0, 0, "block"]);
fresh({ accounts: [{ ...CASH }, { ...BANK, opening: 500 }] }); let asked = ""; const oldConfirm = global.confirm; global.confirm = (m) => { asked = m; return false; };
splitForm(600, "equal", [["Ravi"], ["Asha"]]); t.submitSheet(); global.confirm = oldConfirm;
chk("overdraft warning uses the full bill (share alone would fit)", [asked.includes("\u2212\u20B9100"), t.DB.txns.length], [true, 0]);
fresh({ monthlyBudgets: { Food: 400 } }); splitForm(900, "equal", [["Ravi"], ["Asha"]]); t.submitSheet();
chk("budgets see only your share (300 of 400)", Math.round(t.budgetPct("Food")), 75);

console.log("--- split: form ---");
fresh({ loans: [{ id: "x1", dir: "lend", lender: 'Zed "Z" <b>', principal: 1, date: "2026-10-01", rate: 0, status: "open" }] });
t.openForm("expense");
chk("off by default, just a checkbox", t.viewSheet().includes('id="splitOn"') && !t.viewSheet().includes("splitName0"), true);
splitForm(300, "equal", [["O'Brien <i>"], ["Asha"]]); t.addSplitPerson();
chk("adding a person keeps what was typed", t.SPLIT.rows.map(x => x.name), ["O'Brien <i>", "Asha", ""]);
let sb = t.splitBlock("expense");
chk("names are escaped, known people suggested", sb.includes("O&#39;Brien &lt;i&gt;") && !sb.includes("<i>") && sb.includes("Zed &quot;Z&quot; &lt;b&gt;"), true);
els.splitName2 = { value: "Third" }; t.removeSplitPerson(1);
chk("removing takes out the right row", t.SPLIT.rows.map(x => x.name), ["O'Brien <i>", "Third"]);
chk("preview shows everyone's share", t.splitPreviewText(100), "You \u20B933.34, O'Brien <i> \u20B933.33, Third \u20B933.33.");
chk("only for expenses", [t.splitBlock("income"), t.splitBlock("saving")], ["", ""]);
t.openForm("expense"); chk("opening the sheet again starts clean", [t.SPLIT.on, t.SPLIT.rows.length], [false, 1]);
["splitName0", "splitName1", "splitName2", "splitAmt0", "splitAmt1"].forEach(k => delete els[k]);

console.log("--- frequent entries ---");
const rep = (n, amts, cat, note, extra = {}) => Array.from({ length: n }, (_, i) => tx("expense", amts[i % amts.length], cat, "2026-10-0" + (i + 1), { note, ...extra }));
fresh({ presets: [{ id: "p1", label: "Tea", amount: 30, type: "expense", category: "Food" }] }, [
  ...rep(5, [30], "Food", "tea"), ...rep(4, [40, 40, 400, 45], "Food", "Masala Dosa"), tx("expense", 40, "Food", "2026-10-09", { note: " masala  dosa " }),
  ...rep(2, [60], "Food", "Juice"), ...rep(3, [80], "Transport", "O'Auto <b>", { kind: "want" }),
  ...["2026-06-01", "2026-06-02", "2026-06-03"].map(d => tx("expense", 99, "Food", d, { note: "Old" })), ...rep(3, [500], "Utilities", "WiFi"),
  ...rep(3, [20], "Loan interest", "Interest", { loanId: "l" }),
], [{ id: "r", type: "expense", amount: 500, category: "Utilities", day: 1, note: "WiFi" }]);
let fr = t.frequentEntries("expense");
chk("3+ in 90 days, no presets, recurring, loans or old ones; typical amount", fr.map(f => [f.category, f.label.trim(), f.amount, f.count]), [["Food", "masala  dosa", 40, 5], ["Transport", "O'Auto <b>", 80, 3]]);
t.UI.formType = "expense"; t.UI.editingId = null; const fb = t.presetBlock("expense");
chk("chips use an index and escape text", fb.includes('data-click="applyFrequent(1)"') && fb.includes("O&#39;Auto &lt;b&gt;") && !fb.includes("<b>"), true);
els.fAmount = { value: "" }; els.fNote = { value: "" }; els.fCategory = { value: "Food", options: [], insertAdjacentHTML() {} };
t.applyFrequent(1); chk("tapping one fills the form", [els.fAmount.value, els.fNote.value, els.fCategory.value, t.UI.formKind], [80, "O'Auto <b>", "Transport", "want"]);
t.applyFrequent(99); chk("other types get their own list", t.frequentEntries("income"), []);

console.log("--- total budget ---");
fresh({}, [tx("expense", 700, "Food", "2026-10-02")]);
chk("off by default", [t.DB.goals.overallBudget, t.overallPct(), t.budgetStatus(t.computeStats())], [0, null, []]);
t.onOverallBudgetChange("-5"); chk("a negative limit means none", t.DB.goals.overallBudget, 0);
t.onOverallBudgetChange("1000"); chk("saved in goals", [t.DB.goals.overallBudget, Math.round(t.overallPct())], [1000, 70]);
chk("Goals page shows its bar", t.viewGoals(t.computeStats()).includes("\u20B9700 of \u20B91,000 spent, \u20B9300 left"), true);
els.toast = { className: "", innerHTML: "" };
const add = (amt) => { t.openForm("expense"); els.fAmount = { value: String(amt) }; els.fCategory = { value: "Transport" }; els.fDate = { value: "2026-10-12" }; els.fNote = { value: "" }; els.fError = { style: {} }; t.submitSheet(); };
add(120); chk("toast at 80%", els.toast.innerHTML.includes("used 82% of your total monthly budget"), true);
chk("Home alert at 80%", t.viewHome(t.computeStats()).includes("Total budget"), true);
add(200); chk("toast when over", els.toast.innerHTML.includes("over your total monthly budget"), true);
chk("alert says how much over", t.budgetAlertsCard(t.computeStats()).includes("\u20B920 over"), true);
t.hideToast(); els.toast.innerHTML = ""; add(10); chk("no repeat once over", els.toast.innerHTML.includes("budget"), false);
fresh({ overallBudget: 1000, accounts: [{ ...CASH }, { ...BANK, opening: 0 }] }, [tx("expense", 5000, "Food", "2026-09-10"), tx("expense", 100, "Food", "2026-10-02")]);
chk("Previous balance is not counted (5,000 carried over)", [t.computeStats().monthClearance, Math.round(t.overallPct()), t.budgetStatus(t.computeStats())[0].spent], [5000, 10, 100]);
delete els.toast;

console.log("--- month-end forecast (today is 12 Oct, 19 days left) ---");
const daily = () => Array.from({ length: 12 }, (_, i) => tx("expense", 100, "Food", "2026-10-" + String(i + 1).padStart(2, "0")));
const fc = () => t.monthForecast(t.computeStats());
fresh({}, daily()); chk("spent + pace", [fc().spent, fc().pace, fc().bills, fc().total], [1200, 1900, 0, 3100]);
const rent = { id: "rr", type: "expense", amount: 9000, category: "Rent", day: 3, note: "House rent", lastLoggedMonth: null };
fresh({}, daily(), [{ ...rent }]); chk("a bill still due is added once", fc().total, 12100);
t.logRecurring("rr", "2026-10"); chk("logging it does not change the forecast", [fc().spent, fc().bills, fc().total], [10200, 0, 12100]);
fresh({}, [...daily(), tx("expense", 9000, "Rent", "2026-10-03")], [{ ...rent }]); chk("typed in by hand instead of Log now: still counted once", fc().total, 12100);
fresh({}, [...daily(), tx("expense", 9000, "Rent", "2026-10-03")]); chk("a one-off big entry is not multiplied", fc().total, 12100);
fresh({}, daily(), [{ ...rent, type: "saving" }, { ...rent, id: "r2", type: "income" }]); chk("recurring savings and income are not spending", fc().total, 3100);
fresh({}, [...daily(), tx("expense", 500, "Shopping", "2026-10-25")]); chk("future-dated entries count once, outside the pace", fc().total, 3600);
fresh({ accounts: [{ ...CASH }, { ...BANK, opening: 0 }] }, [tx("expense", 4000, "Food", "2026-09-01"), ...daily()]); chk("Previous balance is left out", fc().total, 3100);
fresh({ overallBudget: 3000 }, daily()); chk("compared with the total budget", t.viewHome(t.computeStats()).includes("\u20B9100 over your \u20B93,000 budget"), true);
fresh({}, daily().slice(0, 2)); chk("hidden with too few entries", t.forecastCard(t.computeStats()), "");
fresh({}, daily().slice(8)); chk("hidden until 5 days are tracked", fc(), null);
const FakeDate = global.Date; global.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super("2026-10-04T11:00:00"); } };
fresh({}, [tx("expense", 10, "Food", "2026-09-01"), ...daily().slice(0, 4)]); const early = fc(); global.Date = FakeDate;
chk("hidden before day 5", early, null);
t.UI.showForm = false; t.UI.editingId = null;
}
console.log("\n=== Part 14: money correctness fixes, recurring auto-log and skip ===");
{
const err = () => ({ style: {}, textContent: "" });
const clear = () => { Object.keys(els).forEach(k => { if (k !== "toast") delete els[k]; }); t.UI.showForm = false; t.UI.editingId = null; t.UI.editingRecId = null; t.UI.recurringOpen = false; CONFIRM = true; };
const sheet = (amount, category, date) => { els.fAmount = { value: String(amount) }; els.fCategory = { value: category, options: [], insertAdjacentHTML() {} }; els.fDate = { value: date }; els.fNote = { value: "" }; els.fError = err(); };
const find = (id) => t.DB.txns.find(x => x.id === id);
const DAY = global.Date;
const at = (iso) => { global.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(iso + "T11:00:00"); } static now() { return new RealDate(iso + "T11:00:00").getTime(); } }; };

console.log("--- editing a withdrawal ---");
clear();
t.setDB({ goals: {}, recurring: [], txns: [ tx("withdrawal", 400, "PPF", "2026-10-05", { id: "w1", account: "acc-cash" }), tx("saving", 1000, "PPF", "2026-10-01", { source: "external" }) ] });
t.openEdit("w1");
let sh = t.viewSheet();
chk("offers savings categories, not expense ones", [sh.includes('value="PPF" selected'), sh.includes('value="Rent"')], [true, false]);
chk("offers the receiving account", [sh.includes("Received in"), sh.includes('value="acc-cash" selected')], [true, true]);
chk("hides the type tabs", sh.includes('id="typeButtons"'), false);
sheet(1001, "PPF", "2026-10-05"); t.submitSheet();
chk("more than what is saved is refused", [find("w1").amount, els.fError.textContent.includes("1,000")], [400, true]);
sheet(1000, "PPF", "2026-10-05"); t.submitSheet();
chk("the full saving is allowed (this entry is left out of the limit)", [find("w1").amount, find("w1").account], [1000, "acc-cash"]);

console.log("--- withdrawal without a date ---");
clear();
t.setDB({ goals: {}, recurring: [], txns: [ tx("saving", 500, "PPF", "2026-10-01") ] });
els.wAmount = { value: "100" }; els.wCategory = { value: "PPF" }; els.wDate = { value: "" }; els.wNote = { value: "" }; els.wAccount = { value: "acc-bank" }; els.wError = err();
t.submitWithdraw();
chk("an empty date is refused", [t.DB.txns.length, els.wError.textContent, t.buildLedger().some(m => m.key === "")], [1, "Pick a date.", false]);

console.log("--- deleting a logged recurring entry ---");
clear();
t.setDB({ goals: {}, recurring: [{ id: "r1", type: "expense", amount: 5000, category: "Rent", day: 10, lastLoggedMonth: "2026-09" }], txns: [ tx("income", 20000, "Salary", "2026-10-01") ] });
t.doLogRecurring("r1");
let le = t.DB.txns[0];
chk("the entry is linked to its item and month", [le.recurringId, le.recurringMonth, t.DB.recurring[0].lastLoggedMonth], ["r1", "2026-10", "2026-10"]);
t.openEdit(le.id); sheet(5000, "Rent", "2026-09-30"); t.submitSheet();
chk("editing its date keeps the link", [find(le.id).recurringId, find(le.id).recurringMonth], ["r1", "2026-10"]);
t.openEdit(le.id); t.doDeleteTxn();
chk("deleting it makes the bill pending again", [t.DB.recurring[0].lastLoggedMonth, t.safeToSpendCard(t.computeStats()).includes("5,000")], [null, true]);
t.doUndo();
chk("Undo brings back the entry and the logged state", [!!find(le.id), t.DB.recurring[0].lastLoggedMonth], [true, "2026-10"]);
t.setDB({ goals: {}, recurring: [{ id: "r1", type: "expense", amount: 5000, category: "Rent", day: 10, lastLoggedMonth: "2026-10" }], txns: [ tx("expense", 5000, "Rent", "2026-09-10", { id: "old", recurringId: "r1", recurringMonth: "2026-09" }) ] });
t.openEdit("old"); t.doDeleteTxn();
chk("deleting an older month's entry leaves this month logged", t.DB.recurring[0].lastLoggedMonth, "2026-10");

console.log("--- waived interest ---");
clear();
const L10 = () => t.setDB({ goals: { loans: [{ id: "l1", dir: "borrow", lender: "Ravi", principal: 1000, date: "2026-07-01", rate: 10, note: "", status: "open", closedDate: null }] }, recurring: [], txns: [ tx("income", 20000, "Salary", "2026-10-01") ] });
const close = (interest) => { t.openLoanPay("l1", "close"); els.lpInterest = { value: String(interest) }; els.lpAccount = { value: "acc-bank" }; els.lpDate = { value: "2026-10-12" }; els.lpError = err(); t.submitLoanPay(); };
L10(); chk("interest due before closing", t.loanStats(t.loanById("l1")).interestDue, 300);
close(100); chk("closed with 200 waived", [t.loanById("l1").status, t.loanById("l1").waived, t.loanStats(t.loanById("l1")).interestDue], ["closed", 200, 0]);
t.undoLoanTxn(t.DB.txns.find(x => x.type === "repay").id);
chk("undoing the principal reopens it with the waived interest due again", [t.loanById("l1").status, t.loanStats(t.loanById("l1")).interestDue], ["open", 200]);
t.undoLoanTxn(t.DB.txns.find(x => x.category === "Loan interest").id);
chk("undoing both payments restores the full interest", t.loanStats(t.loanById("l1")).interestDue, 300);
close(0); chk("closing again waives it once", [t.loanById("l1").status, t.loanById("l1").waived], ["closed", 300]);
L10(); close(100); t.undoLoanTxn(t.DB.txns.find(x => x.category === "Loan interest").id);
chk("undoing only the interest payment brings all of it back", [t.loanById("l1").status, t.loanStats(t.loanById("l1")).interestDue], ["open", 300]);

console.log("--- paise ---");
clear();
t.setDB({ goals: { loans: [{ id: "l1", dir: "borrow", lender: "Ravi", principal: 0.8, date: "2026-10-01", rate: 0, status: "open" }] }, recurring: [], txns: [ tx("repay", 0.7, "Loan repayment", "2026-10-02", { loanId: "l1" }), tx("repay", 0.1, "Loan repayment", "2026-10-03", { loanId: "l1" }) ] });
t.refreshLoanStatus(t.loanById("l1"));
chk("a loan repaid in paise closes", [t.loanStats(t.loanById("l1")).outstanding, t.loanById("l1").status], [0, "closed"]);
t.setDB({ goals: {}, recurring: [], txns: [ tx("saving", 0.7, "PPF", "2026-10-01"), tx("saving", 0.1, "PPF", "2026-10-02") ] });
els.wAmount = { value: "0.8" }; els.wCategory = { value: "PPF" }; els.wDate = { value: "2026-10-05" }; els.wNote = { value: "" }; els.wAccount = { value: "acc-bank" }; els.wError = err();
t.submitWithdraw(); chk("everything saved can be withdrawn", [t.DB.txns.length, t.netSavedFor("PPF")], [3, 0]);
t.setDB({ goals: { accounts: [{ id: "a", name: "A", opening: 0 }] }, recurring: [], txns: [ tx("income", 0.1, "Salary", "2026-10-01"), tx("income", 0.2, "Salary", "2026-10-02") ] });
t.setAccountBalance("a", "0.4"); t.setAccountBalance("a", "0.7");
chk("setting a balance leaves no dust in the opening", t.DB.goals.accounts[0].opening, 0.4);
t.setDB({ goals: { accounts: [{ id: "a", name: "A", opening: 0.1 }, { id: "b", name: "B", opening: 0.2 }, { id: "c", name: "C", opening: -0.3 }] }, recurring: [], txns: [] });
chk("opening total has no dust", t.openingTotal(), 0);
t.setDB({ goals: { accounts: [{ id: "a", name: "A", opening: 0.3 }] }, recurring: [], txns: [] });
chk("paying exactly what an account has does not warn", t.overdrawMessage("a", 0.1 + 0.2), "");
t.setDB({ goals: { loans: [{ id: "x", dir: "lend", lender: "Anu", principal: 0.1, date: "2026-10-01", rate: 0, status: "open" }, { id: "y", dir: "lend", lender: "Anu", principal: 0.2, date: "2026-10-01", rate: 0, status: "open" }, { id: "z", dir: "borrow", lender: "Anu", principal: 0.3, date: "2026-10-01", rate: 0, status: "open" }] }, recurring: [], txns: [] });
chk("a person you are even with nets to 0", t.loanPeople()[0].net, 0);
chk("a goal saved in paise is reached", t.goalCaption({ target: 0.8, saved: 0.7 + 0.1 }), "Goal reached");

console.log("--- changing the type of an entry ---");
clear();
t.setDB({ goals: {}, recurring: [], txns: [ tx("expense", 200, "Food", "2026-10-02", { id: "e1", account: "acc-cash", kind: "need" }), tx("saving", 300, "PPF", "2026-10-03", { id: "s1", account: "acc-cash", source: "income" }) ] });
t.openEdit("e1"); t.UI.formType = "saving"; t.UI.formSource = "external"; sheet(200, "PPF", "2026-10-02"); t.submitSheet();
chk("expense to outside saving drops account and tag", [find("e1").source, "account" in find("e1"), "kind" in find("e1")], ["external", false, false]);
t.openEdit("s1"); t.UI.formType = "income"; sheet(300, "Gift", "2026-10-03"); t.submitSheet();
chk("saving to income drops the source and keeps the account", ["source" in find("s1"), "kind" in find("s1"), find("s1").account], [false, false, "acc-cash"]);

console.log("--- category names that clash with built-in object keys ---");
clear();
t.setDB({ goals: { expenseCats: ["constructor", "toString", "Other"], custom: [{ id: "g", name: "valueOf", target: 100, date: "" }] }, recurring: [], txns: [ tx("expense", 50, "constructor", "2026-10-02"), tx("saving", 40, "valueOf", "2026-10-02") ] });
let cs = t.computeStats();
chk("month total for the category is a number", cs.byCat["constructor"], 50);
chk("an unused one is empty", cs.byCat["toString"] || 0, 0);
chk("savings goal progress is a number", cs.goalProgress[0].saved, 40);
chk("budget page shows no code", t.viewGoals(cs).includes("native code"), false);
chk("spending breakdown shows the amount", t.categoryBreakdownCard(t.DB.txns.filter(x => x.type === "expense"), "x").includes("\u20B950"), true);
chk("no budget alert without a budget", t.budgetPct("constructor"), null);
t.setDB({ goals: { loans: [{ id: "x", dir: "lend", lender: "constructor", principal: 10, date: "2026-10-01", rate: 0, status: "open" }] }, recurring: [], txns: [] });
chk("a person with such a name works", t.loanPeople().map(p => [p.name, p.net]), [["constructor", 10]]);

console.log("--- other fixes ---");
t.setDB({ goals: {}, recurring: [], txns: [] });
chk("nothing left and no bills is not called short", t.safeToSpendCard(t.computeStats()).includes("short"), false);
t.setDB({ goals: {}, recurring: [], txns: [ tx("income", 1000, "Salary", "2026-10-01"), tx("saving", 250, "PPF", "2026-10-02") ] });
t.UI.reviewYear = "2026"; chk("year in review shows the savings rate", t.viewReview().includes(">25%<"), true);
t.setDB({ goals: { custom: [{ id: "g", name: "Bike", target: 0, date: "" }], presets: [{ id: "p", label: "Bike", amount: 500, type: "saving", category: "Bike" }] }, recurring: [], txns: [] });
t.renameGoal("g", "Scooter"); chk("renaming a goal updates its presets", t.DB.goals.presets[0].category, "Scooter");

console.log("--- CSV amounts and layouts ---");
chk("Rs. prefix", [t.parseCsvAmount("Rs. 500"), t.parseCsvAmount("Rs.1,200.50"), t.parseCsvAmount("INR 75")], [500, 1200.5, 75]);
chk("minus after the currency or at the end", [t.parseCsvAmount("\u20B9-500"), t.parseCsvAmount("Rs. -500"), t.parseCsvAmount("500-")], [-500, -500, -500]);
chk("Dr stuck to the number or in brackets", [t.parseCsvAmount("500.00Dr"), t.parseCsvAmount("500.00(Dr)"), t.parseCsvAmount("500.00(Cr)")], [-500, -500, 500]);
chk("a quote inside a description does not swallow rows", t.parseCsv('date,desc,amount\n2026-10-01,5" pipe,-100\n2026-10-02,"a, ""b""",-50'), [["date", "desc", "amount"], ["2026-10-01", '5" pipe', "-100"], ["2026-10-02", 'a, "b"', "-50"]]);
t.setDB({ goals: {}, recurring: [], txns: [] });
t.csvStart("k.csv", "Date,Description,Amount,Dr / Cr\n01/10/2026,NEW BUSINESS CO,500,DR\n02/10/2026,Refund,200,CR");
chk("one Dr / Cr column sets the direction", t.csvCandidates().map(x => [x.type, x.amount, x.category, x.skip]), [["expense", 500, "Other", ""], ["income", 200, "Other", ""]]);
t.csvCancel();
chk("a single signed Debit/Credit column is the amount", (m => [m.map.amount, m.mode])(t.guessCsvMap(["Date", "Narration", "Debit/Credit"])), [2, "single"]);

console.log("--- recurring: log automatically ---");
const AUTO = (extra) => t.setDB({ goals: {}, recurring: [{ id: "r1", type: "expense", amount: 900, category: "Utilities", day: 31, note: "Wifi", account: "acc-cash", kind: "need", lastLoggedMonth: null, autoLog: true, autoFrom: "2026-01-15", ...extra }], txns: [] });
const logged = () => t.DB.txns.map(x => [x.id, x.date]).sort((a, b) => a[1].localeCompare(b[1]));
at("2026-04-29"); AUTO();
chk("missed months are logged on the due day, day 31 clamped", [t.autoLogRecurring(), logged()], [3, [["rec-r1-2026-01", "2026-01-31"], ["rec-r1-2026-02", "2026-02-28"], ["rec-r1-2026-03", "2026-03-31"]]]);
chk("entries carry the item's details", (e => [e.type, e.amount, e.category, e.note, e.account, e.kind, e.recurringId, e.recurringMonth])(t.DB.txns[0]), ["expense", 900, "Utilities", "Wifi", "acc-cash", "need", "r1", "2026-03"]);
chk("running it again logs nothing", t.autoLogRecurring(), 0);
chk("this month stays pending until its due day", t.DB.recurring[0].lastLoggedMonth, "2026-03");
at("2026-04-30"); chk("and is logged when the day arrives", [t.autoLogRecurring(), t.DB.recurring[0].lastLoggedMonth], [1, "2026-04"]);
t.openEdit("rec-r1-2026-04"); t.doDeleteTxn();
chk("a deleted auto entry does not come back, the bill is pending", [t.autoLogRecurring(), !!find("rec-r1-2026-04"), t.DB.recurring[0].lastLoggedMonth], [0, false, null]);
at("2026-05-31"); chk("the next month still logs", [t.autoLogRecurring(), !!find("rec-r1-2026-05"), !!find("rec-r1-2026-04")], [1, true, false]);
at("2026-10-12"); AUTO({ day: 5, autoFrom: "2026-10-12" });
chk("nothing due before the switch was turned on is logged", t.autoLogRecurring(), 0);
AUTO({ day: 12, autoFrom: "2026-10-12" }); chk("a due day on the same day is", t.autoLogRecurring(), 1);
at("2027-02-01"); AUTO({ day: 1, autoFrom: "2026-11-15" });
chk("works across the new year", [t.autoLogRecurring(), logged().map(x => x[1])], [3, ["2026-12-01", "2027-01-01", "2027-02-01"]]);
at("2026-10-12"); AUTO({ day: 5, autoFrom: "2026-10-01", autoLog: false }); chk("off means off", t.autoLogRecurring(), 0);
AUTO({ day: 5, autoFrom: "2026-10-01" }); t.logRecurring("r1", "2026-10");
chk("a month logged by hand is not logged twice", [t.autoLogRecurring(), t.DB.txns.length], [0, 1]);
AUTO({ day: 5, autoFrom: "2026-10-01" }); t.DB.txns.push({ ...tx("expense", 900, "Utilities", "2026-10-05"), id: "rec-r1-2026-10" });
chk("an entry another device already made is recognised", [t.autoLogRecurring(), t.DB.txns.length, t.DB.recurring[0].lastLoggedMonth], [0, 1, "2026-10"]);
AUTO({ day: 5, autoFrom: undefined }); chk("a missing start date means from today", [t.autoLogRecurring(), t.DB.recurring[0].autoFrom], [0, "2026-10-12"]);
t.setDB({ goals: {}, recurring: [{ id: "r2", type: "saving", source: "external", amount: 100, category: "PPF", day: 1, autoLog: true, autoFrom: "2026-10-01" }], txns: [] });
t.autoLogRecurring(); chk("outside-income savings keep their source and leave cash alone", [t.DB.txns[0].source, t.computeStats().cashInHand], ["external", 0]);

console.log("--- recurring form: the switch ---");
clear(); t.setDB({ goals: {}, recurring: [], txns: [] });
const form = (day, auto) => { els.recAmount = { value: "100" }; els.recDay = { value: String(day) }; els.recCategory = { value: "Rent" }; els.recNote = { value: "" }; els.recError = err(); els.recAccount = { value: "acc-bank" }; els.recAuto = { checked: auto }; };
t.openRecurringForm(); chk("the form has the switch, off by default", [t.viewRecurring("2026-10").includes('id="recAuto" type="checkbox" />')], [true]);
form(5.5, false); t.submitRecurring(); chk("a fractional day is refused", t.DB.recurring.length, 0);
form(5, true); t.submitRecurring();
chk("turning it on starts from today", [t.DB.recurring[0].autoLog, t.DB.recurring[0].autoFrom], [true, "2026-10-12"]);
t.DB.recurring[0].autoFrom = "2026-08-01"; t.editRecurring(t.DB.recurring[0].id);
chk("editing shows it on", t.viewRecurring("2026-10").includes('type="checkbox" checked'), true);
form(6, true); t.submitRecurring(); chk("other edits keep the start date", t.DB.recurring[0].autoFrom, "2026-08-01");
t.editRecurring(t.DB.recurring[0].id); form(6, false); t.submitRecurring(); t.editRecurring(t.DB.recurring[0].id); form(6, true); t.submitRecurring();
chk("off and on again starts from today", t.DB.recurring[0].autoFrom, "2026-10-12");

console.log("--- recurring: skip this month and monthly total ---");
clear();
t.setDB({ goals: {}, recurring: [{ id: "r1", type: "expense", amount: 5000, category: "Rent", day: 10, lastLoggedMonth: null, autoLog: true, autoFrom: "2026-10-01" }, { id: "r2", type: "saving", amount: 1000, category: "PPF", day: 28, lastLoggedMonth: null }, { id: "r3", type: "saving", source: "external", amount: 700, category: "ELSS", day: 28, lastLoggedMonth: null }, { id: "r4", type: "income", amount: 9000, category: "Salary", day: 28, lastLoggedMonth: null }], txns: [ tx("income", 20000, "Salary", "2026-10-01") ] });
chk("monthly total counts bills and savings from cash only", t.recurringMonthlyOut(), { bills: 5000, savings: 1000, total: 6000 });
chk("the card shows it", [t.viewRecurring("2026-10").includes("Goes out every month"), t.viewRecurring("2026-10").includes("6,000")], [true, true]);
chk("due card offers Skip", t.viewHome(t.computeStats()).includes("skipRecurring('r1')"), true);
t.skipRecurring("r1");
chk("skipped: not due, not in safe-to-spend, not auto-logged", [t.viewHome(t.computeStats()).includes("skipRecurring('r1')"), t.safeToSpendCard(t.computeStats()).includes("after \u20B91,000"), t.autoLogRecurring()], [false, true, 0]);
chk("the card says Skipped", t.viewRecurring("2026-10").includes(">Skipped<"), true);
t.doUndo(); chk("Undo takes the skip back", t.viewHome(t.computeStats()).includes("skipRecurring('r1')"), true);
t.skipRecurring("r1"); t.unskipRecurring("r1"); chk("so does Undo skip", t.viewHome(t.computeStats()).includes("skipRecurring('r1')"), true);
t.skipRecurring("r1"); at("2026-11-10"); chk("next month it is back to normal", [t.autoLogRecurring(), t.DB.txns[0].date], [1, "2026-11-10"]);
global.Date = DAY; clear();
}
console.log("=== Speed and accessibility ===");
{
  console.log("--- one-pass stats match a plain recount, entry by entry ---");
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = a => a[Math.floor(rnd() * a.length)];
  const TYPES = ["expense", "expense", "expense", "income", "saving", "withdrawal", "borrow", "repay", "lend", "collect", "transfer"];
  const randomTxns = (n) => Array.from({ length: n }, () => tx(pick(TYPES), Math.round(rnd() * 90000) / 100, pick(["Food", "Rent", "PPF", "ELSS", "Bike"]), "202" + pick([5, 6]) + "-" + String(1 + Math.floor(rnd() * 12)).padStart(2, "0") + "-" + String(1 + Math.floor(rnd() * 28)).padStart(2, "0"), { source: pick(["income", "external", undefined]), loanId: pick(["L1", "L2", undefined]) }));
  const total = (list, f) => list.filter(f).reduce((a, x) => a + x.amount, 0);
  const cash = (x) => ["income", "withdrawal", "borrow", "collect"].includes(x.type) ? x.amount : x.type === "transfer" || (x.type === "saving" && x.source === "external") ? 0 : -x.amount;
  let statsOk = true, ledgerOk = true;
  for (let i = 0; i < 40; i++) {
    t.setDB({ goals: {}, recurring: [], txns: randomTxns(i * 8) });
    const st = t.computeStats(), all = t.DB.txns, inM = x => x.date.startsWith("2026-10");
    const fyIn = x => x.date >= "2026-04-01" && x.date <= "2027-03-31" && (x.category === "PPF" || x.category === "ELSS");
    const want = [total(all, x => x.type === "income"), total(all, x => inM(x) && x.type === "expense"), t.round2(all.reduce((a, x) => a + cash(x), 0)), total(all, x => inM(x) && x.type === "saving" && x.source !== "external"),
      Math.max(0, total(all, x => fyIn(x) && x.type === "saving") - total(all, x => fyIn(x) && x.type === "withdrawal")), t.round2(all.filter(x => x.date < "2026-08-32").reduce((a, x) => a + cash(x), 0)), all.filter(x => x.date === "2026-10-05").reduce((a, x) => a + cash(x), 0)];
    if (JSON.stringify([st.totalIncome, st.monthExpenseReal, st.cashInHand, st.monthSavingFromCash, st.tax80c, st.months[3].leftover, st.days[6]]) !== JSON.stringify(want)) statsOk = false;
    t.buildLedger().forEach(m => {
      const mt = all.filter(x => x.date.slice(0, 7) === m.key);
      if (m.expense !== total(mt, x => x.type === "expense") || m.saved !== total(mt, x => x.type === "saving" && x.source !== "external") || m.lent !== total(mt, x => x.type === "lend") || m.txns.filter(x => !x.auto).length !== mt.length) ledgerOk = false;
    });
  }
  chk("computeStats equals the recount on 40 random ledgers", statsOk, true);
  chk("buildLedger equals the recount on 40 random ledgers", ledgerOk, true);

  console.log("--- results shared during a render never go stale ---");
  t.setDB({ goals: {}, recurring: [], txns: [tx("income", 1000, "Salary", "2026-10-01"), tx("expense", 100, "Food", "2026-10-02")] });
  t.AUTH.user = { email: "a@b.c" }; t.AUTH.ready = true; t.LOCK.mode = null; t.UI.tab = "home"; t.render(); chk("first render", root.innerHTML.includes("cover-amt\">\u20B9900<"), true);
  t.DB.txns[1].amount = 300; t.render(); chk("an entry changed in place shows on the next render", root.innerHTML.includes("cover-amt\">\u20B9700<"), true);
  t.DB.txns[1].amount = 400; chk("and outside a render", t.computeStats().cashInHand, 600);

  console.log("--- long lists ---");
  const many = []; for (let i = 0; i < 600; i++) many.push(tx("expense", 1, "Food", "2026-" + String(10 - Math.floor(i / 60)).padStart(2, "0") + "-0" + (1 + i % 9), { note: i === 599 ? "needle" : "n" }));
  t.setDB({ goals: {}, recurring: [], txns: many });
  const count = (h) => (h.match(/class="row"/g) || []).length;
  setTab("history"); t.clearHistFilters();
  chk("History shows the newest whole months", t.viewHistory().includes("October 2026") && !t.viewHistory().includes("January 2026"), true);
  chk("...with a button for the rest", t.viewHistory().includes("Show older months"), true);
  t.UI.histQ = "needle"; chk("search still finds the oldest entry", t.histResultsHtml().includes("needle"), true);
  t.UI.histQ = ""; chk("the statement lists every entry", (t.statementHtml().match(/<tr><td>/g) || []).length, 600);
  t.UI.histFilter = "expense"; chk("filter summary counts everything", t.histResultsHtml().includes(">600</strong> entries"), true); t.UI.histFilter = "all";
  showMoreRows(); showMoreRows(); chk("pressing the button reaches the first month", t.viewHistory().includes("January 2026") && !t.viewHistory().includes("Show older months"), true);
  setTab("expenses"); t.UI.listScope = "all";
  chk("All-time list starts with 200 rows after changing tab", [count(t.viewList("expense", "x")), t.viewList("expense", "x").includes("Show older entries")], [200, true]);
  t.UI.listScope = "month"; chk("a short list has no button", t.viewList("expense", "x").includes("Show older"), false);

  console.log("--- labels, dialogs, navigation ---");
  t.setDB({ goals: { custom: [{ id: "g1", name: "Bike", target: 10, date: "" }], loans: [{ id: "L1", dir: "borrow", lender: "Ravi", principal: 100, rate: 2, date: "2026-08-01", status: "open" }] }, recurring: [], txns: [tx("income", 100, "Salary", "2026-10-01"), tx("expense", 5, "Food", "2026-09-01", { loanId: "L1" })] });
  Object.assign(t.UI, { goalFormOpen: true, presetFormOpen: true, recurringOpen: true, recFormType: "expense", formType: "expense", editingId: null, loanPay: { id: "L1", mode: "close" } });
  const st = t.computeStats(), sheets = { entry: t.viewSheet(), transfer: t.viewTransferSheet(), accounts: t.viewAccountsSheet(), withdraw: t.viewWithdrawSheet(), loan: t.viewLoanSheet(), loanPay: t.viewLoanPaySheet() };
  const pages = { ...sheets, home: t.viewHome(st), income: t.viewIncome(st), goals: t.viewGoals(st), history: t.viewHistory() };
  Object.entries(pages).forEach(([name, h]) => {
    chk(name + ": every label points at a control or names a group", (h.match(/<label class="fl"[^>]*>/g) || []).filter(l => { const f = l.match(/ for="([^"]+)"/), i = l.match(/ id="([^"]+)"/); return !(f && h.includes(`id="${f[1]}"`)) && !(i && h.includes(`aria-labelledby="${i[1]}"`)); }), []);
    chk(name + ": every field has a label", (h.match(/<(input|select) [^>]*>/g) || []).filter(f => { const i = f.match(/ id="([^"]+)"/); return !/aria-label=|type="checkbox"|type="file"/.test(f) && !(i && h.includes(`for="${i[1]}"`)); }), []);
  });
  Object.entries(sheets).forEach(([name, h]) => { const m = h.match(/role="dialog" aria-modal="true" aria-labelledby="(\w+)"/); chk(name + " sheet is a titled dialog", !!m && h.includes(`<p id="${m[1]}"`), true); });
  t.UI.goalFormOpen = false; t.UI.presetFormOpen = false; t.UI.recurringOpen = false; t.UI.loanPay = null;
  setTab("expenses"); chk("the current tab is marked in the bottom menu and sidebar", (root.innerHTML.match(/aria-current="page"/g) || []).length, 2);
  setTab("loans"); chk("a page under More is marked in the sidebar and drawer", (root.innerHTML.match(/aria-current="page"/g) || []).length, 2);
  chk("charts have a text version", t.groupedBars([{ key: "2026-10", income: 5, spent: 3, saved: 1 }]).includes("Oct income \u20B95, spent \u20B93, saved \u20B91"), true);
  chk("a read-only row is not a button", [t.txnRow({ ...tx("expense", 1, "Food", "2026-10-01"), auto: true }, true).startsWith("<div"), t.txnRow(tx("expense", 1, "Food", "2026-10-01"), true).startsWith("<button")], [true, true]);

  console.log("--- text contrast (WCAG AA, 4.5:1) ---");
  const css = fs.readFileSync(path.join(SITE, "css", "style.css"), "utf8");
  const vars = (re) => Object.fromEntries([...css.match(re)[1].matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(m => [m[1], m[2]]));
  const light = vars(/:root \{([^}]*)\}/), dark = { ...light, ...vars(/:root\[data-theme="dark"\] \{([^}]*)\}/) };
  const lum = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  [["light", light], ["dark", dark]].forEach(([name, v]) => {
    const low = [];
    const need = (f, b, min) => { if (ratio(v[f], v[b]) < min) low.push(f + " on " + b + " " + ratio(v[f], v[b]).toFixed(2)); };
    ["ink", "ink-soft", "ink-faint", "income", "expense", "saving", "loan", "withdraw", "brass", "plum", "danger"].forEach(f => { need(f, "card", 4.5); need(f, "paper", 4.5); });
    ["ink-soft", "ink-faint"].forEach(f => need(f, "brass-tint", 4.5));
    ["income", "expense", "saving", "loan", "withdraw", "brass"].forEach(f => need(f, f + "-tint", 4.5));
    need("field-line", "card", 3); need("field-line", "paper", 3); need("brass-solid", "cover-bg", 4.5);
    chk(name + " theme text is readable", low, []);
  });
}

console.log("=== Quick add, category split, balance check ===");
{ // today is Monday 12 Oct 2026
  t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",60,"Entertainment","2026-10-01",{note:"Xerox"}) ] });
  const q = (s) => { const r = t.parseQuick(s); return r.error ? "refused" : [r.type, r.amount, r.date.slice(5), r.category, r.note]; };
  chk("chai 20 yesterday", q("chai 20 yesterday"), ["expense",20,"10-11","Food","Chai"]);
  chk("amount first, with a count", q("80 for 2 coffees"), ["expense",80,"10-12","Other","2 coffees"].map((x,i) => i === 3 ? q("80 for 2 coffees")[3] : x));
  chk("commas, paise and rupee marks", [q("rent \u20B95,500.50")[1], q("shoes 1.5k")[1], q("bus 20/-")[1], q("pen Rs.10")[1], q("lunch 150rs")[1]], [5500.5,1500,20,10,150]);
  chk("a marked amount beats a bigger number", q("flight 6789 rs 400")[1], 400);
  chk("dates", [q("auto 50 friday")[2], q("auto 50 monday")[2], q("auto 50 12/9")[2], q("auto 50 3 oct")[2], t.parseQuick("auto 50 28 dec").date], ["10-09","10-05","09-12","10-03","2025-12-28"]);
  chk("money in", q("got 500 from mom"), ["income",500,"10-12","Other","Mom"]);
  chk("salary", q("salary 20000").slice(0,4), ["income",20000,"10-12","Salary"]);
  chk("remembers the category you used before", q("xerox 5")[3], "Entertainment");
  chk("no amount: still fills the rest", q("dinner with friends"), ["expense",0,"10-12","Food","Dinner with friends"]);
  chk("ICICI style: 'X credited' after 'debited' is a payment", q("ICICI Bank Acct XX123 debited for Rs 598.10 on 10-Oct-26; Dominos Pizza credited. UPI:628312345678. Call 18002662 for dispute."), ["expense",598.1,"10-10","Food","Dominos Pizza"]);
  chk("HDFC style", q("Sent Rs.250.00 From HDFC Bank A/C *1234 To ZOMATO LTD On 11/10/26 Ref 628412345678 Not You? Call 18002586161"), ["expense",250,"10-11","Food","ZOMATO LTD"]);
  chk("SBI style (no Rs)", q("Dear UPI user A/C X1234 debited by 150.0 on date 09Oct26 trf to RAHUL KUMAR Refno 628212345678. If not u? call 1800111109. -SBI"), ["expense",150,"10-09","Other","RAHUL KUMAR"]);
  chk("money received, balance ignored", q("Your a/c XX99 is credited with Rs.1,000.00 on 08-10-26 by PRIYA S. Avl Bal Rs.45,210.00"), ["income",1000,"10-08","Other","PRIYA S"]);
  chk("balance written before the amount is ignored", q("Avl Bal Rs 9,000. Rs 75 debited from a/c XX12 on 08-10-26")[1], 75);
  chk("OTPs, failed payments and requests are refused", ["123456 is your OTP for Rs 500 at Amazon. Do not share. -HDFC Bank", "Your UPI payment of Rs 500 has failed", "RAVI has requested money Rs 200 on UPI. On approval Rs 200 will be debited from your a/c"].map(q), ["refused","refused","refused"]);
  chk("'never share OTP' at the end of a real payment is fine", q("Rs 40 debited from a/c XX12 on 08-10-26. Never share your OTP with anyone")[1], 40);

  chk("category split adds up to the paisa", t.partsPlan(100.1, "Food", [{cat:"Shopping",amt:"33.37"},{cat:"Health",amt:"0.07"}]).parts, [{category:"Food",amount:66.66},{category:"Shopping",amount:33.37},{category:"Health",amount:0.07}]);
  chk("impossible splits are refused", [[{cat:"Food",amt:"1"}],[{cat:"",amt:"1"}],[{cat:"Health",amt:""}],[{cat:"Health",amt:"100"}],[{cat:"Health",amt:"1"},{cat:"Health",amt:"2"}]].map(r => !!t.partsPlan(100, "Food", r).error), [true,true,true,true,true]);
  t.setDB({ goals:{ accounts:[{id:"acc-bank",name:"Bank",opening:1000}], monthlyBudgets:{Shopping:100} }, recurring:[], txns:[] });
  t.openForm("expense"); els.fAmount = { value:"650" }; els.fCategory = { value:"Food", options:[], insertAdjacentHTML(){} }; els.fDate = { value:"2026-10-12" }; els.fNote = { value:"Big Bazaar" }; els.fError = { style:{}, textContent:"" };
  t.PARTS.on = true; t.PARTS.rows = [{},{}]; els.partCat0 = { value:"Shopping" }; els.partAmt0 = { value:"200" }; els.partCat1 = { value:"Health" }; els.partAmt1 = { value:"50" };
  t.submitSheet();
  chk("saved as one expense per category", t.DB.txns.map(x => [x.category, x.amount]), [["Food",400],["Shopping",200],["Health",50]]);
  chk("the parts are linked and the account drops by the full amount", [new Set(t.DB.txns.map(x => x.groupId)).size, t.accountBalances()["acc-bank"]], [1, 350]);
  t.csvStart("s.csv", "Date,Narration,Amount\n12/10/2026,BIG BAZAAR,-650");
  chk("bank import recognises the whole purchase as already logged", t.csvCandidates()[0].duplicate, true); t.csvCancel();
  const gid = t.DB.txns[0].groupId; t.DB.txns.push(tx("expense",5,"Food","2026-10-01")); t.deletePurchase(gid);
  chk("the whole purchase can be deleted at once, leaving other entries", t.DB.txns.length, 1); t.doUndo(); t.DB.txns.pop();
  t.PARTS.on = true; t.PARTS.rows = [{},{}]; t.openForm("expense"); t.PARTS.on = true; t.PARTS.rows = [{},{}]; t.submitSheet();
  const n = t.DB.txns.length; t.doUndo(); chk("one Undo removes every part", n - t.DB.txns.length, 3);
  for (const k of Object.keys(els)) if (/^part/.test(k)) delete els[k];

  t.setDB({ goals:{ accounts:[{id:"acc-bank",name:"Bank",opening:1000},{id:"cc",name:"Card",opening:-300,credit:true}] }, recurring:[], txns:[ tx("expense",200,"Food","2026-10-01",{account:"acc-bank"}), tx("expense",500,"Rent","2026-10-20",{account:"acc-bank"}) ] });
  chk("future entries don't count in today's balance", t.balanceToday("acc-bank"), 800);
  const check = (id, v) => { t.openBalanceCheck(id); els.checkReal = { value: v }; els.checkError = { style:{} }; t.submitBalanceCheck(); };
  check("acc-bank", "749.5");
  chk("a shortfall becomes a dated expense; the starting balance is untouched", [t.DB.txns[0].type, t.DB.txns[0].amount, t.DB.txns[0].date, t.DB.goals.accounts[0].opening, t.balanceToday("acc-bank")], ["expense",50.5,"2026-10-12",1000,749.5]);
  t.doUndo(); chk("...and can be undone", t.balanceToday("acc-bank"), 800);
  check("cc", "250"); chk("credit card: you type what you owe", [t.DB.txns[0].type, t.DB.txns[0].amount, t.balanceToday("cc")], ["income",50,-250]);
  const count = t.DB.txns.length; check("cc", "250"); chk("a match only records the check", [t.DB.txns.length, t.DB.goals.accounts[1].lastChecked], [count, "2026-10-12"]);
  t.openBalanceCheck("cc"); els.checkReal = { value:"" }; t.submitBalanceCheck(); chk("empty is refused", els.checkError.style.display, "block"); t.UI.checkAcct = null;
  const oldLoc = global.location, oldHist = global.history; global.location = { hash:"#add-income", pathname:"/", reload(){} }; global.history = { replaceState(){ location.hash = ""; } };
  t.AUTH.user = null; t.openShortcut(); const waited = t.UI.showForm; t.AUTH.user = { uid:"u1", email:"a@b.c" }; t.AUTH.hasLocal = true; t.openShortcut();
  chk("home-screen shortcut waits for sign-in, then opens the form once", [waited, t.UI.showForm, t.UI.formType, location.hash], [false, true, "income", ""]);
  t.UI.showForm = false; location.hash = "#constructor"; t.openShortcut(); chk("unknown shortcuts do nothing", t.UI.showForm, false);
  global.location = oldLoc; global.history = oldHist;
}
console.log("=== 5.0: easier entry, Home and settings ===");
{
  chk("sums in the amount box", ["120+45", "100-20*2", "10/4", "1,200", "\u20B950 + 25.5", "5\u00D73", "60+", "", "0.1+0.2"].map(t.sumAmount), [165, 60, 2.5, 1200, 75.5, 15, 60, 0, 0.3]);
  chk("anything else is refused, never run", ["abc", "1e5", "5/0", "--5", "alert(1)", "1..2", "2**3", "+5"].map(x => isNaN(t.sumAmount(x))), [true, true, true, true, true, true, true, true]);
  const many = Array.from({ length: 4 }, (_, i) => tx("expense", 10, "Health", "2026-10-0" + (i + 1)));
  t.setDB({ goals:{}, recurring:[], txns: many });
  chk("the categories you use most come first, Other near the end", [t.catsByUse("expense")[0], t.catsByUse("expense").slice(-2)], ["Health", ["Other", "Loan interest"]]);
  const tiles = t.catTiles("expense", ""); chk("tiles: seven and More, nothing chosen for you", [(tiles.match(/data-cat=/g) || []).length, tiles.includes("showAllCats()"), tiles.includes('aria-pressed="true"')], [7, true, false]);
  t.setDB({ goals:{ expenseCats:["<b>\"x'"] }, recurring:[], txns:[] }); chk("category names are escaped in tiles", t.catTiles("expense", "").includes("<b>"), false);
  els.fAmount = { value:"100+50", focus(){} }; els.fCategory = { value:"" }; els.fDate = { value:"2026-10-12" }; els.fNote = { value:"" }; els.fError = { style:{}, textContent:"" };
  t.setDB({ goals:{}, recurring:[], txns:[] }); t.UI.editingId = null; t.UI.formType = "expense"; t.UI.formAccount = "acc-bank"; CONFIRM = false;
  t.submitSheet(); chk("a category must be picked", [t.DB.txns.length, els.fError.textContent], [0, "Pick a category."]);
  els.fCategory.value = "Food"; t.submitSheet(); CONFIRM = true;
  chk("a new user's first expense saves without a below-zero warning", t.DB.txns.map(x => x.amount), [150]);
  chk("...and Home shows no minus account balance", t.viewHome(t.computeStats()).includes("below zero"), false);
  t.DB.goals.accounts[0].opening = 10; chk("...but once balances are known the warning is back", t.overdrawMessage("acc-bank", 500).includes("take it to"), true);

  t.setDB({ goals:{}, recurring:[], txns:[] }); chk("an empty account is asked for its balance", [t.needsStart(), t.viewHome(t.computeStats()).includes("saveStart()")], [true, true]);
  els.start0 = { value:"500" }; els.start1 = { value:"12000.50" }; els.startBudget = { value:"8000" }; const ids = t.DB.goals.accounts.map(a => a.id); t.saveStart();
  chk("starting balances and budget are saved", [t.accountBalances()[ids[0]], t.accountBalances()[ids[1]], t.DB.goals.overallBudget, t.needsStart()], [500, 12000.5, 8000, false]);
  t.setDB({ goals:{}, recurring:[], txns:[] }); t.skipStart(); chk("Skip is remembered", [t.needsStart(), t.balanceKnown(), t.viewHome(t.computeStats()).includes("showStart()")], [false, false, true]);
  ["start0","start1","startBudget"].forEach(k => delete els[k]);

  t.setDB({ goals:{ accounts:[{ id:"acc-bank", name:"Bank", opening:80000 }], overallBudget:20000 }, recurring:[], txns:[ tx("expense",19000,"Food","2026-10-02") ] });
  let sts = t.safeToSpend(t.computeStats()); chk("safe to spend never exceeds what is left of the budget", [sts.byBudget, sts.room, sts.perDay], [true, 1000, 50]);
  t.DB.goals.overallBudget = 0; sts = t.safeToSpend(t.computeStats()); chk("without a budget it uses your money, as before", [sts.byBudget, sts.perDay], [false, 3050]);
  t.DB.goals.overallBudget = 10000; chk("over budget: nothing left to spend", t.safeToSpend(t.computeStats()).perDay, 0);

  t.UI.tab = "home"; t.showCategory({ getAttribute: () => "Food" }); chk("tapping a category opens this month's entries for it", [t.UI.tab, t.UI.histCat, t.UI.histFrom, t.UI.histTo], ["history", "Food", "2026-10-01", "2026-10-31"]); t.clearHistFilters();
  store["pennylog-pin-lockout"] = JSON.stringify({ fails: 5, until: Date.now() + 30000 }); store["pennylog-pin"] = "{}"; t.LOCK.fails = 0; t.LOCK.until = 0; t.LOCK.mode = "unlock"; t.LOCK.entry = "";
  await t.pinPress("1"); chk("wrong PIN tries are shared by all tabs", [t.LOCK.fails, t.LOCK.entry, t.LOCK.error.includes("Too many")], [5, "", true]);
  delete store["pennylog-pin-lockout"]; delete store["pennylog-pin"]; t.LOCK.fails = 0; t.LOCK.until = 0; t.LOCK.mode = null; t.LOCK.error = "";
  const cal = t.spendCalendarCard(); chk("calendar: 31 days, one with spending", [(cal.match(/cal-day/g) || []).length, (cal.match(/showDay\(/g) || []).length, cal.includes("showDay('2026-10-02')")], [31, 1, true]);
  const wasHist = global.history, log = []; global.history = { pushState: () => log.push("push"), go: (n) => log.push("go" + n), replaceState(){} };
  t.LOCK.mode = null; t.NAV.depth = 0; t.NAV.busy = false; t.UI.tab = "home"; t.render(); t.UI.tab = "categories"; t.render();
  chk("a page inside Settings is two steps from leaving", [log, t.NAV.depth], [["push","push"], 2]);
  t.onBack({ state: { depth: 1 } }); const one = t.UI.tab; t.onBack({ state: { depth: 0 } });
  chk("Back goes to Settings, then Home", [one, t.UI.tab, t.NAV.depth], ["settings", "home", 0]);
  if (wasHist === undefined) delete global.history; else global.history = wasHist;
  const t0 = Date.now(); t.parseCsv(" ".repeat(50000) + "x" + '"'.repeat(50000)); chk("a hostile CSV can't freeze the app", Date.now() - t0 < 2000, true);
}
console.log("=== PhonePe statement ===");
{
  // one page as pdf.js gives it: pieces of text with positions. Columns: date 40, details 110, type 420, amount 470
  let y = 800; const page = []; const at = (x, str, dy) => page.push({ str, x, y: y - (dy || 0), w: str.length * 5, h: 10 });
  const pay = (date, time, what, type, amt, ref, extra) => { y -= 60; at(40, date); at(110, what); at(420, type); if (amt) at(470, amt); at(40, time, 14); at(110, "Transaction ID" + ref, 14); (extra || []).forEach((e, i) => at(110, e, 26 + i * 12)); };
  at(40, "Transaction Statement for +91XXXXXXXX00"); y -= 20; at(40, "Oct 01, 2026 - Oct 12, 2026"); y -= 20; at(40, "Date"); at(110, "Transaction Details"); at(420, "Type"); at(470, "Amount");
  pay("Oct 11, 2026", "10:15 am", "Paid to SWIGGY", "DEBIT", "\u20B9349.50", " T1", ["UTR No. 111", "Paid by XX11"]);
  pay("Oct 10, 2026", "10:00 AM", "Received from Example Friend", "Credit", "INR 1500.00", " : T2", ["UTR No : 222", "Credited to XX11"]);
  pay("Oct 10, 2026", "09:00 AM", "Paid to HDFC Credit", "Debit", "INR", " : T3 12000.00", ["Debited from XX22"]); // wrapped amount, a name ending in "Credit"
  pay("Oct 09, 2026", "09:00 AM", "Cashback Received", "CREDIT", "\u20B95", " AC4");
  pay("Oct 08, 2026", "09:00 AM", "Paid to Torn Page", "DEBIT", "", " T5");
  y -= 60; at(40, "Oct 07, 2026"); at(110, "Paid to Glued ShopDebitINR75.00"); at(110, "Transaction ID : T6", 14);
  const got = t.parsePhonePe([page]);
  chk("both PhonePe layouts are read", got.map(g => [g.date.slice(5), g.type, g.amount, g.note, g.ref]), [["10-11","expense",349.5,"SWIGGY","T1"], ["10-10","income",1500,"Example Friend","T2"], ["10-10","expense",12000,"HDFC Credit","T3"], ["10-09","income",5,"Cashback Received","AC4"], ["10-08","expense",null,"Torn Page","T5"], ["10-07","expense",75,"Glued Shop","T6"]]);
  chk("other PDFs are not taken for PhonePe", t.looksLikePhonePe("Some Bank statement of account Debit Credit"), false);
  t.setDB({ goals:{ accounts:[{ id:"acc-bank", name:"Bank", opening:5000 }, { id:"b2", name:"Second", opening:0 }] }, recurring:[], txns:[ tx("expense",349.5,"Food","2026-10-11",{ note:"typed by hand", account:"acc-bank" }) ] });
  t.statementStart("p.pdf", got);
  let c = t.csvCandidates(); chk("unreadable payment is listed, not silently dropped", [c[4].skip !== "", c.length], [true, 6]);
  chk("one typed by hand counts as already there; categories guessed", [c[0].duplicate, c[0].category, c[1].include], [true, "Food", true]);
  t.csvCatSet(5, "Shopping"); t.csvAcctSet(t.CSV.accts.indexOf("XX22"), "b2"); t.csvImportDo();
  const by = (ref) => t.DB.txns.find(x => x.ref === ref) || {};
  chk("imported with the chosen category and account", [t.DB.txns.length, by("T6").category, by("T3").account, by("T2").account], [5, "Shopping", "b2", "acc-bank"]);
  t.statementStart("p.pdf", got.concat({ ...got[5], ref: "T7" }));
  c = t.csvCandidates(); chk("the same statement again: all known, but a second equal payment that day is new", [c.filter(x => x.include).map(x => x.ref), c.filter(x => x.duplicate).length], [["T7"], 5]); t.csvCancel();
  t.setDB({ goals:{ accounts:[{ id:"acc-bank", name:"Bank", opening:5000 }] }, recurring:[], txns:[ tx("expense",100,"Food","2026-10-12",{ account:"acc-bank" }) ] });
  t.statementStart("p.pdf", got.slice(0, 2)); chk("a statement older than your entries keeps today's balance by default", t.CSV.keep, true);
  t.csvImportDo(); chk("...and the balance really stays", [t.DB.txns.length, t.accountBalances()["acc-bank"]], [3, 4900]);
  t.doUndo(); chk("one Undo takes back the import", [t.DB.txns.length, t.accountBalances()["acc-bank"]], [1, 4900]);
  t.setDB({ goals:{ accounts:[{ id:"acc-bank", name:"Bank", opening:500 }] }, recurring:[], txns:[ tx("expense",1,"Food","2026-10-01",{ account:"acc-bank" }) ] });
  t.statementStart("p.pdf", got.slice(2, 3)); chk("an import that would go below zero leaves the balance alone by default", t.CSV.keep, true);
  t.statementStart("p.pdf", got.slice(0, 1)); chk("a normal monthly import does change the balance", t.CSV.keep, false); t.csvCancel();
  t.statementStart("p.pdf", [{ date:"2026-10-01", type:"expense", amount:5, note:'<img src=x onerror=1>', ref:"R'1", acct:'"><b>x' }, { date:"2026-10-01", type:"expense", amount:5, note:"b", ref:"R2", acct:"" }]); t.UI.tab = "home"; t.render();
  chk("names and account labels from a file are escaped", /<img src=x|"><b>x/.test(root.innerHTML), false); t.csvImportDo(); t.setDB(JSON.parse(JSON.stringify(t.DB))); chk("the transaction number is cleaned", t.DB.txns.some(x => x.ref === "R1"), true);
  const t0 = Date.now(); t.parsePhonePe([Array.from({ length: 20000 }, (_, i) => ({ str: "Debit INR " + "1,".repeat(50), x: i % 7 * 80, y: 9000 - i, w: 40, h: 10 }))]); chk("a hostile file can't hang it", Date.now() - t0 < 3000, true);
}
console.log("=== Updates ===");
{
  localStorage.removeItem("pennylog-news-seen"); t.setDB({ goals:{}, recurring:[], txns:[] });
  chk("a new user doesn't see what's new", t.newsCard(), "");
  t.setDB({ goals:{}, recurring:[], txns:[ tx("expense",5,"Food","2026-10-01") ] });
  const seen = t.newsCard().includes("closeNews()"); t.closeNews();
  chk("what's new shows once after an update", [seen, t.newsCard()], [true, ""]);
  els.updateBar = { className:"", innerHTML:"" }; t.UPDATE.ready = true; t.drawUpdateBar(); const on = els.updateBar.innerHTML.includes("Update now");
  t.ACTIONS.updateLater(); chk("the update message shows, and Later hides it", [on, els.updateBar.innerHTML], [true, ""]);
  t.UPDATE.ready = false; delete els.updateBar;
}
console.log("=== Sharing ===");
{
  const page = fs.readFileSync(path.join(SITE, "index.html"), "utf8"), site = (page.match(/rel="canonical" href="([^"]+)"/) || [])[1], img = (page.match(/og:image" content="([^"]+)"/) || [])[1];
  chk("the link preview image has a full address and exists", [/^https:/.test(img), img.startsWith(site), fs.existsSync(path.join(SITE, img.slice(site.length)))], [true, true, true]);
  chk("robots.txt and the sitemap point to the same site", [fs.readFileSync(path.join(SITE, "robots.txt"), "utf8").includes(site + "sitemap.xml"), fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8").includes("<loc>" + site + "</loc>")], [true, true]);
}
console.log("=== Security policy ===");
{
  const src = APP, html = HTML, sw = fs.readFileSync(path.join(SITE, "sw.js"), "utf8");
  chk("every script on the page is also kept for offline use", SCRIPTS.filter(f => !sw.includes('"' + f.slice(3, -3) + '"')), []);
  chk("no inline event code anywhere (the policy would block it)", [/\son[a-z]+=\\?["'`]/.test(src), /\son[a-z]+=/.test(html), /<script>/.test(html)], [false, false, false]);
  const used = new Set(); for (const m of src.matchAll(/data-(?:click|change|input|submit)="([^"]*)/g)) for (const n of m[1].replace(/\$\{.*?(\}|$)/g, "").matchAll(/([A-Za-z]\w*)\(/g)) used.add(n[1]);
  chk("every action used in a page is on the allowed list", [...used].filter(n => typeof t.ACTIONS[n] !== "function"), []);
  let got = []; t.ACTIONS.probe = (...a) => got.push(a); const quiet = console.error; console.error = () => {};
  t.runAction("probe('a-1', 2, this.value); probe(this.checked)", { value: "v", checked: true });
  chk("arguments arrive as plain values", got, [["a-1", 2, "v"], [true]]);
  got = []; t.runAction("probe(1);alert(1)", {}); t.runAction("constructor('x')", {}); t.runAction("probe(1)+x", {});
  chk("anything else is refused, and nothing in it runs", got, []); console.error = quiet; delete t.ACTIONS.probe;
}

console.log("\n" + passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
})();
