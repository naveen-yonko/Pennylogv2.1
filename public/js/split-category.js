// One purchase, several categories: the category picked in the form gets whatever the other rows leave over,
// so the parts always add up. Saved as normal expenses that share a groupId.

const PARTS_MAX = 10;
function newParts() { return { on: false, rows: [{ cat: "", amt: "" }] }; }
let PARTS = newParts();
function partsPlan(total, mainCat, rows) {
  const bill = Math.round(total * 100), cents = rows.map(r => Math.round((Number(r.amt) || 0) * 100));
  if (rows.some(r => !r.cat)) return { error: "Pick a category for every part." };
  if (cents.some(c => !(c > 0))) return { error: "Enter an amount for every part." };
  const cats = rows.map(r => r.cat);
  if (cats.includes(mainCat) || new Set(cats).size !== cats.length) return { error: "Use each category only once." };
  const rest = bill - cents.reduce((s, c) => s + c, 0);
  if (rest <= 0) return { error: "The parts use up the whole amount. Leave something for " + mainCat + "." };
  return { rest: rest / 100, parts: [{ category: mainCat, amount: rest / 100 }, ...rows.map((r, i) => ({ category: r.cat, amount: cents[i] / 100 }))] };
}
function groupTotal(groupId) { return round2(DB.txns.filter(t => t.groupId === groupId).reduce((s, t) => s + t.amount, 0)); }
function partsBlock(type) {
  if (type !== "expense") return "";
  if (UI.editingId) {
    const t = DB.txns.find(x => x.id === UI.editingId);
    return t && t.groupId ? `<p class="split-hint">This is one part of a ${fmtExact(groupTotal(t.groupId))} purchase. Editing or deleting it changes only this part.</p><button type="button" class="btn-ghost" style="padding:8px;font-size:13.5px" data-click="deletePurchase('${t.groupId}')">Delete the whole purchase</button>` : "";
  }
  const toggle = `<label class="split-toggle"><input type="checkbox" id="partsOn" ${PARTS.on ? "checked" : ""} data-change="toggleParts(this.checked)"/> Split across categories</label>`;
  if (!PARTS.on) return toggle;
  return `${toggle}<div class="split-box"><p class="split-hint">Enter the full amount above. These parts come out of it, and the category you picked gets the rest.</p>
    ${PARTS.rows.map((r, i) => `<div class="split-row">
      <div style="flex:1;min-width:0"><label class="fl" for="partCat${i}">Part ${i + 1}</label><select id="partCat${i}" data-change="updateParts()"><option value="">Category</option>${expenseCategories().map(c => `<option value="${esc(c)}" ${c === r.cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
      <div style="width:92px"><label class="fl" for="partAmt${i}">Amount (\u20B9)</label><input id="partAmt${i}" type="number" min="0" step="0.01" placeholder="0" value="${esc(r.amt)}" data-input="updateParts()"/></div>
      ${PARTS.rows.length > 1 ? `<button type="button" class="split-del" data-click="removePart(${i})" aria-label="Remove part ${i + 1}">${icon("close", 15)}</button>` : ""}
    </div>`).join("")}
    ${PARTS.rows.length < PARTS_MAX ? `<button type="button" class="btn-ghost" style="padding:8px;font-size:13.5px" data-click="addPart()">Add another part</button>` : ""}
    <p id="partsPreview" class="split-hint" aria-live="polite"></p></div>`;
}
function deletePurchase(groupId) {
  const snap = takeSnap(); DB.txns = DB.txns.filter(t => t.groupId !== groupId);
  UI.showForm = false; UI.editingId = null; saveDB(); showToast("Whole purchase deleted", snap); render();
}
function readParts() {
  if (PARTS.on) PARTS.rows.forEach((r, i) => {
    const c = document.getElementById("partCat" + i), a = document.getElementById("partAmt" + i);
    if (c) r.cat = c.value;
    if (a) r.amt = a.value;
  });
}
function drawParts() { const w = document.getElementById("partsWrap"); if (w) { w.innerHTML = partsBlock(UI.formType); showPartsPreview(); } }
function showPartsPreview() {
  const el = document.getElementById("partsPreview"), amt = document.getElementById("fAmount"), cat = document.getElementById("fCategory");
  if (!el || !amt || !cat) return;
  const total = readAmount(), p = total > 0 && cat.value && PARTS.rows.every(r => r.cat && r.amt) ? partsPlan(total, cat.value, PARTS.rows) : null;
  el.textContent = !p ? "" : p.error || p.parts.map(x => x.category + " " + fmtExact(x.amount)).join(", ") + ".";
}
function updateParts() { if (!PARTS.on || UI.editingId || UI.formType !== "expense") return; readParts(); showPartsPreview(); }
function toggleParts(on) {
  readParts(); PARTS.on = !!on;
  if (on && SPLIT.on) toggleSplit(false); // one kind of split at a time
  drawParts(); drawSummary(); const el = document.getElementById("partsOn"); if (el && el.focus) el.focus();
}
function addPart() { readParts(); if (PARTS.rows.length < PARTS_MAX) PARTS.rows.push({ cat: "", amt: "" }); drawParts(); const el = document.getElementById("partCat" + (PARTS.rows.length - 1)); if (el && el.focus) el.focus(); }
function removePart(i) { readParts(); if (PARTS.rows.length > 1) PARTS.rows.splice(i, 1); drawParts(); }
function saveParts(entry, plan) {
  const groupId = uid();
  plan.parts.slice().reverse().forEach(p => {
    const t = { id: uid(), ...entry, category: p.category, amount: p.amount, groupId };
    if (p.category !== entry.category) delete t.kind; // the need/want tag was chosen for the main category
    DB.txns.unshift(t);
  });
  saveDB();
}
