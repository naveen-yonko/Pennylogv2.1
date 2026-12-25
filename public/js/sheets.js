// Pop-up forms: add/edit, transfer, accounts, withdraw.

/* ==================== add/edit sheet ==================== */
function accountOptions(selected) {
  const bal = accountBalances();
  return DB.goals.accounts.map(a => `<option value="${esc(a.id)}" ${a.id===selected?"selected":""}>${esc(a.name)} \u2014 ${fmtINR(bal[a.id])}</option>`).join("");
}
function sheetNeedsAccount(type) { return type === "income" || type === "expense" || type === "withdrawal" || (type === "saving" && UI.formSource !== "external"); }
function accountBlock(type) {
  if (!sheetNeedsAccount(type)) return "";
  return `<div><label class="fl" for="fAccount">${type === "income" || type === "withdrawal" ? "Received in" : "Paid from"}</label><select id="fAccount" data-change="setFormAccount(this.value)">${accountOptions(UI.formAccount)}</select></div>`;
}
function sourceBlock(type) {
  if (type !== "saving") return "";
  return `<div>
    <label class="fl" id="sourceLabel">Where did this money come from?</label>
    <div class="flex-gap" id="sourceButtons" role="group" aria-labelledby="sourceLabel">
      <button type="button" class="srcbtn ${UI.formSource!=='external'?'on-income':''}" aria-pressed="${UI.formSource!=='external'}" data-click="setSheetSource('income')">From cash in hand</button>
      <button type="button" class="srcbtn ${UI.formSource==='external'?'on-external':''}" aria-pressed="${UI.formSource==='external'}" data-click="setSheetSource('external')">Outside income</button>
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
  return `<div><label class="fl" id="presetsLabel">Quick fill</label><div class="chips" role="group" aria-labelledby="presetsLabel" style="margin:0">${list.map(p => `<button type="button" class="chip" data-click="applyPreset('${p.id}')">${esc(p.label)} ${fmtINR(p.amount)}</button>`).join("")}</div></div>`;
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
    return `<button class="tabbtn ${on?'on':''}" aria-pressed="${on}" style="${on?`background:${m.tint};color:${m.color}`:''}" data-click="setSheetType('${t}')">${m.label}</button>`;
  }).join("");

  return `<div class="sheet-backdrop" data-click="closeSheet()">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shEntry" tabindex="-1" data-enter data-click="">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <p id="shEntry" style="font-size:16px;font-weight:700;margin:0">${editingTxn?"Edit entry":"Add entry"}</p>
        <button data-click="closeSheet()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      ${type === "withdrawal" ? "" : `<div class="flex-gap" style="margin-bottom:14px" id="typeButtons" role="group" aria-label="Entry type">${typeButtons}</div>`}
      <div style="display:flex;flex-direction:column;gap:12px">
        ${quickBlock()}
        <div id="presetWrap">${presetBlock(type)}</div>
        <div id="freqWrap">${freqBlock(type)}</div>
        <div><label class="fl" for="fAmount">Amount (\u20B9)</label><input id="fAmount" type="number" min="0" step="1" placeholder="0" value="${amt}" data-input="onAmountInput()"/></div>
        <div><label class="fl" for="fCategory">Category</label><select id="fCategory" data-change="onCategoryChange()">${cats.map(c=>`<option value="${esc(c)}" ${editingTxn&&editingTxn.category===c?'selected':''}>${esc(c)}</option>`).join("")}</select></div>
        <div id="kindWrap">${kindBlock(type)}</div>
        <div id="sourceWrap">${sourceBlock(type)}</div>
        <div id="accountWrap">${accountBlock(type)}</div>
        <div><label class="fl" for="fDate">Date</label><input id="fDate" type="date" value="${date}"/></div>
        <div><label class="fl" for="fNote">Note (optional)</label><input id="fNote" type="text" placeholder="e.g. groceries, monthly SIP" value="${esc(note)}"/></div>
        <div id="splitWrap">${splitBlock(type)}</div>
        <div id="partsWrap">${partsBlock(type)}</div>
        <p id="fError" role="alert" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:18px">
        ${editingTxn
          ? `<button data-click="doDeleteTxn()" aria-label="Delete" class="btn-ghost" style="width:46px;flex:0 0 auto;color:var(--danger);display:flex;align-items:center;justify-content:center">${icon('trash',16)}</button>`
          : `<button data-click="closeSheet()" class="btn-ghost" style="flex:1">Cancel</button>`}
        <button data-click="submitSheet()" class="btn-primary" style="flex:1;background:${meta.color}">${editingTxn?"Save changes":`Add ${meta.label.toLowerCase()}`}</button>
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
  return `<div class="sheet-backdrop" data-click="closeTransfer()">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shTransfer" tabindex="-1" data-enter data-click="">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <p id="shTransfer" style="font-size:16px;font-weight:700;margin:0">${t ? "Edit transfer" : "Transfer between accounts"}</p>
        <button data-click="closeTransfer()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <p class="muted" style="margin:0 0 16px">Moves money between your own accounts, like withdrawing cash from the bank. Your total cash in hand stays the same.</p>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="flex-gap">
          <div style="flex:1"><label class="fl" for="tFrom">From</label><select id="tFrom">${accountOptions(from)}</select></div>
          <div style="flex:1"><label class="fl" for="tTo">To</label><select id="tTo">${accountOptions(to)}</select></div>
        </div>
        <div><label class="fl" for="tAmount">Amount (\u20B9)</label><input id="tAmount" type="number" min="0" step="1" placeholder="0" value="${t ? t.amount : ""}"/></div>
        <div><label class="fl" for="tDate">Date</label><input id="tDate" type="date" value="${t ? t.date : todayIso()}"/></div>
        <div><label class="fl" for="tNote">Note (optional)</label><input id="tNote" type="text" placeholder="e.g. ATM withdrawal" value="${t ? esc(t.note||"") : ""}"/></div>
        <p id="tError" role="alert" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:18px">
        ${t ? `<button data-click="deleteTransfer()" aria-label="Delete transfer" class="btn-ghost" style="width:46px;flex:0 0 auto;color:var(--danger);display:flex;align-items:center;justify-content:center">${icon('trash',16)}</button>` : `<button data-click="closeTransfer()" class="btn-ghost" style="flex:1">Cancel</button>`}
        <button data-click="submitTransfer()" class="btn-primary" style="flex:1">${t ? "Save changes" : "Transfer"}</button>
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
        <input type="text" aria-label="Account name" value="${esc(a.name)}" data-change="renameAccount('${a.id}', this.value)" style="flex:1;font-weight:700"/>
        <button data-click="deleteAccount('${a.id}')" aria-label="Delete account" style="border:none;background:none;cursor:pointer;padding:6px;color:var(--ink-faint)">${icon('trash',15)}</button>
      </div>
      <div class="flex-gap" style="align-items:flex-end">
        <div style="flex:1"><label class="fl" for="acctBal-${a.id}">Balance (\u20B9)</label><input id="acctBal-${a.id}" type="number" step="1" value="${bal[a.id]}" data-change="setAccountBalance('${a.id}', this.value)"/></div>
        ${isDef ? `<span class="pill" style="background:var(--saving-tint);color:var(--saving);margin-bottom:12px">Used for new entries</span>` : `<button class="btn-ghost" style="padding:0 12px;height:40px;font-size:12.5px" data-click="makeDefaultAccount('${a.id}')">Use for new entries</button>`}
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink-soft);margin-top:8px"><input type="checkbox" ${a.credit ? "checked" : ""} data-change="setAccountCredit('${a.id}', this.checked)"/> Can go below zero (credit card)</label>
      <div style="display:flex;align-items:center;gap:10px;margin-top:10px"><button class="btn-ghost" style="padding:8px 12px;font-size:12.5px" data-click="openBalanceCheck('${a.id}')">Check balance</button><span style="font-size:11.5px;color:var(--ink-faint)">${a.lastChecked ? "Last checked " + fmtDateShort(a.lastChecked) : ""}</span></div>
    </div>`;
  }).join("");
  return `<div class="sheet-backdrop" data-click="closeAccounts()">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shAccounts" tabindex="-1" data-click="">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <p id="shAccounts" style="font-size:16px;font-weight:700;margin:0">Your accounts</p>
        <button data-click="closeAccounts()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <p class="muted" style="margin:0 0 4px">Balances come from your entries. If one looks wrong, use Check balance to log what is missing. Typing a balance here changes the starting balance instead, which also shifts past months.</p>
      ${rows}
      <div style="margin-top:16px" data-enter><label class="fl" for="newAcctName">Add an account</label>
        <div class="flex-gap"><input id="newAcctName" type="text" placeholder="e.g. Credit card, Wallet" style="flex:1"/><input id="newAcctBal" aria-label="Current balance (\u20B9)" type="number" step="1" placeholder="Balance" style="width:100px"/></div>
        <p id="acctError" role="alert" style="font-size:12px;color:var(--danger);margin:8px 0 0;display:none"></p>
        <button class="btn-primary" style="margin-top:10px" data-click="addAccount()">Add account</button>
      </div>
    </div>
  </div>`;
}

