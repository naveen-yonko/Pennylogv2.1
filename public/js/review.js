// Year in review.

/* ==================== year in review ==================== */
function reviewYears() {
  const ys = new Set(DB.txns.filter(t => !t.auto && t.date).map(t => t.date.slice(0, 4)));
  ys.add(todayIso().slice(0, 4));
  return [...ys].sort();
}
function reviewData(year) {
  const rows = DB.txns.filter(t => !t.auto && t.date && t.date.slice(0, 4) === year);
  const months = [];
  for (let m = 1; m <= 12; m++) months.push({ key: year + "-" + String(m).padStart(2, "0"), income: 0, spent: 0, saved: 0, count: 0 });
  let income = 0, spent = 0, saved = 0, savedCash = 0, withdrawn = 0;
  rows.forEach(t => {
    const m = months[Number(t.date.slice(5, 7)) - 1]; if (!m) return;
    m.count++;
    if (t.type === "income") { income += t.amount; m.income += t.amount; }
    else if (t.type === "expense") { spent += t.amount; m.spent += t.amount; }
    else if (t.type === "saving") { saved += t.amount; m.saved += t.amount; if (t.source !== "external") savedCash += t.amount; }
    else if (t.type === "withdrawal") withdrawn += t.amount;
  });
  months.forEach(m => { m.net = round2(m.income - m.spent); });
  const active = months.filter(m => m.income > 0 || m.spent > 0);
  const best = active.length ? active.reduce((a, b) => (b.net > a.net ? b : a)) : null;
  const worst = active.length ? active.reduce((a, b) => (b.net < a.net ? b : a)) : null;
  const priciest = active.length ? active.reduce((a, b) => (b.spent > a.spent ? b : a)) : null;
  const expenses = rows.filter(t => t.type === "expense");
  return {
    year, rows, months, income: round2(income), spent: round2(spent), saved: round2(saved), savedCash: round2(savedCash), withdrawn: round2(withdrawn),
    savingsRate: income > 0 ? Math.round((savedCash / income) * 100) : null,
    best, worst, priciest, activeMonths: active.length,
    avgSpend: active.length ? round2(spent / active.length) : 0,
    topExpenses: expenses.slice().sort((a, b) => b.amount - a.amount).slice(0, 5),
    biggestIncome: rows.filter(t => t.type === "income").reduce((a, b) => (!a || b.amount > a.amount ? b : a), null),
    expenses,
  };
}
function openReview() { setTab("review"); }
function setReviewYear(y) { UI.reviewYear = y; render(); }
function viewReview() {
  const years = reviewYears();
  const year = years.includes(UI.reviewYear) ? UI.reviewYear : todayIso().slice(0, 4);
  const d = reviewData(year);
  let html = `<button class="btn-ghost" style="padding:7px 12px;font-size:12.5px;margin-bottom:12px" data-click="setTab('history')">\u2190 Back to History</button>`;
  if (years.length > 1) html += `<div class="chips">${years.map(y => `<button class="chip ${y === year ? "on" : ""}" aria-pressed="${y === year}" data-click="setReviewYear('${y}')">${y}</button>`).join("")}</div>`;
  if (!d.rows.length) return html + `<div class="card"><p class="muted" style="margin:0">Nothing logged in ${year} yet. Once you add entries, your year in review shows up here.</p></div>`;
  html += `<div class="cover" style="margin-bottom:14px"><p style="font-size:12px;opacity:.7;margin:0">${year} in review</p>
    <p class="num" style="font-size:26px;font-weight:700;margin:4px 0 2px">${fmtINR(d.income - d.spent)} <span style="font-size:13px;font-weight:400;opacity:.7">left after spending</span></p>
    <p style="font-size:12px;opacity:.7;margin:0">${d.rows.length} entries across ${d.activeMonths} active month${d.activeMonths === 1 ? "" : "s"}</p></div>`;
  html += `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px">
    ${metricCard("Income", d.income)}${metricCard("Spent", d.spent)}
    ${metricCard("Saved", d.saved, { note: d.withdrawn > 0 ? fmtINR(d.withdrawn) + " withdrawn" : "" })}
    ${metricCard("Savings rate", d.savingsRate === null ? "\u2014" : d.savingsRate + "%", { note: "of income saved from cash" })}</div>`;
  const dot = (c, l) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--ink-soft)"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span>${l}</span>`;
  html += `<div class="card">${sectionLabel("Month by month")}${groupedBars(d.months)}
    <div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap">${dot("var(--income)", "Income")}${dot("var(--expense)", "Spent")}${dot("var(--saving)", "Saved")}</div></div>`;
  const hl = (label, value, sub) => `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span style="font-size:13px;color:var(--ink-soft)">${label}</span><span style="text-align:right"><span class="num" style="font-size:13.5px;font-weight:700">${value}</span>${sub ? `<span style="display:block;font-size:11px;color:var(--ink-faint)">${sub}</span>` : ""}</span></div>`;
  let h = "";
  if (d.best) h += hl("Best month", monthLong(d.best.key), (d.best.net >= 0 ? fmtINR(d.best.net) + " left over" : fmtINR(-d.best.net) + " overspent"));
  if (d.worst && d.worst !== d.best) h += hl("Toughest month", monthLong(d.worst.key), (d.worst.net >= 0 ? fmtINR(d.worst.net) + " left over" : fmtINR(-d.worst.net) + " overspent"));
  if (d.priciest) h += hl("Highest spending", monthLong(d.priciest.key), fmtINR(d.priciest.spent) + " spent");
  h += hl("Average spend a month", fmtINR(d.avgSpend), "over " + d.activeMonths + " active month" + (d.activeMonths === 1 ? "" : "s"));
  if (d.biggestIncome) h += hl("Biggest income", fmtINR(d.biggestIncome.amount), esc(d.biggestIncome.category) + " \u00b7 " + fmtDateFull(d.biggestIncome.date));
  html += `<div class="card">${sectionLabel("Highlights")}${h}</div>`;
  html += needsWantsCard(d.expenses, "Needs vs wants \u00b7 " + year, d.income);
  html += categoryBreakdownCard(d.expenses, "Where your money went \u00b7 " + year);
  if (d.topExpenses.length) {
    html += `<div class="card">${sectionLabel("Biggest expenses")}${d.topExpenses.map(t => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span style="min-width:0"><span style="display:block;font-size:13px">${esc(t.note || t.category)}</span><span style="display:block;font-size:11px;color:var(--ink-faint)">${esc(t.category)} \u00b7 ${fmtDateFull(t.date)}</span></span><span class="num" style="font-weight:700;font-size:13.5px;color:var(--expense);flex-shrink:0">${fmtINR(t.amount)}</span></div>`).join("")}</div>`;
  }
  return html;
}
