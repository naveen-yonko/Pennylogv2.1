// Reads a PhonePe statement (PDF) on this device and hands the payments to the import preview (csv-import.js).
// The file is never uploaded. Mozilla's pdf.js (public/vendor/pdfjs) is only loaded when someone picks a PDF.

const PDF_MAX = 15 * 1024 * 1024, PDF_MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/* ==================== page text -> payments ==================== */
// PhonePe prints one block per payment, in four columns: Date | Transaction Details | Type | Amount.
//   Apr 10, 2025   Paid to Some Shop               Debit   INR 111.00      (older files: DEBIT  ₹111)
//   10:00 AM       Transaction ID : T2504...                               (older files: no colon)
//                  UTR No : 1234...
//                  Debited from XX4321                                     (older files: Paid by XX4321)
// Long names, and amounts that don't fit, continue on the next line.

// Joins the pieces of text on a page into cells: same line, and close enough to belong together
function pdfCells(items) {
  const rows = [];
  items.filter(i => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x).forEach(i => {
    const row = rows[rows.length - 1];
    if (row && Math.abs(row.y - i.y) <= 3) row.items.push(i); else rows.push({ y: i.y, items: [i] });
  });
  return rows.flatMap(r => {
    const cells = [];
    r.items.sort((a, b) => a.x - b.x).forEach(i => {
      const c = cells[cells.length - 1], gap = c ? i.x - c.end : 0, size = i.h || 9;
      if (c && gap < size * 1.2) { c.text += (gap > size * 0.15 && !/\s$/.test(c.text) ? " " : "") + i.str; c.end = i.x + i.w; }
      else cells.push({ text: i.str, x: i.x, end: i.x + i.w });
    });
    return cells.map(c => ({ x: c.x, text: c.text.replace(/\s+/g, " ").trim() }));
  });
}
function looksLikePhonePe(text) { return /transaction\s*statement\s*for|phonepe/i.test(text) && /transaction\s*id/i.test(text) && /\b(debit|credit)/i.test(text); }
function parsePhonePe(pages) {
  const out = []; let cur = null;
  const DATE = /^([A-Z][a-z]{2})[a-z]*\s*(\d{1,2}),\s*(\d{4})\s*/;
  const close = () => {
    if (!cur) return;
    const c = cur; cur = null;
    if (!c.type && !c.ref && c.amount === null) return; // a date in the header or footer, not a payment
    const stuck = !c.type && c.details.length ? c.details[0].match(/\s(DEBIT|CREDIT|Debit|Credit)$/) : null; // no type of its own: it ran into the name
    if (stuck) { c.type = /^d/i.test(stuck[1]) ? "expense" : "income"; c.details[0] = c.details[0].slice(0, stuck.index); }
    const text = c.details.join(" ").replace(/\s+/g, " ").trim(), m = text.match(/^(?:paid to|payment to|sent to|received from|transfer(?:red)? to)\b\s*(.+)$/i);
    out.push({ date: c.date, type: c.type, amount: c.amount, note: (m ? m[1] : text).slice(0, 300), ref: c.ref || c.utr, acct: c.acct });
  };
  // A narrow date column can break "Dec 24," and "2026" over two lines: put them back together
  const joinDates = (cells) => {
    cells.forEach((c, i) => {
      if (!/^[A-Z][a-z]{2,8} \d{1,2},?$/.test(c.text)) return;
      const year = cells.slice(i + 1, i + 8).find(y => Math.abs(y.x - c.x) < 4 && /^\d{4}$/.test(y.text));
      if (year) { c.text = c.text.replace(/,?$/, ", ") + year.text; year.text = ""; }
    });
    return cells.filter(c => c.text);
  };
  pages.forEach(items => joinDates(pdfCells(items)).forEach(cell => {
    let s = cell.text.slice(0, 600), m = s.match(DATE);
    const month = m ? PDF_MONTHS.indexOf(m[1].toLowerCase()) + 1 : 0;
    if (month) {
      close();
      s = s.slice(m[0].length); if (/^[-\u2013]/.test(s)) return; // "Oct 16, 2025 - Nov 15, 2025" at the top
      const date = parseCsvDate(`${m[3]}-${month}-${m[2]}`);
      cur = { date, type: null, amount: null, details: [], ref: "", utr: "", acct: "", done: false, x: cell.x };
    } else if (!cur || /^page \d+ of \d+/i.test(s)) return;
    s = s.replace(/^\d{1,2}:\d{2}\s*[ap]\.?m\.?\s*/i, ""); if (!s) return;
    // Amount and type sit at the right-hand end, in their own cells or stuck to the details
    m = s.match(/(?:^|\s)(debit|credit)?\s*(\u20B9|inr|rs\.?)\s*([\d,]+(?:\.\d{1,2})?)?$/i) || s.match(/(debit|credit)\s*(\u20B9|inr)\s*([\d,]+(?:\.\d{1,2})?)$/i) || s.match(/^(debit|credit)()()$/i);
    if (m && !(cur.type && cur.amount !== null)) {
      if (m[1] && !cur.type) cur.type = /^d/i.test(m[1]) ? "expense" : "income";
      if (m[3]) cur.amount = Number(m[3].replace(/,/g, ""));
      s = s.slice(0, m.index).trim(); if (!s) return;
    }
    if ((m = s.match(/^transaction\s*id\s*:?\s*([a-z0-9]*)\s*([\d,]+\.\d{1,2})?$/i))) { cur.done = true; if (m[1]) cur.ref = m[1]; if (m[2] && cur.amount === null) cur.amount = Number(m[2].replace(/,/g, "")); return; }
    if ((m = s.match(/^utr\s*no\.?\s*:?\s*([a-z0-9]*)/i))) { cur.done = true; cur.utr = m[1]; return; }
    if ((m = s.match(/^(?:paid by|debited from|credited to)\s*(.*)$/i))) { cur.done = true; cur.acct = m[1].replace(/\s*(inr|\u20B9).*$/i, "").trim().slice(0, 40); return; }
    if (cur.amount === null && cur.type && /^[\d,]+(\.\d{1,2})?$/.test(s)) { cur.amount = Number(s.replace(/,/g, "")); return; } // wrapped amount
    if (!cur.done && cell.x >= cur.x) cur.details.push(s);
  }));
  close();
  return out;
}

