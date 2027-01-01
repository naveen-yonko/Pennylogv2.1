// Loans, lending and the People view.

/* ==================== people (all loans with one person) ==================== */
function personKey(name) { return String(name || "").trim().toLowerCase(); }
function loanPeople() {
  const by = Object.create(null); // a plain {} breaks for someone called "constructor"
  (DB.goals.loans || []).forEach(l => {
    const k = personKey(l.lender) || "(no name)";
    (by[k] = by[k] || { key: k, name: String(l.lender || "").trim() || "No name", loans: [] }).loans.push(l);
  });
  return Object.values(by).map(p => {
    let lent = 0, borrowed = 0, lentInt = 0, borInt = 0, openCount = 0;
    p.loans.forEach(l => {
      if (l.status === "closed") return;
      const s = loanStats(l); openCount++;
      if (isLend(l)) { lent += s.outstanding; lentInt += s.interestDue; } else { borrowed += s.outstanding; borInt += s.interestDue; }
    });
    const owedToYou = round2(lent + lentInt), youOwe = round2(borrowed + borInt);
    return { ...p, lent, borrowed, lentInt, borInt, owedToYou, youOwe, net: round2(owedToYou - youOwe), openCount, closedCount: p.loans.length - openCount };
  }).sort((a, b) => ((b.openCount > 0) - (a.openCount > 0)) || (Math.abs(b.net) - Math.abs(a.net)) || a.name.localeCompare(b.name));
}
function togglePerson(enc) { const k = decodeURIComponent(enc); UI.personOpen = UI.personOpen === k ? null : k; render(); }
function viewPeople() {
  const people = loanPeople();
  if (!people.length) return `<div class="card"><p class="muted" style="margin:0">Add a loan (money you borrowed or lent) and each person shows up here, with everything between the two of you in one place.</p></div>`;
  const toYou = people.reduce((a, p) => a + p.owedToYou, 0), youOwe = people.reduce((a, p) => a + p.youOwe, 0);
  let html = `<div class="card">${sectionLabel("Across all people", "rupee")}
    <div style="display:flex;gap:12px">
      <div style="flex:1"><p style="font-size:12.5px;color:var(--ink-soft);margin:0">Owed to you</p><p class="num" style="font-size:20px;font-weight:700;margin:2px 0 0;color:var(--saving)">${fmtINR(toYou)}</p></div>
      <div style="flex:1"><p style="font-size:12.5px;color:var(--ink-soft);margin:0">You owe</p><p class="num" style="font-size:20px;font-weight:700;margin:2px 0 0;color:var(--danger)">${fmtINR(youOwe)}</p></div>
    </div></div>`;
  people.forEach(p => {
    const open = UI.personOpen === p.key;
    const status = p.openCount === 0 ? { t: "All settled", c: "var(--ink-faint)" } : p.net > 0 ? { t: "Owes you " + fmtINR(p.net), c: "var(--saving)" } : p.net < 0 ? { t: "You owe " + fmtINR(-p.net), c: "var(--danger)" } : { t: "Even", c: "var(--ink-soft)" };
    html += `<div class="card" style="padding:14px 16px">
      <button aria-expanded="${open}" data-click="togglePerson('${encodeURIComponent(p.key).replace(/'/g, "%27")}')" style="all:unset;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%">
        <span style="min-width:0"><span style="display:block;font-size:15px;font-weight:700">${esc(p.name)}</span><span style="display:block;font-size:12.5px;color:var(--ink-soft)">${p.openCount} open \u00b7 ${p.closedCount} settled</span></span>
        <span class="num" style="font-size:15px;font-weight:700;color:${status.c};flex-shrink:0">${status.t}</span>
      </button>`;
    if (open) {
      const line = (l, v, c) => `<div style="display:flex;justify-content:space-between;font-size:13.5px;padding:3px 0"><span style="color:var(--ink-soft)">${l}</span><span class="num" style="font-weight:600;color:${c || "var(--ink)"}">${v}</span></div>`;
      html += `<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line)">
        ${p.lent || p.lentInt ? line("You lent (still out)", fmtINR(p.lent)) + (p.lentInt ? line("Interest due to you", fmtINR(p.lentInt), "var(--brass)") : "") : ""}
        ${p.borrowed || p.borInt ? line("You borrowed (still owed)", fmtINR(p.borrowed)) + (p.borInt ? line("Interest you owe", fmtINR(p.borInt), "var(--danger)") : "") : ""}
        ${p.openCount === 0 ? `<p class="muted" style="margin:4px 0 0">Nothing outstanding.</p>` : ""}
      </div>`;
    }
    html += `</div>`;
    if (open) {
      p.loans.filter(l => l.status !== "closed").forEach(l => { html += loanCard(l, loanStats(l)); });
      html += closedLoansHtml(p.loans.filter(l => l.status === "closed").map(l => ({ l, s: loanStats(l) })));
    }
  });
  return html;
}