function viewWithdrawSheet() {
  return `<div class="sheet-backdrop" data-click="closeWithdraw()">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shWithdraw" tabindex="-1" data-enter data-click="">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <p id="shWithdraw" style="font-size:16px;font-weight:700;margin:0">Withdraw from savings</p>
        <button data-click="closeWithdraw()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon('close',18)}</button>
      </div>
      <p class="muted" style="margin:0 0 16px">Moves money back into your cash in hand — for whenever you need to dip into savings.</p>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div><label class="fl" for="wAmount">Amount (\u20B9)</label><input id="wAmount" type="number" min="0" step="1" placeholder="0"/></div>
        <div><label class="fl" for="wCategory">Withdraw from which saving?</label><select id="wCategory">${savingCategories().map(c=>`<option value="${esc(c)}">${esc(c)} \u2014 net saved ${fmtINR(netSavedFor(c))}</option>`).join("")}</select></div>
        <div><label class="fl" for="wAccount">Add to which account?</label><select id="wAccount">${accountOptions(DB.goals.defaultAccount)}</select></div>
        <div><label class="fl" for="wDate">Date</label><input id="wDate" type="date" value="${todayIso()}"/></div>
        <div><label class="fl" for="wNote">Note (optional)</label><input id="wNote" type="text" placeholder="e.g. medical expense, needed cash"/></div>
        <p id="wError" role="alert" style="font-size:12px;color:var(--danger);margin:0;display:none"></p>
      </div>
      <div class="flex-gap" style="margin-top:18px">
        <button data-click="closeWithdraw()" class="btn-ghost" style="flex:1">Cancel</button>
        <button data-click="submitWithdraw()" class="btn-primary" style="flex:1;background:var(--withdraw)">Withdraw to cash</button>
      </div>
    </div>
  </div>`;
}
function netSavedFor(cat, excludeId) {
  const inflow = DB.txns.filter(t=>t.type==="saving"&&t.category===cat).reduce((s,t)=>s+t.amount,0);
  const out = DB.txns.filter(t=>t.type==="withdrawal"&&t.category===cat&&t.id!==excludeId).reduce((s,t)=>s+t.amount,0);
  return round2(inflow - out);
}