/* ==================== opening the file ==================== */
let PDFJS = null;
async function loadPdfReader() {
  if (!PDFJS) { PDFJS = await import("../vendor/pdfjs/pdf.min.mjs"); PDFJS.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.mjs"; }
  return PDFJS;
}
async function readPdf(bytes, password) {
  const lib = await loadPdfReader(), task = lib.getDocument({ data: bytes.slice(), password: password || undefined, useSystemFonts: false, stopAtErrors: false });
  try {
    const doc = await task.promise, pages = [];
    if (doc.numPages > 400) throw new Error("long");
    for (let n = 1; n <= doc.numPages; n++) {
      const content = await (await doc.getPage(n)).getTextContent();
      pages.push(content.items.filter(i => typeof i.str === "string").map(i => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: i.height || Math.abs(i.transform[3]) })));
    }
    return pages;
  } finally { task.destroy(); }
}
async function pdfStart(name, bytes, password) {
  const mine = CSV = { pdf: true, name, bytes, busy: true, error: "" }; csvRender();
  let pages;
  try { pages = await readPdf(bytes, password); }
  catch (e) {
    if (CSV !== mine) return; // closed while reading
    if (e && e.name === "PasswordException") { mine.busy = false; mine.locked = true; mine.error = password ? "That password didn't open it. Try again." : ""; csvRender(); focusEl(document.getElementById("pdfPass")); return; }
    return pdfFail(e && e.message === "long" ? "That file has too many pages. Download a shorter period." : !PDFJS ? "Couldn't load the PDF reader. Check your internet connection and try again." : "Couldn't read that PDF. Try downloading it again.");
  }
  if (CSV !== mine) return;
  const text = pages.slice(0, 3).map(p => p.map(i => i.str).join(" ")).join(" ");
  if (!text.trim()) return pdfFail("That PDF is a picture, so there is no text to read.");
  if (!looksLikePhonePe(text)) return pdfFail("That doesn't look like a PhonePe statement. In PhonePe, open History and tap Download Statement. For a bank statement, use the CSV file instead of the PDF.");
  const items = parsePhonePe(pages);
  if (!items.length) return pdfFail("No payments found in that statement.");
  statementStart(name, items);
}
function pdfFail(msg) { CSV = null; render(); alert(msg); }
function pdfUnlock() {
  const el = document.getElementById("pdfPass"); if (!CSV || !CSV.pdf || !el) return;
  if (!el.value) { CSV.error = "Enter the password."; csvRender(); return; }
  return pdfStart(CSV.name, CSV.bytes, el.value);
}
function statementStart(name, items) {
  const accts = [...new Set(items.map(i => i.acct))];
  CSV = { name, items, mode: "statement", autoCat: true, account: DB.goals.defaultAccount, accts: accts.length > 1 ? accts : [], acctMap: {}, override: {}, cats: {}, limit: 60, error: "" };
  CSV.keep = keepByDefault();
  csvRender();
}
// Should today's balance stay as it is? Yes if the whole statement is from before your first entry here, or if adding it
// would take an account below zero: either way the balance you typed already includes those payments.
function keepByDefault() {
  const rows = csvCandidates(), dates = rows.filter(x => !x.skip).map(x => x.date), by = csvEffect(rows.filter(x => x.include)), bal = accountBalances();
  const below = DB.goals.accounts.some(a => !a.credit && bal[a.id] >= 0 && bal[a.id] + (by[a.id] || 0) < 0);
  const last = dates.reduce((a, d) => d > a ? d : a, ""), first = DB.txns.reduce((a, t) => t.date < a ? t.date : a, "9999");
  return balanceKnown() && (below || last < first);
}
function viewPdfWait() {
  const c = CSV;
  return `<div class="sheet-backdrop" data-click="csvCancel()"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shPdf" tabindex="-1" id="csvSheet" data-enter data-click="">
    <div class="sheet-head"><p id="shPdf">${c.locked ? "This file has a password" : "Reading your statement"}</p><button class="icon-btn" data-click="csvCancel()" aria-label="Close">${icon("close", 19)}</button></div>
    ${c.busy ? `<p class="muted" role="status">This happens on your device. Nothing is uploaded.</p>` : `<p class="muted" style="margin:0 0 14px">Use the password PhonePe gave you for this file. It isn't saved.</p>
    <label class="fl" for="pdfPass">Password</label><input id="pdfPass" type="password" autocomplete="off"/>
    <p role="alert" style="font-size:14px;color:var(--danger);margin:8px 0 0">${esc(c.error)}</p>
    <button class="btn-primary" style="margin-top:14px" data-click="pdfUnlock()">Open</button>`}
  </div></div>`;
}
