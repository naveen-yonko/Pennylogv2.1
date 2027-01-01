// Bank statement (CSV) import.

/* ==================== CSV import (bank statements) ==================== */
let CSV = null;
const CSV_KEYWORDS = [
  ["Food", /swiggy|zomato|restaurant|cafe|coffee|dominos|domino|pizza|mcdonald|kfc|burger|bakery|biryani|bigbasket|blinkit|zepto|grocer|supermarket|dmart|\bmess\b|canteen|hotel/i],
  ["Transport", /uber|\bola\b|rapido|irctc|redbus|metro|petrol|diesel|fuel|bpcl|hpcl|indian oil|fastag|parking|\bbus\b|cab\b/i],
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
    else if (c === '"' && cur.length < 20 && /^\s*=?$/.test(cur)) q = true; // a quote inside the text (5" pipe) is just a character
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
  if (map.debit >= 0 && map.debit === map.credit) { // one "Dr / Cr" column, not two amount columns
    if (map.amount < 0) map.amount = map.debit;
    else if (map.type < 0 && map.amount !== map.debit) map.type = map.debit;
    map.debit = map.credit = -1;
  }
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
  let neg = /^\(.*\)$/.test(t) || /^[^0-9]*[-\u2212]/.test(t) || /[-\u2212]$/.test(t) || /(^|[^a-z])dr[.)\s]*$/i.test(t);
  t = t.replace(/(rs|inr)\.?/gi, "").replace(/[^0-9.]/g, "");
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
function csvType(v) {
  const s = String(v || "").trim().toLowerCase();
  return /^(dr|debit)\.?$/.test(s) ? "expense" : /^(cr|credit)\.?$/.test(s) ? "income" : s;
}
function csvCandidates() {
  const c = CSV, out = [], pool = {};
  const refs = new Map(); // payments already imported from a statement are recognised by their transaction number
  DB.txns.forEach(t => { if (t.auto) return; if (t.ref) refs.set(t.ref + "|" + t.type, t); const k = t.date + "|" + t.type + "|" + round2(t.amount); (pool[k] = pool[k] || []).push(t); });
  // The bank shows a split purchase as one payment, so its full amount counts as already logged too
  const whole = new Map();
  const part = (id, date, amount) => { const w = whole.get(id) || { date, sum: 0 }; w.sum += amount; whole.set(id, w); };
  DB.txns.forEach(t => { const id = t.groupId || t.splitId; if (id && t.type === "expense") part(id, t.date, t.amount); });
  DB.goals.loans.forEach(l => { if (l.splitId) part(l.splitId, l.date, l.principal); });
  whole.forEach(w => { const k = w.date + "|expense|" + round2(w.sum); (pool[k] = pool[k] || []).push(w); });
  // Marks duplicates, picks a category and decides whether the row is ticked
  const finish = (cd, given) => {
    if (!cd.skip) {
      const key = cd.type + "|" + normText(cd.note), picked = c.cats && c.cats[key];
      const match = given ? catsFor(cd.type).find(x => x.toLowerCase() === given) : null;
      cd.category = (picked && catsFor(cd.type).includes(picked) ? picked : null) || match || (c.autoCat ? (c.mode === "statement" ? quickCategory(cd.type, cd.note) : csvGuessCategory(cd.type, cd.note)) : "Other");
      const same = pool[cd.date + "|" + cd.type + "|" + cd.amount] || [], known = cd.ref && refs.get(cd.ref + "|" + cd.type);
      // With a transaction number, an entry that has a different number is a different payment, even for the same amount that day
      const at = known ? same.indexOf(known) : same.findIndex(t => !cd.ref || !t.ref);
      if (known || at >= 0) { if (at >= 0) same.splice(at, 1); cd.duplicate = true; } // each existing entry can match only one row
    }
    cd.include = cd.skip ? false : (c.override[cd.idx] !== undefined ? c.override[cd.idx] : !cd.duplicate);
    out.push(cd);
  };
  if (c.items) {
    c.items.forEach((p, i) => finish({ idx: i, date: p.date, type: p.type, amount: round2(p.amount || 0), note: p.note, category: "Other", kind: "", ref: p.ref, acct: p.acct, duplicate: false,
      skip: !p.date ? "Couldn\u2019t read the date" : !p.type || !(p.amount > 0) ? "Couldn\u2019t read the amount" : "" }, ""));
    return out;
  }
  c.rows.slice(c.headerRow + 1).forEach((r, i) => {
    const get = (k) => (c.map[k] >= 0 && c.map[k] < r.length ? String(r[c.map[k]]).replace(/^'(?=[=+\-@])/, "") : ""); // drops the ' our own export adds before = + - @
    const cd = { idx: i, raw: r, date: parseCsvDate(get("date"), c.dateFmt), type: null, amount: 0, note: get("desc"), category: "Other", kind: "", skip: "", duplicate: false };
    if (c.mode === "split") {
      const dv = parseCsvAmount(get("debit")), cv = parseCsvAmount(get("credit"));
      if (dv && Math.abs(dv) > 0) { cd.type = "expense"; cd.amount = Math.abs(dv); }
      else if (cv && Math.abs(cv) > 0) { cd.type = "income"; cd.amount = Math.abs(cv); }
    } else if (c.mode === "typed") {
      const a = parseCsvAmount(get("amount")), tv = csvType(get("type"));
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
      const kv = String(get("kind")).trim().toLowerCase();
      if (cd.type === "expense" && (kv === "need" || kv === "want")) cd.kind = kv;
    }
    finish(cd, get("category").trim().toLowerCase());
  });
  return out;
}
function csvStart(name, text) {
  const rows = parseCsv(text);
  if (rows.length < 2) { alert("Couldn't find any rows in that file. Is it a CSV export from your bank?"); return; }
  const headerRow = guessHeaderRow(rows), g = guessCsvMap(rows[headerRow]);
  CSV = { name, rows, headerRow, map: g.map, mode: g.mode, dateFmt: "dmy", invert: false, autoCat: true, account: DB.goals.defaultAccount, override: {}, cats: {}, limit: 60, keep: false, error: "" };
  CSV.keep = keepByDefault();
  render();
}
function onCsvFile(file) {
  if (!file) return;
  if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") {
    if (file.size > PDF_MAX) { alert("That file is too big. Download a shorter period."); return; }
    return file.arrayBuffer().then(b => pdfStart(file.name, new Uint8Array(b))).catch(() => alert("Couldn't read that file."));
  }
  if (file.size > 3 * 1024 * 1024) { alert("That file is too big (over 3 MB). Export a shorter date range from your bank."); return; }
  file.text().then(text => csvStart(file.name, text)).catch(() => alert("Couldn't read that file."));
}
function csvRender() {
  const el = document.getElementById("csvSheet"), top = el ? el.scrollTop : 0;
  render();
  const e2 = document.getElementById("csvSheet"); if (e2) e2.scrollTop = top;
}
function csvMapSet(k, v) { if (!CSV) return; CSV.map[k] = Number(v); CSV.override = {}; csvRender(); }
function csvOptSet(k, v) { if (!CSV) return; CSV[k] = (k === "invert" || k === "autoCat" || k === "keep") ? !!v : v; if (k !== "keep" && k !== "account") CSV.override = {}; csvRender(); }
// Changing one row changes every row with the same name, so a regular shop is picked once
function csvCatSet(i, v) { if (!CSV) return; const cd = csvCandidates().find(x => x.idx === i); if (!cd || cd.skip) return; CSV.cats[cd.type + "|" + normText(cd.note)] = v; csvRender(); }
function csvAcctSet(i, v) { if (!CSV || !CSV.accts) return; CSV.acctMap[CSV.accts[i]] = v; csvRender(); }
function csvShowMore() { if (CSV) { CSV.limit += 200; csvRender(); } }
function csvAccountOf(x) { const own = CSV.acctMap && CSV.acctMap[x.acct]; return resolveAcct(own || CSV.account); }
// How much the chosen rows would change each account
function csvEffect(chosen) { const by = {}; chosen.forEach(x => { const a = csvAccountOf(x); by[a] = round2((by[a] || 0) + (x.type === "income" ? x.amount : -x.amount)); }); return by; }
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
  const entries = chosen.map(x => { const e = { id: uid(), type: x.type, amount: x.amount, category: x.category, date: x.date, note: x.note, account: csvAccountOf(x) }; if (x.kind) e.kind = x.kind; if (x.ref) e.ref = x.ref; return e; });
  if (byteSize(JSON.stringify(DB)) + byteSize(JSON.stringify(entries)) > 900000) { CSV.error = "That would make your data too large to sync. Import a shorter date range."; csvRender(); return; }
  const snap = takeSnap();
  if (CSV.keep) { const by = csvEffect(chosen); DB.goals.accounts.forEach(a => { if (by[a.id]) a.opening = round2((a.opening || 0) - by[a.id]); }); }
  DB.txns = entries.concat(DB.txns);
  saveDB(); CSV = null;
  showToast("Imported " + entries.length + (entries.length === 1 ? " entry" : " entries"), snap);
  render();
}
function viewCsvSheet() {
  if (CSV.pdf) return viewPdfWait();
  const c = CSV, stmt = c.mode === "statement", headers = stmt ? [] : c.rows[c.headerRow] || [];
  const col = (i) => headers[i] || "Column " + (i + 1);
  const colOpts = (sel, optional) => (optional ? `<option value="-1" ${sel < 0 ? "selected" : ""}>\u2014 none \u2014</option>` : `<option value="-1" ${sel < 0 ? "selected" : ""}>Choose a column\u2026</option>`) + headers.map((h, i) => `<option value="${i}" ${sel === i ? "selected" : ""}>${esc(col(i))}</option>`).join("");
  const sel = (label, key, optional) => `<div style="flex:1;min-width:130px"><label class="fl" for="csvCol-${key}">${label}</label><select id="csvCol-${key}" data-change="csvMapSet('${key}', this.value)">${colOpts(c.map[key], optional)}</select></div>`;
  const cands = csvCandidates();
  const nNew = cands.filter(x => x.include).length, nDup = cands.filter(x => x.duplicate).length, nSkip = cands.filter(x => x.skip).length;
  const chosen = cands.filter(x => x.include), effect = csvEffect(chosen), bal = accountBalances();
  const changes = Object.keys(effect).filter(a => effect[a]).map(a => `${acctName(a)}: ${fmtINR(bal[a])} ${c.keep ? "stays the same" : "becomes " + fmtINR(bal[a] + effect[a])}`).join(". ");
  const catSel = (x) => `<select aria-label="Category for ${esc(x.note || "this row")}" class="mini-select" data-change="csvCatSet(${x.idx}, this.value)">${catsFor(x.type).map(k => `<option value="${esc(k)}" ${k === x.category ? "selected" : ""}>${esc(k)}</option>`).join("")}</select>`;
  const preview = cands.slice(0, c.limit).map(x => {
    const status = x.skip ? `<span style="color:var(--danger)">${esc(x.skip)}</span>` : x.duplicate ? `<span style="color:var(--withdraw)">Looks like one you have</span>` : `<span style="color:var(--saving)">New</span>`;
    return `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13px">
      <input type="checkbox" ${x.include ? "checked" : ""} ${x.skip ? "disabled" : ""} aria-label="Import ${esc(x.note || "this row")}" data-change="csvToggle(${x.idx})" style="flex-shrink:0"/>
      <span style="flex:1;min-width:0"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.note || "(no description)")}</span><span style="display:block;font-size:12px;color:var(--ink-faint)">${x.date ? fmtDateFull(x.date) : "?"}${" \u00b7 " + status}</span>${x.skip ? "" : catSel(x)}</span>
      <span class="num" style="font-weight:700;flex-shrink:0;color:${x.type === "income" ? "var(--saving)" : x.type === "expense" ? "var(--expense)" : "var(--ink-faint)"}">${x.type ? (x.type === "income" ? "+" : "\u2212") + fmtINR(x.amount) : "\u2014"}</span></div>`;
  }).join("");
  const modeOpt = (v, l) => `<option value="${v}" ${c.mode === v ? "selected" : ""}>${l}</option>`;
  return `<div class="sheet-backdrop" data-click="csvCancel()"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shCsv" tabindex="-1" id="csvSheet" style="max-width:640px" data-click="">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
      <p id="shCsv" style="font-size:16px;font-weight:700;margin:0">${stmt ? "Import PhonePe statement" : "Import bank statement"}</p>
      <button data-click="csvCancel()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close", 18)}</button>
    </div>
    <p class="muted" style="margin:0 0 12px">${esc(c.name)} \u00b7 ${cands.length} ${stmt ? "payments. Check the list, then import." : "rows. Check the columns below, then review the preview."}</p>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${stmt ? "" : `<div class="flex-gap" style="flex-wrap:wrap">
        <div style="width:96px"><label class="fl" for="csvHeaderRow">Header row</label><input id="csvHeaderRow" type="number" min="1" value="${c.headerRow + 1}" data-change="csvHeaderRowSet(this.value)"/></div>
        ${sel("Date column", "date", false)}
        <div style="flex:1;min-width:130px"><label class="fl" for="csvDateFmt">Date format</label><select id="csvDateFmt" data-change="csvOptSet('dateFmt', this.value)"><option value="dmy" ${c.dateFmt === "dmy" ? "selected" : ""}>Day / Month / Year</option><option value="mdy" ${c.dateFmt === "mdy" ? "selected" : ""}>Month / Day / Year</option></select></div>
      </div>
      <div><label class="fl" for="csvMode">How are amounts shown?</label><select id="csvMode" data-change="csvOptSet('mode', this.value)">${modeOpt("single", "One amount column (minus = money out)")}${modeOpt("split", "Separate Debit and Credit columns")}${modeOpt("typed", "Amount column + a Type column (income / expense)")}</select></div>
      <div class="flex-gap" style="flex-wrap:wrap">
        ${c.mode === "split" ? sel("Debit (money out)", "debit", false) + sel("Credit (money in)", "credit", false) : sel("Amount column", "amount", false)}
        ${c.mode === "typed" ? sel("Type column", "type", false) : ""}
      </div>
      <div class="flex-gap" style="flex-wrap:wrap">${sel("Description column", "desc", true)}${sel("Category column", "category", true)}</div>
      ${c.map.kind >= 0 ? `<p style="font-size:12.5px;color:var(--ink-soft);margin:0">Need / want tags from the \u201c${esc(col(c.map.kind))}\u201d column will be imported too.</p>` : ""}
      ${c.mode === "single" ? `<label style="display:flex;gap:8px;align-items:center;font-size:13.5px"><input type="checkbox" ${c.invert ? "checked" : ""} data-change="csvOptSet('invert', this.checked)"/> Flip signs (credit-card statements show spends as positive)</label>` : ""}
      <label style="display:flex;gap:8px;align-items:center;font-size:13.5px"><input type="checkbox" ${c.autoCat ? "checked" : ""} data-change="csvOptSet('autoCat', this.checked)"/> Guess categories from the description (Swiggy \u2192 Food, Uber \u2192 Transport\u2026)</label>`}
      ${(c.accts || []).length ? "" : `<div><label class="fl" for="csvAccount">Import into account</label><select id="csvAccount" data-change="csvOptSet('account', this.value)">${accountOptions(CSV.account)}</select></div>`}
      ${(c.accts || []).length ? `<p class="muted" style="margin:0">This statement uses more than one account. Choose where each belongs:</p>${c.accts.map((a, i) => `<div><label class="fl" for="csvAcct${i}">${esc(a || "No account shown (like cashback)")}</label><select id="csvAcct${i}" data-change="csvAcctSet(${i}, this.value)">${accountOptions(c.acctMap[a] || c.account)}</select></div>`).join("")}` : ""}
      <label style="display:flex;gap:10px;align-items:flex-start;font-size:13.5px"><input type="checkbox" ${c.keep ? "checked" : ""} data-change="csvOptSet('keep', this.checked)"/><span>My balance in PennyLog is already right, so don't change it${changes ? `<span style="display:block;color:var(--ink-soft);margin-top:2px">${esc(changes)}</span>` : ""}</span></label>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 4px"><p style="font-size:14px;font-weight:700;margin:0">Preview</p><p style="font-size:12.5px;color:var(--ink-soft);margin:0">${nNew} to import \u00b7 ${nDup} possible duplicate${nDup === 1 ? "" : "s"} \u00b7 ${nSkip} skipped</p></div>
    <div>${preview || `<p class="muted">No rows.</p>`}${cands.length > c.limit ? `<p class="muted" style="margin:8px 0 0">Showing the first ${c.limit} of ${cands.length} rows. Every ticked row is imported.</p><button class="btn-text" data-click="csvShowMore()">Show more</button>` : ""}</div>
    <p style="font-size:12px;color:var(--ink-faint);margin:10px 0 0">${stmt ? "Changing a category changes it for everyone with the same name. " : ""}Possible duplicates have the same date, type and amount as an entry you already have, so they\u2019re left out. Tick one to import it anyway.</p>
    ${c.error ? `<p style="font-size:13px;color:var(--danger);margin:8px 0 0">${esc(c.error)}</p>` : ""}
    <div class="flex-gap" style="margin-top:16px"><button class="btn-ghost" style="flex:1" data-click="csvCancel()">Cancel</button><button class="btn-primary" style="flex:1" data-click="csvImportDo()">Import ${nNew} ${nNew === 1 ? "entry" : "entries"}</button></div>
  </div></div>`;
}