/* ==================== loans (money you borrowed or lent) ==================== */
// Each loan has `dir`: "borrow" (you owe; the default for older loans) or "lend" (owed to you).
// `lender` holds the other person's name in both cases.
function loanById(id) { return (DB.goals.loans || []).find(l => l.id === id); }
function isLend(loan) { return !!loan && loan.dir === "lend"; }
function loanTypes(loan) { return isLend(loan) ? { out: "lend", back: "collect", interest: "income" } : { out: "borrow", back: "repay", interest: "expense" }; }
// Same day next month(s); 31 Jan + 1 month = 28/29 Feb
function addMonthsIso(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const total = (m - 1) + n;
  const ty = y + Math.floor(total / 12), tm = ((total % 12) + 12) % 12;
  const day = Math.min(d, new Date(ty, tm + 1, 0).getDate());
  return ty + "-" + String(tm + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}
// Interest is charged every full month on what was still outstanding at the start of that month
function loanEntries(id) {
  if (!RC) return DB.txns.filter(t => t.loanId === id);
  return once("byLoan", () => { const m = new Map(); DB.txns.forEach(t => { const l = m.get(t.loanId); if (l) l.push(t); else m.set(t.loanId, [t]); }); return m; }).get(id) || [];
}
function loanStats(loan) {
  const today = todayIso();
  const asOf = (loan.status === "closed" && loan.closedDate && loan.closedDate < today) ? loan.closedDate : today;
  const ty = loanTypes(loan);
  const mine = loanEntries(loan.id), reps = mine.filter(t => t.type === ty.back);
  const repaid = reps.reduce((sum, t) => sum + t.amount, 0);
  const outstanding = Math.max(0, round2(loan.principal - repaid));
  const rate = Number(loan.rate) || 0;
  let accrued = 0, cycles = 0;
  if (rate > 0) {
    for (let n = 1; n <= 600; n++) {
      if (addMonthsIso(loan.date, n) > asOf) break;
      const start = addMonthsIso(loan.date, n - 1);
      const base = loan.principal - reps.filter(t => t.date <= start).reduce((sum, t) => sum + t.amount, 0);
      accrued += Math.max(0, base) * rate / 100;
      cycles = n;
    }
  }
  const interestPaid = mine.filter(t => t.type === ty.interest).reduce((sum, t) => sum + t.amount, 0);
  let interestDue = accrued - interestPaid - (loan.status === "closed" ? loan.waived || 0 : 0); // waiving is part of closing
  interestDue = interestDue < 1 ? 0 : Math.round(interestDue);
  const monthly = Math.round(outstanding * rate / 100);
  const nextDate = (rate > 0 && outstanding > 0 && loan.status !== "closed") ? addMonthsIso(loan.date, cycles + 1) : null;
  return { outstanding, repaid, accrued, interestPaid, interestDue, monthly, nextDate, rate, totalOwed: outstanding + interestDue };
}
// A loan closes itself once nothing is outstanding, and reopens if a payment is undone
function refreshLoanStatus(loan) {
  const s = loanStats(loan);
  if (s.outstanding === 0 && s.interestDue === 0) {
    if (loan.status !== "closed") {
      const dates = DB.txns.filter(t => t.loanId === loan.id).map(t => t.date).sort();
      loan.status = "closed"; loan.closedDate = dates.length ? dates[dates.length - 1] : todayIso(); loan.waived = 0;
    }
  } else if (loan.status === "closed") { loan.status = "open"; loan.closedDate = null; loan.waived = 0; }
}
function openDebts(dir) { return DB.goals.loans.filter(l => l.status !== "closed" && (dir === "lend" ? isLend(l) : !isLend(l))).map(l => ({ l, s: loanStats(l) })); }
function openLoans() { return openDebts("borrow"); } // money you owe
function openLends() { return openDebts("lend"); }   // money owed to you
// Which loans you could close right now with the money in hand. Highest interest comes first, and
// cash is never "spent" on an interest-free loan while a costlier loan is still out of reach.
function loanSuggestions(cashInHand) {
  const open = openLoans().sort((a, b) => (b.s.rate - a.s.rate) || (a.s.totalOwed - b.s.totalOwed));
  let cash = cashInHand;
  const canClose = [];
  let short = null;
  for (const o of open) {
    if (cash > 0 && o.s.totalOwed <= cash) { cash = round2(cash - o.s.totalOwed); canClose.push({ ...o, cashAfter: cash }); }
    else if (o.s.rate > 0 && cashInHand > 0) { short = o; break; }
  }
  return { canClose, short, shortBy: short ? short.s.totalOwed - cash : 0 };
}
function suggestionHtml(sg, withButtons) {
  let h = "";
  sg.canClose.forEach(c => {
    const l = c.l, s = c.s;
    const detail = s.rate > 0 ? `${fmtINR(s.outstanding)} + ${fmtINR(s.interestDue)} interest. Closing it stops ${fmtINR(s.monthly)} of interest every month.` : "It's interest-free, so there's no rush, but you can clear it.";
    h += `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><p style="font-size:14px;margin:0 0 3px"><strong>You can close ${esc(l.lender)} now</strong> for ${fmtINR(s.totalOwed)}.</p><p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 ${withButtons ? 8 : 0}px">${detail} You'd have ${fmtINR(c.cashAfter)} left.</p>${withButtons ? `<button class="btn-primary" style="padding:8px 14px;font-size:13.5px;width:auto;background:var(--loan)" data-click="openLoanPay('${l.id}','close')">Close ${esc(l.lender)}</button>` : ""}</div>`;
  });
  if (sg.short) h += `<p style="font-size:13px;color:var(--ink-soft);margin:10px 0 0">You're ${fmtINR(sg.shortBy)} short of closing <strong>${esc(sg.short.l.lender)}</strong> (${fmtINR(sg.short.s.totalOwed)}), which costs ${fmtINR(sg.short.s.monthly)} every month.</p>`;
  return h;
}

function homeLoansCard(stats) {
  const open = openLoans(), lends = openLends();
  let h = "";
  if (open.length) {
    const owed = open.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = open.reduce((sum, o) => sum + o.s.interestDue, 0);
    const sg = loanSuggestions(stats.cashInHand);
    h += `<div class="card">${sectionLabel("Money you owe","rupee")}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="num" style="font-size:20px;font-weight:700">${fmtINR(owed)}</span><span style="font-size:13px;color:var(--ink-soft)">${open.length} open loan${open.length === 1 ? "" : "s"}</span></div>
      ${due > 0 ? `<p style="font-size:13px;color:var(--danger);margin:4px 0 0">${fmtINR(due)} interest due now</p>` : ""}`;
    if (sg.canClose.length) h += suggestionHtml({ canClose: sg.canClose.slice(0, 1), short: null }, false);
    h += `<button class="btn-ghost" style="width:100%;margin-top:12px;padding:9px;font-size:13.5px" data-click="setLoanView('owe');setTab('loans')">See details</button></div>`;
  }
  if (lends.length) {
    const lent = lends.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = lends.reduce((sum, o) => sum + o.s.interestDue, 0);
    h += `<div class="card">${sectionLabel("Owed to you","rupee")}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="num" style="font-size:20px;font-weight:700">${fmtINR(lent)}</span><span style="font-size:13px;color:var(--ink-soft)">${lends.length} ${lends.length === 1 ? "person" : "people"}</span></div>
      ${due > 0 ? `<p style="font-size:13px;color:var(--brass);margin:4px 0 0">${fmtINR(due)} interest due to you</p>` : ""}
      <button class="btn-ghost" style="width:100%;margin-top:12px;padding:9px;font-size:13.5px" data-click="setLoanView('owed');setTab('loans')">See details</button></div>`;
  }
  return h;
}

function viewLoans(stats) {
  const view = UI.loanView === "owed" ? "owed" : UI.loanView === "people" ? "people" : "owe";
  const chip = (k, label) => `<button class="chip ${view === k ? "on" : ""}" aria-pressed="${view === k}" data-click="setLoanView('${k}')">${label}</button>`;
  let html = `<div class="chips">${chip("owe", "I owe")}${chip("owed", "Owed to me")}${chip("people", "People")}</div>`;
  if (view === "people") return html + viewPeople();
  html = `<div class="flex-gap" style="margin-bottom:14px"><button class="btn-primary" style="flex:1;background:var(--loan)" data-click="openLoanForm('lend')">I lent money</button><button class="btn-ghost" style="flex:1" data-click="openLoanForm('borrow')">I borrowed money</button></div>` + html;
  const debts = openLoans(), lends = openLends();
  if (debts.length && lends.length) {
    const net = lends.reduce((a, o) => a + o.s.totalOwed, 0) - debts.reduce((a, o) => a + o.s.totalOwed, 0);
    html += `<div class="card">${sectionLabel("Overall","rupee")}<p style="font-size:14px;margin:0">${net >= 0 ? `Others owe you <strong>${fmtINR(net)}</strong> more than you owe them.` : `You owe <strong>${fmtINR(-net)}</strong> more than others owe you.`}</p></div>`;
  }
  return html + (view === "owed" ? owedSection() : oweSection(stats));
}

function closedLoansHtml(list) {
  if (!list.length) return "";
  let html = `<div class="card">${sectionLabel("Closed loans")}`;
  list.forEach(o => {
    html += `<div class="row" style="cursor:default"><div><p style="font-size:14px;margin:0">${esc(o.l.lender)}</p><p style="font-size:12.5px;color:var(--ink-soft);margin:0">${fmtINR(o.l.principal)}${o.s.interestPaid ? ` + ${fmtINR(o.s.interestPaid)} interest` : ""} \u00b7 closed ${o.l.closedDate ? fmtDateShort(o.l.closedDate) : ""}</p></div>
      <div style="display:flex;align-items:center;gap:8px"><button aria-expanded="${UI.loanOpenId === o.l.id}" class="btn-ghost" style="padding:5px 10px;font-size:12.5px" data-click="toggleLoanActivity('${o.l.id}')">Details</button><button data-click="deleteLoan('${o.l.id}')" aria-label="Delete loan" style="border:none;background:none;cursor:pointer;padding:3px;color:var(--ink-faint)">${icon("trash",14)}</button></div></div>`;
    if (UI.loanOpenId === o.l.id) html += loanActivityHtml(o.l);
  });
  return html + `</div>`;
}

function oweSection(stats) {
  const loans = DB.goals.loans.filter(l => !isLend(l));
  if (!loans.length) return `<div class="card"><p class="muted" style="margin:0">Borrowed money from a friend or a lender? Add it here. It isn't counted as income, it stays on this page until you pay it back, and you can track monthly interest too.</p></div>`;
  const open = openLoans(), closed = loans.filter(l => l.status === "closed").map(l => ({ l, s: loanStats(l) }));
  let html = "";
  if (open.length) {
    const owed = open.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = open.reduce((sum, o) => sum + o.s.interestDue, 0);
    const monthly = open.reduce((sum, o) => sum + o.s.monthly, 0);
    html += `<div class="card">${sectionLabel("You owe","rupee")}
      <p class="num" style="font-size:26px;font-weight:700;margin:0">${fmtINR(owed + due)}</p>
      <p style="font-size:13px;color:var(--ink-soft);margin:4px 0 0">${fmtINR(owed)} borrowed${due > 0 ? ` + <span style="color:var(--danger)">${fmtINR(due)} interest due</span>` : ""}${monthly > 0 ? ` \u00b7 costs ${fmtINR(monthly)} a month` : ""}</p></div>`;
    const sg = loanSuggestions(stats.cashInHand);
    if (sg.canClose.length || sg.short) html += `<div class="card">${sectionLabel("Smart suggestion","bolt")}${suggestionHtml(sg, true)}</div>`;
    open.forEach(o => html += loanCard(o.l, o.s));
  }
  return html + closedLoansHtml(closed);
}

function owedSection() {
  const loans = DB.goals.loans.filter(l => isLend(l));
  if (!loans.length) return `<div class="card"><p class="muted" style="margin:0">Lent money to a friend? Add it here so you don't forget. It isn't counted as spending, it stays on this page until it comes back, and you can track monthly interest too.</p></div>`;
  const open = openLends(), closed = loans.filter(l => l.status === "closed").map(l => ({ l, s: loanStats(l) }));
  let html = "";
  if (open.length) {
    const lent = open.reduce((sum, o) => sum + o.s.outstanding, 0);
    const due = open.reduce((sum, o) => sum + o.s.interestDue, 0);
    const monthly = open.reduce((sum, o) => sum + o.s.monthly, 0);
    html += `<div class="card">${sectionLabel("Owed to you","rupee")}
      <p class="num" style="font-size:26px;font-weight:700;margin:0">${fmtINR(lent + due)}</p>
      <p style="font-size:13px;color:var(--ink-soft);margin:4px 0 0">${fmtINR(lent)} lent${due > 0 ? ` + <span style="color:var(--brass)">${fmtINR(due)} interest due to you</span>` : ""}${monthly > 0 ? ` \u00b7 earns ${fmtINR(monthly)} a month` : ""}</p></div>`;
    open.forEach(o => html += loanCard(o.l, o.s));
  }
  return html + closedLoansHtml(closed);
}

// Opens the phone's share menu with a friendly message (or copies it). PennyLog sends nothing itself.
async function askForMoney(id) {
  const l = loanById(id); if (!l) return;
  const what = (l.note || "").replace(/^Split: /, ""), text = `Hi ${l.lender}, a quick reminder about the ${fmtExact(loanStats(l).totalOwed)}${what ? " for " + what : ""}. Thanks!`;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); showToast("Message copied. Paste it in any chat."); } catch (e) { prompt("Copy this message:", text); }
}
// From an entry in a list to the loan it belongs to
function showLoan(id) {
  const l = loanById(id); if (!l) return;
  UI.loanView = isLend(l) ? "owed" : "owe"; UI.loanOpenId = id; setTab("loans");
  const el = document.getElementById("loan-" + id); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" });
}
function loanActivityHtml(loan) {
  const acts = DB.txns.filter(t => t.loanId === loan.id).sort((a, b) => b.date.localeCompare(a.date));
  if (!acts.length) return `<p class="muted" style="margin:8px 0">No activity yet.</p>`;
  const label = (t) => ({ borrow: "Borrowed", repay: "Principal repaid", lend: "Lent", collect: "Principal collected", expense: "Interest paid", income: "Interest received" })[t.type] || t.type;
  return `<div style="background:var(--paper);border-radius:10px;padding:4px 10px;margin:8px 0">${acts.map(t => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;font-size:13.5px"><span>${label(t)} <span style="color:var(--ink-faint)">\u00b7 ${fmtDateShort(t.date)}</span></span><span style="display:flex;align-items:center;gap:8px"><span class="num" style="font-weight:700">${fmtINR(t.amount)}</span><button data-click="undoLoanTxn('${t.id}')" aria-label="Remove" style="border:none;background:none;cursor:pointer;padding:2px;color:var(--ink-faint)">${icon("trash",13)}</button></span></div>`).join("")}</div>`;
}

function loanCard(loan, s) {
  const hasRate = s.rate > 0, lend = isLend(loan);
  return `<div class="card" id="loan-${loan.id}">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
      <div style="min-width:0"><p style="font-size:15px;font-weight:700;margin:0">${esc(loan.lender)}</p>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:2px 0 0">${lend ? "Lent" : "Borrowed"} ${fmtINR(loan.principal)} on ${fmtDateShort(loan.date)}${loan.note ? " \u00b7 " + esc(loan.note) : ""}</p></div>
      <span class="pill" style="background:${hasRate ? "var(--brass-tint)" : "var(--saving-tint)"};color:${hasRate ? "var(--brass)" : "var(--saving)"};flex-shrink:0">${hasRate ? esc(String(loan.rate)) + "% / month" : "No interest"}</span>
    </div>
    <div class="flex-gap" style="margin-bottom:8px">
      <div class="metric" style="flex:1"><p style="font-size:12px;color:var(--ink-soft);margin:0 0 3px">${lend ? "Still owed to you" : "You still owe"}</p><p class="num" style="font-size:17px;font-weight:700;margin:0">${fmtINR(s.outstanding)}</p></div>
      ${hasRate ? `<div class="metric" style="flex:1"><p style="font-size:12px;color:var(--ink-soft);margin:0 0 3px">${lend ? "Interest due to you" : "Interest due now"}</p><p class="num" style="font-size:17px;font-weight:700;margin:0;color:${s.interestDue > 0 ? (lend ? "var(--brass)" : "var(--danger)") : "var(--ink)"}">${fmtINR(s.interestDue)}</p></div>` : ""}
    </div>
    ${hasRate && s.nextDate ? `<p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 4px">${lend ? "Earns" : "Costs"} ${fmtINR(s.monthly)} every month \u00b7 next interest on ${fmtDateShort(s.nextDate)}</p>` : ""}
    ${s.repaid || s.interestPaid ? `<p style="font-size:12.5px;color:var(--ink-faint);margin:0 0 4px">${lend ? "Received" : "Paid"} so far: ${fmtINR(s.repaid)} principal${hasRate ? ` \u00b7 ${fmtINR(s.interestPaid)} interest` : ""}</p>` : ""}
    <div class="flex-gap" style="margin-top:10px;flex-wrap:wrap">
      ${hasRate ? `<button class="btn-ghost" style="flex:1;padding:9px 6px;font-size:13.5px" data-click="openLoanPay('${loan.id}','interest')">${lend ? "Got interest" : "Pay interest"}</button>` : ""}
      <button class="btn-ghost" style="flex:1;padding:9px 6px;font-size:13.5px" data-click="openLoanPay('${loan.id}','principal')">${lend ? "Got money back" : "Repay"}</button>
      <button class="btn-primary" style="flex:1;padding:9px 6px;font-size:13.5px;width:auto;background:var(--loan)" data-click="openLoanPay('${loan.id}','close')">${lend ? "Mark as paid" : "Close loan"}</button>
    </div>
    ${lend && s.totalOwed > 0 ? `<button class="btn-text" data-click="askForMoney('${loan.id}')">${icon("share", 15)} Ask ${esc(loan.lender)} for ${fmtExact(s.totalOwed)}</button>` : ""}
    <div style="display:flex;justify-content:space-between;margin-top:10px">
      <button aria-expanded="${UI.loanOpenId === loan.id}" data-click="toggleLoanActivity('${loan.id}')" style="background:none;border:none;color:var(--ink-soft);font-size:13px;cursor:pointer;padding:0;font-family:inherit">${UI.loanOpenId === loan.id ? "Hide activity" : "Show activity"}</button>
      <button data-click="deleteLoan('${loan.id}')" aria-label="Delete loan" style="border:none;background:none;cursor:pointer;padding:2px;color:var(--ink-faint)">${icon("trash",14)}</button>
    </div>
    ${UI.loanOpenId === loan.id ? loanActivityHtml(loan) : ""}
  </div>`;
}

function viewLoanSheet() {
  const lend = UI.loanFormDir === "lend";
  const accts = DB.goals.accounts;
  const def = acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount;
  return `<div class="sheet-backdrop" data-click="closeLoanForm()"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shLoan" tabindex="-1" data-enter data-click="">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <p id="shLoan" style="font-size:16px;font-weight:700;margin:0">${lend ? "Lend money" : "Add a loan"}</p>
      <button data-click="closeLoanForm()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close",18)}</button>
    </div>
    <p class="muted" style="margin:0 0 14px">${lend ? "Money you gave to someone. It isn't counted as spending, and you'll see it here until it's paid back to you." : "Money you borrowed. It is not counted as income, and you'll see it here until it's paid back."}</p>
    <div style="display:flex;flex-direction:column;gap:12px">
      <div><label class="fl" for="loanLender">${lend ? "Who did you lend to?" : "Who did you borrow from?"}</label><input id="loanLender" type="text" placeholder="${lend ? "e.g. Arun, cousin" : "e.g. Ravi, Mom, Muthoot"}"/></div>
      <div class="flex-gap">
        <div style="flex:1"><label class="fl" for="loanAmount">Amount (\u20B9)</label><input id="loanAmount" type="number" min="0" step="100" placeholder="0" data-input="updateLoanPreview()"/></div>
        <div style="flex:1"><label class="fl" for="loanDate">Date</label><input id="loanDate" type="date" value="${todayIso()}"/></div>
      </div>
      <div><label class="fl" for="loanType">Interest</label><select id="loanType" data-change="onLoanTypeChange()"><option value="none">No interest (friend / family)</option><option value="monthly">Monthly interest</option></select></div>
      <div id="loanRateWrap" style="display:none"><label class="fl" for="loanRate">Interest per month (%)</label><input id="loanRate" type="number" min="0" step="0.1" placeholder="e.g. 2" data-input="updateLoanPreview()"/><p id="loanPreview" style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0"></p><p style="font-size:12px;color:var(--ink-faint);margin:4px 0 0">Charged every full month on what is still outstanding. ${lend ? "They can pay just the interest each month and keep the principal." : "You can pay just the interest each month and keep the principal."}</p></div>
      <div><label class="fl" for="loanAccount">${lend ? "Money paid from" : "Money received into"}</label><select id="loanAccount">${accts.map(a => `<option value="${esc(a.id)}" ${a.id === def ? "selected" : ""}>${esc(a.name)}</option>`).join("")}<option value="">${lend ? "Don't take from my accounts (I lent it before tracking)" : "Don't add to my accounts (I already had this money)"}</option></select></div>
      <div><label class="fl" for="loanNote">Note (optional)</label><input id="loanNote" type="text" placeholder="${lend ? "e.g. for his fees" : "e.g. for laptop"}"/></div>
      <p id="loanError" role="alert" style="font-size:13px;color:var(--danger);margin:0;display:none"></p>
    </div>
    <div class="flex-gap" style="margin-top:18px"><button data-click="closeLoanForm()" class="btn-ghost" style="flex:1">Cancel</button><button data-click="submitLoan()" class="btn-primary" style="flex:1;background:var(--loan)">${lend ? "Add" : "Add loan"}</button></div>
  </div></div>`;
}

function viewLoanPaySheet() {
  const p = UI.loanPay, loan = loanById(p.id);
  if (!loan) return "";
  const lend = isLend(loan);
  const s = loanStats(loan);
  const def = acctById(UI.lastAccount) ? UI.lastAccount : DB.goals.defaultAccount;
  const titles = lend ? { interest: "Interest received", principal: "Money collected back", close: "Mark as fully paid back" } : { interest: "Pay interest", principal: "Repay what you owe", close: "Close this loan" };
  let body = "";
  if (p.mode === "interest") {
    body = `<p class="muted" style="margin:0 0 12px">Interest only. ${lend ? "They'll still owe you" : "You'll still owe"} ${fmtINR(s.outstanding)} afterwards.</p>
      <div><label class="fl" for="lpAmount">Interest amount (\u20B9)</label><input id="lpAmount" type="number" min="0" step="1" value="${s.interestDue || s.monthly}"/></div>`;
  } else if (p.mode === "principal") {
    body = `<p class="muted" style="margin:0 0 12px">${lend ? "They owe you" : "You owe"} ${fmtINR(s.outstanding)}${s.interestDue ? ` plus ${fmtINR(s.interestDue)} interest (${lend ? "received" : "paid"} separately)` : ""}.</p>
      <div><label class="fl" for="lpAmount">${lend ? "Amount collected" : "Amount to repay"} (\u20B9)</label><input id="lpAmount" type="number" min="0" step="1" value="${s.outstanding}"/></div>`;
  } else {
    body = `<div style="display:flex;justify-content:space-between;font-size:14px;padding:4px 0"><span style="color:var(--ink-soft)">${lend ? "Still owed to you" : "Borrowed amount still owed"}</span><span class="num" style="font-weight:700">${fmtINR(s.outstanding)}</span></div>
      ${s.rate > 0 ? `<div style="margin-top:8px"><label class="fl" for="lpInterest">${lend ? "Interest received now" : "Interest to pay now"} (\u20B9)</label><input id="lpInterest" type="number" min="0" step="1" value="${s.interestDue}" data-input="updateCloseTotal()"/><p style="font-size:12px;color:var(--ink-faint);margin:5px 0 0">Interest due is ${fmtINR(s.interestDue)}. Lower it if ${lend ? "you waived" : "the lender waived"} some.</p></div>` : ""}
      <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;padding-top:10px;margin-top:10px;border-top:1px solid var(--line)"><span>${lend ? "Total to receive" : "Total to pay"}</span><span class="num" id="lpTotal">${fmtINR(s.totalOwed)}</span></div>`;
  }
  const btn = lend ? { close: "Collect & close", interest: "Receive interest", principal: "Collect" } : { close: "Pay & close", interest: "Pay interest", principal: "Repay" };
  return `<div class="sheet-backdrop" data-click="closeLoanPay()"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shLoanPay" tabindex="-1" data-enter data-click="">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <p id="shLoanPay" style="font-size:16px;font-weight:700;margin:0">${titles[p.mode]} \u00b7 ${esc(loan.lender)}</p>
      <button data-click="closeLoanPay()" aria-label="Close" style="border:none;background:none;cursor:pointer;color:var(--ink-soft);padding:4px">${icon("close",18)}</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px">
      ${body}
      <div><label class="fl" for="lpAccount">${lend ? "Receive into" : "Pay from"}</label><select id="lpAccount">${accountOptions(def)}</select></div>
      <div><label class="fl" for="lpDate">Date</label><input id="lpDate" type="date" value="${todayIso()}"/></div>
      <p id="lpError" role="alert" style="font-size:13px;color:var(--danger);margin:0;display:none"></p>
    </div>
    <div class="flex-gap" style="margin-top:18px"><button data-click="closeLoanPay()" class="btn-ghost" style="flex:1">Cancel</button><button data-click="submitLoanPay()" class="btn-primary" style="flex:1;background:var(--loan)">${btn[p.mode]}</button></div>
  </div></div>`;
}
