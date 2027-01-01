// What buttons do: every open, close, submit, export and restore.

/* ==================== actions ==================== */
function openMobileMenu() { UI.mobileMenuOpen = true; renderDrawerOnly(); }
function closeMobileMenu() { UI.mobileMenuOpen = false; renderDrawerOnly(); }
function renderDrawerOnly() {
  const backdrop = document.querySelector(".drawer-backdrop");
  const drawer = document.querySelector(".drawer");
  if (backdrop) backdrop.classList.toggle("open", UI.mobileMenuOpen);
  if (drawer) drawer.classList.toggle("open", UI.mobileMenuOpen);
  const menuBtn = document.querySelector(".navitem[aria-expanded]");
  if (menuBtn) menuBtn.setAttribute("aria-expanded", String(UI.mobileMenuOpen));
  if (UI.mobileMenuOpen) focusEl(drawer && drawer.querySelector("button")); else if (drawer && drawer.contains(document.activeElement)) focusEl(menuBtn);
  syncHistory();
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
function setTab(t) {
  if (t === "loans" && UI.tab !== "loans" && UI.loanView !== "people" && !openLoans().length && openLends().length) UI.loanView = "owed"; // open on the side that has something
  UI.tab = t; UI.rowLimit = ROW_STEP; render(); window.scrollTo(0, 0); }
function setListScope(k) { UI.listScope = k; UI.rowLimit = ROW_STEP; render(); }
function setHistFilter(k) { UI.histFilter = k; UI.rowLimit = ROW_STEP; render(); }
function openForm(type, presetId) {
  UI.formType = type; UI.editingId = null; UI.formSource = "income"; UI.formKind = ""; UI.kindTouched = false; SPLIT = newSplit(); PARTS = newParts();
  UI.formAccount = acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount;
  UI.formMore = false; UI.catTouched = false; UI.catsAll = false;
  UI.showForm = true; render();
  suggestKind();
  if (presetId) { applyPreset(presetId); focusEl(document.getElementById("sheetAdd")); }
}
function openEdit(id) {
  const t = DB.txns.find(x=>x.id===id);
  if (!t) return;
  if (t.type === "transfer") { openTransfer(id); return; }
  UI.formType = t.type; UI.editingId = id; UI.formSource = t.source === "external" ? "external" : "income";
  UI.formKind = (t.kind === "need" || t.kind === "want") ? t.kind : ""; UI.kindTouched = true;
  UI.formAccount = resolveAcct(t.account);
  UI.formMore = true; UI.catTouched = true; UI.catsAll = false; UI.quickMode = false;
  UI.showForm = true; render();
}
function closeSheet() { UI.showForm = false; UI.editingId = null; UI.quickMode = false; render(); }
// Rebuilds the parts of the sheet that depend on the type, without touching what you've typed
function refreshSheetExtras() {
  const t = UI.formType;
  document.getElementById("sourceWrap").innerHTML = sourceBlock(t);
  document.getElementById("accountWrap").innerHTML = accountBlock(t);
  document.getElementById("presetWrap").innerHTML = presetBlock(t);
  readSplitRows(); drawSplit();
  readParts(); drawParts();
  refreshKind();
}
function onAmountInput() { showSum(); updateSplitPreview(); updateParts(); }
function onCategoryChange() { suggestKind(); updateParts(); }
function setSheetType(t) {
  UI.formType = t; UI.catTouched = false; UI.catsAll = false;
  const sel = document.getElementById("fCategory"), meta = TYPE_META[t];
  sel.innerHTML = catOptions(t, "", UI.editingId); // editing keeps a choice, so the first category is picked
  document.querySelectorAll("#typeButtons [data-type]").forEach(btn => {
    const on = btn.getAttribute("data-type") === t;
    btn.setAttribute("aria-pressed", String(on)); btn.classList.toggle("on", on);
    btn.style.background = on ? meta.tint : ""; btn.style.color = on ? meta.color : "";
  });
  const add = document.getElementById("sheetAdd"); if (add) { add.style.background = meta.color; if (!UI.editingId) add.textContent = "Add " + meta.label.toLowerCase(); }
  UI.formSource = "income";
  UI.formKind = ""; UI.kindTouched = false;
  refreshSheetExtras(); drawTiles(); drawSummary();
  suggestKind(); onNoteInput();
}
function setSheetSource(s) {
  UI.formSource = s;
  document.querySelectorAll("#sourceButtons button").forEach((btn, i) => {
    btn.className = "srcbtn " + (i===0 ? (s==="income"?"on-income":"") : (s==="external"?"on-external":""));
    btn.setAttribute("aria-pressed", String((i===0) === (s==="income")));
  });
  document.getElementById("sourceHint").textContent = s === "external"
    ? "Your total stays the same. Use this for money that was never in your accounts here."
    : "Your total goes down, because the money moves out of your account into savings.";
  document.getElementById("accountWrap").innerHTML = accountBlock(UI.formType); drawSummary();
}
// One-tap quick fill from a saved preset
function applyPreset(id) {
  const p = DB.goals.presets.find(x => x.id === id);
  if (p) fillSheet(p);
}
function fillSheet(p) { // p: { type, category, amount, label, kind? }
  if (UI.formType !== p.type) setSheetType(p.type);
  const amt = document.getElementById("fAmount"); if (amt) amt.value = p.amount;
  const note = document.getElementById("fNote"); if (note) note.value = p.label;
  const sel = document.getElementById("fCategory");
  if (sel) {
    if (!Array.from(sel.options || []).some(o => o.value === p.category)) sel.insertAdjacentHTML("beforeend", `<option value="${esc(p.category)}">${esc(p.category)}</option>`);
    sel.value = p.category; UI.catTouched = true; drawTiles();
  }
  if (p.type === "expense") {
    if (p.kind === "need" || p.kind === "want") { UI.formKind = p.kind; UI.kindTouched = true; refreshKind(); }
    else { UI.kindTouched = false; suggestKind(); }
  }
  onAmountInput();
}
function submitSheet() {
  const amount = readAmount();
  const category = document.getElementById("fCategory").value;
  const date = document.getElementById("fDate").value;
  const note = document.getElementById("fNote").value.trim();
  const err = document.getElementById("fError");
  if (!amount || amount<=0) { err.textContent = isNaN(amount) ? "That amount isn't a number PennyLog can read." : "Enter an amount greater than 0."; err.style.display="block"; focusEl(document.getElementById("fAmount")); return; }
  if (!category) { err.textContent = "Pick a category."; err.style.display="block"; return; }
  if (!date) { err.textContent = "Pick a date."; err.style.display="block"; return; }
  let split = null, parts = null;
  if (UI.formType === "expense" && PARTS.on && !UI.editingId) {
    readParts(); parts = partsPlan(amount, category, PARTS.rows);
    if (parts.error) { err.textContent = parts.error; err.style.display = "block"; return; }
  }
  if (UI.formType === "expense" && SPLIT.on && !UI.editingId) {
    readSplitRows(); split = splitPlan(amount, SPLIT.mode, SPLIT.rows);
    if (split.error) { err.textContent = split.error; err.style.display = "block"; return; }
  }
  if (UI.formType === "withdrawal") {
    const available = netSavedFor(category, UI.editingId);
    if (amount > available) { err.textContent = `You've only got ${fmtINR(available)} net saved in this category.`; err.style.display="block"; return; }
  }
  const entry = { type: UI.formType, amount, category, date, note };
  if (UI.formType === "saving") entry.source = UI.formSource;
  if (UI.formType === "expense" && (UI.formKind === "need" || UI.formKind === "want")) entry.kind = UI.formKind;
  else if (UI.editingId && UI.formType === "expense") entry.kind = ""; // clears an old tag when editing
  if (sheetNeedsAccount(UI.formType)) {
    entry.account = resolveAcct(UI.formAccount);
    if (UI.formType === "expense" || UI.formType === "saving") {
      const warn = overdrawMessage(entry.account, amount, UI.editingId);
      if (warn && !confirm(warn + " Add it anyway?")) return;
    }
    UI.lastAccount = entry.account;
  }
  const before = entry.type === "expense" ? budgetLevels(category) : null;
  const others = parts ? parts.parts.slice(1).map(p => [p.category, { ...budgetLevels(p.category), all: null }]) : []; // the total budget is mentioned once
  const snap = takeSnap(), editing = !!UI.editingId;
  if (split) saveSplit(entry, split);
  else if (parts) saveParts(entry, parts);
  else if (UI.editingId) updateTxn(UI.editingId, entry);
  else addTxn(entry);
  UI.showForm = false; UI.editingId = null; UI.quickMode = false;
  render();
  const notice = [before ? budgetNotice(category, before) : "", ...others.map(([c, b]) => budgetNotice(c, b))].filter(Boolean).join(" ");
  if (split) showToast("Split saved. Your share " + fmtExact(split.own) + ", " + fmtExact(split.owed) + " owed to you." + (notice ? " " + notice : ""), snap);
  else if (parts) showToast("Saved as " + parts.parts.length + " parts." + (notice ? " " + notice : ""), snap);
  else showToast((editing ? "Changes saved" : (entry.type === "saving" ? "Saved " : "Added ") + fmtExact(amount) + " \u00b7 " + category) + (notice ? ". " + notice : ""), snap);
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
  const entry = { type: "transfer", amount, category: "Transfer", from, to, date, note }, snap = takeSnap(), editing = !!UI.editingTransferId;
  if (UI.editingTransferId) updateTxn(UI.editingTransferId, entry); else addTxn(entry);
  UI.lastAccount = to;
  UI.showTransfer = false; UI.editingTransferId = null; render();
  showToast(editing ? "Changes saved" : "Moved " + fmtExact(amount) + " to " + acctName(to), snap);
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
  a.name = name; saveDB(); renderSettled();
}
// Typing your real balance adjusts the account's starting balance so everything lines up
function setAccountBalance(id, value) {
  const a = acctById(id); const v = Number(value);
  if (!a || value === "" || isNaN(v)) { render(); return; }
  a.opening = round2((a.opening || 0) + (v - accountBalances()[id]));
  saveDB(); renderSettled();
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
  target.opening = round2((target.opening || 0) + (a.opening || 0));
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
  saveDB(); renderSettled();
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
  if (!label) { err.textContent = "Give the shortcut a name."; err.style.display = "block"; return; }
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
  if (!date) { err.textContent = "Pick a date."; err.style.display="block"; return; }
  const available = netSavedFor(category);
  if (amount > available) { err.textContent = `You've only got ${fmtINR(available)} net saved in this category.`; err.style.display="block"; return; }
  const snap = takeSnap();
  addTxn({ type: "withdrawal", amount, category, date, note, account: document.getElementById("wAccount").value });
  UI.showWithdraw = false;
  render(); showToast("Took " + fmtExact(amount) + " from " + category, snap);
}

function saveSalary() {
  const v = Number(document.getElementById("salaryInput").value) || 0;
  saveGoalsPatch({ monthlySalary: v });
  render();
}
function logSalaryThisMonth() {
  const amt = Number(document.getElementById("salaryInput").value) || DB.goals.monthlySalary || 0;
  if (amt<=0) return;
  const snap = takeSnap();
  addTxn({ type:"income", amount:amt, category:"Salary", date:todayIso(), note:"Monthly salary", account: DB.goals.defaultAccount });
  render(); showToast("Added " + fmtExact(amt) + " \u00b7 Salary", snap);
}

function onBudgetChange(ci, val) {
  const cat = expenseCategories()[ci]; if (!cat) return;
  const budgets = { ...(DB.goals.monthlyBudgets||{}) };
  budgets[cat] = Number(val)||0;
  saveGoalsPatch({ monthlyBudgets: budgets });
  renderSettled();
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
  saveDB(); renderSettled();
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
  DB.goals.presets.forEach(p => { if (p.type==="saving" && p.category === old) p.category = name; });
  g.name = name;
  saveDB(); renderSettled();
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
  const stats = computeStats(), snap = takeSnap(); logRecurring(id, stats.thisMonth); render();
  if (item) showToast((item.type === "income" ? "Received " : "Paid ") + fmtExact(item.amount) + " \u00b7 " + (item.note || item.category), snap);
}

// Not paying it this month: it stops showing as due and no longer lowers safe-to-spend
function skipRecurring(id) {
  const r = DB.recurring.find(x => x.id === id), month = todayIso().slice(0, 7);
  if (!r || !recPending(r, month)) return;
  const snap = takeSnap();
  r.skippedMonths = (r.skippedMonths || []).concat(month);
  saveDB(); showToast(r.category + " skipped for this month", snap); render();
}
function unskipRecurring(id) {
  const r = DB.recurring.find(x => x.id === id), month = todayIso().slice(0, 7);
  if (!r || !recSkipped(r, month)) return;
  r.skippedMonths = r.skippedMonths.filter(m => m !== month);
  saveDB(); render();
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
  const snap = takeSnap();
  const loan = { id: uid(), dir, lender, principal: amount, date, rate: monthly ? rate : 0, note, status: "open", closedDate: null };
  DB.goals.loans.unshift(loan);
  if (account) { DB.txns.unshift({ id: uid(), type: dir === "lend" ? "lend" : "borrow", amount, category: "Loan", date, loanId: loan.id, account, note: lender }); UI.lastAccount = account; }
  UI.showLoanForm = false; UI.loanView = dir === "lend" ? "owed" : "owe";
  saveDB(); render(); showToast((dir === "lend" ? "Lent " : "Borrowed ") + fmtExact(amount) + (dir === "lend" ? " to " : " from ") + lender, snap);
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
  const snap = takeSnap();
  if (principalAmt > 0) DB.txns.unshift({ id: uid(), type: lend ? "collect" : "repay", amount: principalAmt, category: lend ? "Loan collected" : "Loan repayment", date, loanId: loan.id, account, note: loan.lender });
  if (interestAmt > 0) DB.txns.unshift({ id: uid(), type: lend ? "income" : "expense", amount: interestAmt, category: lend ? "Interest" : LOAN_INTEREST_CATEGORY, date, loanId: loan.id, account, note: (lend ? "Interest from " : "Interest \u00b7 ") + loan.lender });
  if (p.mode === "close") {
    loan.waived = Math.max(0, round2(s.interestDue - interestAmt));
    loan.status = "closed"; loan.closedDate = date;
  } else refreshLoanStatus(loan);
  UI.lastAccount = account; UI.loanPay = null;
  saveDB(); render(); showToast(loan.status === "closed" ? loan.lender + ": all settled" : "Payment saved", snap);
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
  if (!Number.isInteger(day) || day<1 || day>31) { err.textContent="Day should be between 1 and 31."; err.style.display="block"; return; }
  const entry = { type: UI.recFormType||"expense", amount, category, day, note };
  if (entry.type === "saving") entry.source = UI.recSource || "income";
  const ra = document.getElementById("recAccount"); if (ra) entry.account = ra.value;
  const rk = document.getElementById("recKind"); entry.kind = (entry.type === "expense" && rk && (rk.value === "need" || rk.value === "want")) ? rk.value : "";
  const existing = UI.editingRecId ? DB.recurring.find(r => r.id === UI.editingRecId) : null;
  const auto = document.getElementById("recAuto"); entry.autoLog = !!(auto && auto.checked);
  if (entry.autoLog && !(existing && existing.autoLog)) entry.autoFrom = todayIso(); // never logs anything due before the switch was turned on
  if (existing) {
    ["source", "account"].forEach(k => { delete existing[k]; }); // drop fields the new type may not use
    Object.assign(existing, entry); saveDB();
  } else addRecurring(entry);
  UI.recurringOpen = false; UI.editingRecId = null;
  showToast(existing ? "Changes saved" : "Added to your monthly list");
  runAutoLog(); // an automatic item that is due today logs right away
  render();
}

function exportCsv() {
  const header = "date,type,category,amount,source,account,note,kind";
  // A leading = + - @ would run as a formula in Excel or Sheets, so those cells get a ' in front
  const q = (v) => { const x = String(v == null ? "" : v); return `"${(/^[=+\-@\t\r]/.test(x) ? "'" + x : x).replace(/"/g, '""')}"`; };
  const rows = DB.txns.map(t => {
    const acct = t.type === "transfer" ? acctName(t.from) + " -> " + acctName(t.to) : (accountEffects(t).length ? acctName(t.account) : "");
    return [t.date, t.type, q(t.category), t.amount, t.source || "", q(acct), q(t.note), t.type === "expense" && (t.kind === "need" || t.kind === "want") ? t.kind : ""].join(",");
  });
  const csv = [header, ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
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
// Returns { ok, message, count }; replaces the current data only when the file looks right
function restoreFromText(text) {
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { return { ok: false, message: "That file isn't a valid PennyLog backup." }; }
  const d = parsed && parsed.data ? parsed.data : parsed;
  if (!d || !Array.isArray(d.txns) || typeof d.goals !== "object" || d.goals === null) return { ok: false, message: "That file isn't a valid PennyLog backup." };
  const bad = d.txns.find(t => !t || typeof t.id !== "string" || !VALID_TYPES.includes(t.type) || t.amount === null || t.amount === "" || !isFinite(t.amount) || !isIsoDate(t.date));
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
    const snap = takeSnap();
    const r = restoreFromText(String(reader.result));
    alert(r.ok ? `${r.message} ${r.count} entries loaded.` : r.message);
    input.value = ""; render();
    if (r.ok) showToast("Backup restored", snap);
  };
  reader.readAsText(f);
}
// Like Android's "Clear app data": sign out and wipe everything stored on THIS device (cloud data is untouched)
async function resetThisDevice() {
  const unsynced = SYNC.dirty ? "\n\nSome recent changes may not have synced yet and would be lost." : "";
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
  closeEverything();
  saveDB(); render();
}
