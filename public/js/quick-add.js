// One-line quick add ("chai 20 yesterday"), pasted bank messages, and home-screen shortcuts.
// It only fills in the form; nothing is saved until you press Add. The pasted text is read here and never stored.

const QUICK_WORDS = [
  ["Food", /\b(chai|tea|coffee|breakfast|lunch|dinner|snacks?|juice|milk|samosa|dosa|idli|meals?|food|fruits?|vegetables|veggies|groceries|ice ?cream|maggi|biscuits?)\b/i],
  ["Transport", /\b(auto|bus|train|taxi|cab|bike|toll|ticket|metro)\b/i],
  ["Entertainment", /\b(movie|film|game|concert)\b/i],
  ["Health", /\b(medicines?|tablets?|doctor)\b/i],
  ["Shopping", /\b(clothes|shirt|shoes|book|books|stationery)\b/i],
];
const QUICK_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const QUICK_MONTHS = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";

// Finds a date in the text. Returns { iso, text } where text is the part it used, or null
function quickDate(text) {
  const now = new Date(), back = (n) => localIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  let m;
  if ((m = text.match(/\bday before yesterday\b/i))) return { iso: back(2), text: m[0] };
  if ((m = text.match(/\byesterday\b/i))) return { iso: back(1), text: m[0] };
  if ((m = text.match(/\btoday\b/i))) return { iso: back(0), text: m[0] };
  if ((m = text.match(new RegExp("\\b(?:last |on )?(" + QUICK_DAYS.join("|") + ")\\b", "i")))) return { iso: back((now.getDay() - QUICK_DAYS.indexOf(m[1].toLowerCase()) + 7) % 7 || 7), text: m[0] };
  let d, mo, y;
  if ((m = text.match(new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th)?[- ]?(" + QUICK_MONTHS + ")[a-z]*(?:[- ,]*(\\d{4}|\\d{2})(?![\\d:.,]))?(?![a-z])", "i")))) { d = m[1]; mo = QUICK_MONTHS.split("|").indexOf(m[2].toLowerCase()) + 1; y = m[3]; }
  else if ((m = text.match(/(?<![\d\/.-])(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}|\d{2}))?(?![\d\/-])/))) { d = m[1]; mo = m[2]; y = m[3]; }
  else return null;
  const at = (year) => parseCsvDate(d + "/" + mo + "/" + year, "dmy");
  let iso = at(y || now.getFullYear());
  if (!y && iso && iso > todayIso()) iso = at(now.getFullYear() - 1); // "28 dec" typed in January means last year
  return iso ? { iso, text: m[0] } : null;
}
// Best category: a category you name, then what you chose for the same note before, then known words
function quickCategory(type, note) {
  const cats = catsFor(type), n = normText(note);
  if (type === "saving") return cats.find(c => c !== "Other" && n.includes(normText(c))) || (/\bsip\b/i.test(note) ? "SIP / Index fund" : "Other");
  const named = cats.find(c => c !== "Other" && (" " + n + " ").includes(" " + normText(c) + " "));
  if (named) return named;
  const before = n && sortTxns(DB.txns).find(t => t.type === type && !t.loanId && normText(t.note) === n && cats.includes(t.category));
  if (before) return before.category;
  if (type === "expense") for (const [cat, re] of QUICK_WORDS) if (cats.includes(cat) && re.test(note)) return cat;
  return csvGuessCategory(type, note);
}
function parseBankMessage(text) {
  if (/\b(otp|one[- ]time password)\b[^.]{0,40}\b(is|for|valid)\b|\bis (your |the )?(otp|one[- ]time password)\b/i.test(text)) return { error: "That's an OTP message, not a payment." };
  if (/\b(declined|failed|unsuccessful|could not be processed)\b/i.test(text)) return { error: "That payment didn't go through, so there's nothing to add." };
  if (/\b(has requested|requested money|payment request|collect request|will be (debited|deducted))\b/i.test(text)) return { error: "That's a request or a reminder. The money hasn't moved yet." };
  // The first verb says which way YOUR money moved: "debited for Rs 598; Dominos credited" is a payment
  const verb = text.match(/\b(debited|credited|spent|sent|received|withdrawn|deducted|transferred|paid)\b/i);
  const type = /credited|received/i.test(verb[1]) ? "income" : "expense";
  let best = null;
  for (const m of text.matchAll(/(?:\brs\.?|\binr\.?|\u20B9)\s*(\d[\d,]*(?:\.\d{1,2})?)/gi)) {
    if (/\b(bal|balance|avl|avbl|available|limit|lmt)\b[^\d]{0,15}$/i.test(text.slice(0, m.index))) continue;
    const gap = Math.abs(m.index - verb.index); if (!best || gap < best.gap) best = { gap, v: m[1] };
  }
  if (!best) { const m = text.slice(verb.index).match(/^\w+\s+(?:by|for|of|with)\s+(\d[\d,]*(?:\.\d{1,2})?)/i); if (m) best = { v: m[1] }; } // SBI leaves out "Rs"
  const when = quickDate(text), end = "(?=\\s+(?:on|ref|refno|upi|via|dated|from|to|using|info|avl|avbl|bal)\\b|\\s*[;,(\\n]|\\.(?:\\s|$)|\\s*$)";
  let who = "";
  const tries = type === "expense" ? ["\\bto\\s+", "\\bat\\s+", ";\\s*"] : ["\\bfrom\\s+", "\\bby\\s+"];
  for (const lead of tries) {
    for (const m of text.matchAll(new RegExp(lead + "(?:vpa\\s+)?(\\S.*?)" + end, "gi"))) {
      const w = m[1].replace(/\s+credited$/i, "").trim();
      if (!who && /[a-z]{2}/i.test(w) && w.length <= 60 && !/^(your|a\/c|ac\b|acct|account|rs\b|inr|upi|the |block|report|\d)|\bbank\b|\ba\/c\b|dispute|not you/i.test(w)) who = w;
    }
  }
  const note = who.replace(/@.*$/, "").replace(/\s+/g, " ");
  return { type, amount: best ? round2(Number(best.v.replace(/,/g, ""))) : 0, date: when && when.iso <= todayIso() ? when.iso : todayIso(), note, category: quickCategory(type, note), bank: true };
}
function parseQuick(input) {
  let text = String(input || "").replace(/\s+/g, " ").trim().slice(0, 1000);
  if (!text) return { error: "Type something like \u201cchai 20 yesterday\u201d, or paste a bank message." };
  if (/\b(debited|credited|spent|sent|received|withdrawn|deducted|transferred|paid|declined|failed|otp|requested)\b/i.test(text) && /\ba\/c\b|\bacct?\b|\baccount\b|\bbank\b|\bcard\b|\bupi\b|\bref ?no\b|\botp\b/i.test(text)) {
    if (/\b(debited|credited|spent|sent|received|withdrawn|deducted|transferred|paid)\b/i.test(text) || /\b(otp|declined|failed|requested)\b/i.test(text)) {
      const r = /\b(debited|credited|spent|sent|received|withdrawn|deducted|transferred|paid)\b/i.test(text) ? parseBankMessage(text) : parseBankMessage(text + " paid");
      if (r.error || r.amount > 0) return r;
    }
  }
  const when = quickDate(text);
  if (when) text = text.replace(when.text, " ");
  // Amount: a number marked as rupees, otherwise the biggest one ("2 coffees 80", "80 for 2 coffees")
  let best = null;
  for (const m of text.matchAll(/(?<![\w.,])(\u20B9|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d{1,2})?)(k\b)?\s*(\/-|(?:rs\b\.?|rupees\b|inr\b|\u20B9)(?!\s*\d))?(?![\w.]*\w)/gi)) {
    const v = round2(Number(m[2].replace(/,/g, "")) * (m[3] ? 1000 : 1)), marked = !!(m[1] || m[4]);
    if (v > 0 && (!best || (marked && !best.marked) || (marked === best.marked && v > best.v))) best = { v, marked, text: m[0] };
  }
  if (best) text = text.replace(best.text, " ");
  const type = /\b(got|received|salary|stipend|earned|income|refund|cashback)\b/i.test(text) ? "income" : /\b(sip|ppf|elss)\b|^\s*(saved|invested)\b/i.test(text) ? "saving" : "expense";
  const filler = /^(?:\s|[,.:-]|\b(?:spent|paid|got|received|saved|invested|for|on|at|to|from|of|in|a|an)\b)+|(?:\s|[,.:-]|\b(?:for|on|at|to|from|of|in|spent|paid)\b)+$/gi;
  let note = text.replace(filler, "").replace(/\s+/g, " ").trim();
  note = note.charAt(0).toUpperCase() + note.slice(1);
  return { type, amount: best ? best.v : 0, date: when ? when.iso : todayIso(), note, category: quickCategory(type, note) };
}
function quickBlock() {
  if (UI.editingId || !UI.quickMode) return "";
  return `<div class="quick-add" data-enter><label class="fl" for="quickText">Say it in a few words, or paste a bank message</label>
    <div class="flex-gap"><input id="quickText" type="text" autocomplete="off" placeholder="chai 20 yesterday" style="flex:1"/><button type="button" class="btn-primary" style="width:auto;padding:0 16px;font-size:14px" data-click="applyQuick()">Fill</button></div>
    <p id="quickMsg" class="split-hint" role="status"></p></div>`;
}
function applyQuick() {
  const box = document.getElementById("quickText"), msg = document.getElementById("quickMsg"), r = parseQuick(box.value);
  if (r.error) { msg.textContent = r.error; return; }
  fillSheet({ type: r.type, category: r.category, amount: r.amount || "", label: r.note });
  document.getElementById("fDate").value = r.date; drawSummary();
  box.value = "";
  if (!r.amount) { msg.textContent = "No amount found. Type it below."; document.getElementById("fAmount").focus(); return; }
  const twice = DB.txns.some(t => t.type === r.type && t.date === r.date && t.amount === r.amount);
  msg.textContent = `${TYPE_META[r.type].label} ${fmtExact(r.amount)}, ${r.category}, ${fmtDateShort(r.date)}. ${twice ? "You already have an entry with this date and amount, so check it isn't the same one." : "Check it, then add."}`;
  focusEl(document.getElementById("sheetAdd")); // closes the phone keyboard, and a second Enter saves
}

// Home-screen shortcuts (manifest.json) open the app with one of these after the #
const SHORTCUTS = { "#add-expense": ["expense", "fAmount"], "#add-income": ["income", "fAmount"], "#quick-add": ["expense", "quickText"] };
function openShortcut() {
  if (typeof location === "undefined" || !Object.prototype.hasOwnProperty.call(SHORTCUTS, location.hash || "")) return;
  if (!AUTH.user || LOCK.mode || !(AUTH.hasLocal || SYNC.loaded) || isEditing()) return; // tried again on the next redraw
  const [type, field] = SHORTCUTS[location.hash];
  history.replaceState(history.state || null, "", location.pathname); // so a refresh doesn't open the form again
  UI.quickMode = field === "quickText"; openForm(type);
  const el = document.getElementById(field); if (el && el.focus) el.focus();
}
if (window.addEventListener) window.addEventListener("hashchange", openShortcut);
