// Draws the page, connects buttons to actions, starts the app.

/* ==================== master render ==================== */
let shownTab = null;
function render() {
  renderLater = false; SETTLE = null;
  const focus = captureFocus();
  RC = {}; // results shared while this one page is being built
  const sheets = document.querySelectorAll(".sheet").length;
  try { renderPage(); }
  catch (e) {
    if (window.PENNYLOG_TEST) throw e;
    console.error(e);
    document.getElementById("root").innerHTML = `<div class="auth-wrap"><div class="card" style="max-width:380px">${sectionLabel("Something went wrong")}
      <p class="muted" style="margin:0 0 12px">PennyLog couldn't draw this page. Your data is still saved. Download a backup, then try again.</p>
      <button class="btn-primary" style="margin-bottom:8px" data-click="exportBackup()">Download backup</button>
      <button class="btn-ghost" style="width:100%;margin-bottom:8px" data-click="goHome()">Go to Home</button>
      <button class="btn-ghost" style="width:100%" data-click="resetThisDevice()">Reset this device</button></div></div>`;
  } finally { RC = null; }
  // Movement only when something really opens, not on every redraw
  const now = document.querySelectorAll(".sheet-backdrop");
  if (now.length > sheets) now[now.length - 1].classList.add("enter");
  if (shownTab !== UI.tab) { const c = document.querySelector(".content"); if (c) { c.classList.add("enter"); shownTab = UI.tab; } }
  restoreFocus(focus);
  syncHistory();
  openShortcut();
}
function goHome() { closeEverything(); render(); }
function viewFirstLoad() {
  return `<div class="auth-wrap"><div style="text-align:center;max-width:320px"><p class="muted">${AUTH.slow ? "Can't reach your ledger. Check your internet connection; it opens by itself once you're back online." : "Opening your ledger\u2026"}</p>
    ${AUTH.slow ? `<button class="btn-ghost" data-click="doSignOut()">Sign out</button>` : ""}</div></div>`;
}
function renderPage() {
  if (!AUTH.ready) {
    document.getElementById("root").innerHTML = `<div class="auth-wrap"><p class="muted">Loading…</p></div>`;
    return;
  }
  if (!AUTH.user) {
    document.getElementById("root").innerHTML = viewAuth();
    return;
  }

  // A device with no saved copy waits for the cloud, so nobody starts typing into an empty ledger
  if (window.__fb && !AUTH.hasLocal && !SYNC.loaded) { document.getElementById("root").innerHTML = viewFirstLoad(); return; }

  if (LOCK.mode === "unlock") { document.getElementById("root").innerHTML = viewLockScreen(); return; }

  const stats = computeStats();
  const tabs = [
    ["home","home","Home"],
    ["expenses","expense","Spending"],
    ["history","history","History"],
    ["income","income","Income"],
    ["savings","savings","Savings"],
    ["loans","rupee","Lend & borrow"],
    ["bills","repeat","Monthly bills"],
    ["goals","goals","Budgets & goals"],
    ["settings","settings","Settings"],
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
  else if (UI.tab==="bills") body = viewRecurring(stats.thisMonth);
  else if (UI.tab==="categories") body = backLink("settings", "Settings") + viewCategoriesCard();
  else if (UI.tab==="shortcuts") body = backLink("settings", "Settings") + viewPresetsCard();
  else body = viewSettings();

  // Phone menu: the three everyday places, a big add button, and More (opens the side menu) for the rest
  const here = PARENT[UI.tab] || UI.tab, addType = here === "income" ? "income" : here === "savings" ? "saving" : "expense";
  const navItem = ([k,ic,label]) => `<button class="navitem ${here===k?'active':''}" ${here===k?'aria-current="page"':''} data-click="setTab('${k}')">${icon(ic,21)}<span>${label}</span></button>`;
  const byKey = (k) => tabs.find(t => t[0] === k), inBar = ["home","expenses","history"];
  const navHtml = navItem(byKey("home")) + navItem(byKey("expenses"))
    + `<button class="nav-add" data-click="openForm('${addType}')" aria-label="Add ${addType}">${icon("plus",24)}</button>`
    + navItem(byKey("history"))
    + `<button class="navitem ${inBar.includes(here)?'':'active'}" data-click="openMobileMenu()" aria-label="More pages" aria-expanded="${!!UI.mobileMenuOpen}">${icon("menu",21)}<span>More</span></button>`;
  const sidebarHtml = tabs.map(([k,ic,label]) => `<button class="sidebar-item ${here===k?'active':''}" ${here===k?'aria-current="page"':''} data-click="setTab('${k}')">${icon(ic,18)}<span>${label}</span></button>`).join("");
  const drawerNavHtml = tabs.filter(t => !inBar.includes(t[0])).map(([k,ic,label]) => `<button class="sidebar-item ${here===k?'active':''}" ${here===k?'aria-current="page"':''} data-click="closeMobileMenu(); setTab('${k}');">${icon(ic,18)}<span>${label}</span></button>`).join("");


  const sync = `<div class="sync-chip"><span class="sync-dot" style="background:${syncColor()}"></span>${esc(syncLabel())}</div>`;
  const known = balanceKnown(), TITLES = { review: "Year in review", categories: "Categories", shortcuts: "Shortcuts" };
  const cover = UI.tab === "home" ? `<div class="cover">
        <div class="cover-top">
          <div>
            <p class="cover-label" role="heading" aria-level="1">${known ? "Total money" : "Spent this month"}</p>
            <p class="cover-amt">${fmtINR(known ? stats.cashInHand : stats.monthExpenseReal)}</p>
            ${sync}
          </div>
          ${sparkline(stats.days)}
        </div>
        ${known ? `<div class="cover-sub">
          <p><span class="l">Safe to spend a day</span><span class="v" style="color:#8FCBA6">${fmtINR(safeToSpend(stats).perDay)}</span></p>
          <p><span class="l">Spent this month</span><span class="v">${fmtINR(stats.monthExpenseReal)}</span></p>
        </div>` : ""}
      </div>` : `<div class="cover slim">
        <div style="min-width:0"><p class="cover-title" role="heading" aria-level="1">${TITLES[UI.tab] || byKey(UI.tab)[2]}</p>${sync}</div>
        <div class="cover-side">${known ? `<p class="cover-label">Total money</p><p class="cover-amt">${fmtINR(stats.cashInHand)}</p>` : ""}</div>
      </div>`;
  const appHtml = `
    <div class="app">
      ${cover}
      <div class="content tab-${UI.tab}" role="main" tabindex="-1">${body}<div style="height:10px"></div></div>
      <div class="navbar" role="navigation" aria-label="Main">${navHtml}</div>
    </div>`;

  document.getElementById("root").innerHTML = `
    <div class="shell with-sidebar">
      <div class="sidebar desktop-sidebar">
        <div class="sidebar-brand"><img src="icons/icon-192.png" alt="PennyLog"/><span class="name">PennyLog</span></div>
        <button class="btn-primary sidebar-add" data-click="openForm('${addType}')">${icon("plus",17)} Add ${addType}</button>
        <div class="sidebar-nav" role="navigation" aria-label="Main">${sidebarHtml}</div>
        <div class="sidebar-foot">
          <p style="margin:0 0 8px;word-break:break-all">${esc(AUTH.user.email)}</p>
        </div>
      </div>
      <div class="app-col">${appHtml}</div>
    </div>
    <div class="drawer-backdrop ${UI.mobileMenuOpen?'open':''}" data-click="closeMobileMenu()"></div>
    <div class="drawer ${UI.mobileMenuOpen?'open':''}">
      <div class="sidebar-brand"><img src="icons/icon-192.png" alt="PennyLog"/><span class="name">PennyLog</span></div>
      <div class="sidebar-nav" role="navigation" aria-label="Main">${drawerNavHtml}</div>
      <div class="sidebar-foot">
        <p style="margin:0 0 8px;word-break:break-all">${esc(AUTH.user.email)}</p>
      </div>
    </div>
    ${UI.showForm ? viewSheet() : ""}
    ${UI.showWithdraw ? viewWithdrawSheet() : ""}
    ${UI.showTransfer ? viewTransferSheet() : ""}
    ${UI.showAccounts ? viewAccountsSheet() : ""}
    ${UI.checkAcct ? viewBalanceCheckSheet() : ""}
    ${UI.showLoanForm ? viewLoanSheet() : ""}
    ${UI.loanPay ? viewLoanPaySheet() : ""}
    ${CSV ? viewCsvSheet() : ""}
    ${LOCK.mode ? viewLockScreen() : ""}
  `;
  setupSwipeGestures();
}

/* ==================== page events ====================
   Buttons and fields say what they do in a data attribute, e.g. data-click="openEdit('id')". The security policy
   (vercel.json) blocks code written inside HTML tags, so even if someone smuggled HTML into the page it could not run.
   Only the functions listed here can be called, and only with plain values: 'text', a number, this, this.value, this.checked.
   An empty data-click="" stops the click there (used on sheets, so a tap inside doesn't reach the backdrop). */
const ACTIONS = {
  csvCatSet, csvAcctSet, csvShowMore, pdfUnlock,
  resendConfirmation,
  rememberFold, showCategory, showDay, toggleHistPanel, toggleBudgetAll, askForMoney, showLoan,
  addToSum, pickCategory, showAllCats, onNoteInput, drawSummary, toggleDetails, toggleMoveRow, switchTo, showQuick, saveStart, skipStart, showStart,
  updateNow, updateLater, checkUpdateTapped, closeNews, openQuickAdd,
  applyQuick, deletePurchase, openBalanceCheck, closeBalanceCheck, updateBalanceGap, submitBalanceCheck, toggleParts, updateParts, addPart, removePart, onAmountInput, onCategoryChange,
  addAccount, addCategory, addSplitPerson, applyFrequent, applyPreset, changePin, clearAllData, clearHistFilters, closeAccounts, 
  closeGoalForm, closeLoanForm, closeLoanPay, closeMobileMenu, closePresetForm, closeRecurringForm, closeSheet, closeTransfer, closeWithdraw, 
  csvCancel, csvHeaderRowSet, csvImportDo, csvMapSet, csvOptSet, csvToggle, deleteAccount, deleteCategory, deleteGoal, deleteLoan, 
  deleteMyAccount, deletePreset, deleteTransfer, doDeleteRecurring, doDeleteTxn, doForgotPassword, doGoogleSignIn, doLogRecurring, doSignOut, 
  doUndo, editPreset, editRecurring, exportBackup, exportCsv, goHome, lockNow, logSalaryThisMonth, makeDefaultAccount, 
  onBudgetChange, onCsvInput, onHistFilter, onLoanTypeChange, onOverallBudgetChange, onRestoreFile, openAccounts, openEdit, openForm, 
  openGoalForm, openLoanForm, openLoanPay, openMobileMenu, openPresetForm, openRecurringForm, openReview, openTransfer, openWithdraw, 
  pickFile, pinBack, pinCancel, pinForgot, pinPress, printStatement, refreshPresetCats, removePin, removeSplitPerson, renameAccount, 
  renameCategory, renameGoal, resetThisDevice, saveSalary, setAccountBalance, setAccountCredit, setAutoLock, setCatTab, 
  setFormAccount, setFormKind, setGoalField, setHistFilter, setKind, setListScope, setLoanView, setRecFormType, setRecSource, setReviewYear, 
  setSheetSource, setSheetType, setSplitMode, setTab, setTheme, showMoreRows, skipRecurring, startSetPin, submitAuth, submitGoal, submitLoan, 
  submitLoanPay, submitPreset, submitRecurring, submitSheet, submitTransfer, submitWithdraw, suggestKind, toggleAuthMode, toggleLoanActivity, 
  togglePerson, togglePwVisible, toggleSplit, undoLoanTxn, unskipRecurring, updateCloseTotal, updateLoanPreview, updateSplitPreview
};
function runAction(code, el) {
  const call = /\s*(\w+)\(((?:'[^']*'|[^'()])*)\)\s*;?\s*/y;
  const calls = [];
  while (call.lastIndex < code.length) {
    const m = call.exec(code);
    if (!m || !Object.prototype.hasOwnProperty.call(ACTIONS, m[1])) { console.error("Unknown action: " + code); return; }
    calls.push(m);
  }
  calls.forEach(m => {
    const args = (m[2].match(/'[^']*'|this\.value|this\.checked|this|-?\d+(?:\.\d+)?/g) || []).map(a =>
      a[0] === "'" ? a.slice(1, -1) : a === "this" ? el : a === "this.value" ? el.value : a === "this.checked" ? el.checked : Number(a));
    ACTIONS[m[1]](...args);
  });
}
["click", "change", "input", "submit"].forEach(type => document.addEventListener(type, (e) => {
  const el = e.target && e.target.closest && e.target.closest("[data-" + type + "]");
  if (!el) return;
  if (type === "submit") e.preventDefault();
  runAction(el.getAttribute("data-" + type), el);
}));
function setFormAccount(v) { UI.formAccount = v; }
function pickFile(id) { document.getElementById(id).click(); }
function onCsvInput(el) { onCsvFile(el.files[0]); el.value = ""; }

/* ==================== init ==================== */
applyTheme();
if (window.addEventListener) window.addEventListener("afterprint", () => { const a = document.getElementById("printArea"); if (a) a.innerHTML = ""; });
render();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
