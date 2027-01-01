// Needs vs wants, undo toast, budget alerts.

/* ==================== needs vs wants ==================== */
// An expense can carry kind: "need" or "want" (anything else = not tagged yet)
const KIND_META = { need: { label: "Needs", color: "var(--income)", tint: "var(--income-tint)" }, want: { label: "Wants", color: "var(--withdraw)", tint: "var(--withdraw-tint)" } };
const KIND_DEFAULTS = { Rent: "need", Utilities: "need", Health: "need", Transport: "need", Shopping: "want", Entertainment: "want" }; // only a starting suggestion
function kindBlock(type) {
  if (type !== "expense") return "";
  const k = UI.formKind || "";
  const b = (v, l, cls) => `<button type="button" class="srcbtn ${k === v ? cls : ""}" aria-pressed="${k === v}" data-click="setFormKind('${v}')">${l}</button>`;
  return `<div><label class="fl" id="kindLabel">Need or want? (optional)</label><div class="flex-gap" id="kindButtons" role="group" aria-labelledby="kindLabel">${b("need", "Need", "on-income")}${b("want", "Want", "on-external")}</div>
    <p style="font-size:12px;color:var(--ink-faint);margin:6px 0 0">Needs are things you can't skip, like rent or medicine. Tap again to clear.</p></div>`;
}
function refreshKind() { const w = document.getElementById("kindWrap"); if (w) keepFocus(() => { w.innerHTML = kindBlock(UI.formType); }); drawSummary(); }
function setFormKind(k) { UI.formKind = UI.formKind === k ? "" : k; UI.kindTouched = true; refreshKind(); }
// Pre-selects what you chose last time for this category (or a sensible starting guess), until you pick yourself
function suggestKind() {
  if (UI.formType !== "expense" || UI.kindTouched) return;
  const sel = document.getElementById("fCategory"), cat = sel ? sel.value : "";
  const last = DB.txns.find(t => t.type === "expense" && t.category === cat && (t.kind === "need" || t.kind === "want"));
  UI.formKind = last ? last.kind : (KIND_DEFAULTS[cat] || "");
  refreshKind();
}
function kindTotals(list) {
  let need = 0, want = 0, none = 0;
  list.forEach(t => { if (t.type !== "expense" || t.auto) return; if (t.kind === "need") need += t.amount; else if (t.kind === "want") want += t.amount; else none += t.amount; });
  need = round2(need); want = round2(want); none = round2(none);
  return { need, want, none, total: round2(need + want + none) };
}
function kindMonthly(n) {
  const lists = new Map();
  for (let i = n - 1; i >= 0; i--) lists.set(monthKeyOffset(-i), []);
  DB.txns.forEach(t => { const list = t.date && lists.get(t.date.slice(0, 7)); if (list) list.push(t); });
  return [...lists].map(([key, list]) => ({ key, ...kindTotals(list) }));
}
function stackedKindBars(data) {
  const w = 300, h = 110, slot = w / data.length, bw = Math.min(26, slot * 0.55);
  const max = Math.max(1, ...data.map(d => d.total));
  let bars = "";
  data.forEach((d, i) => {
    const x = slot * i + (slot - bw) / 2; let y = h;
    [[d.need, KIND_META.need.color, "Needs"], [d.want, KIND_META.want.color, "Wants"], [d.none, "var(--ink-faint)", "Not tagged"]].forEach(([v, c, l]) => {
      if (!(v > 0)) return;
      const bh = Math.max(2, (v / max) * (h - 8)); y -= bh;
      bars += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="2" fill="${c}" ${l === "Not tagged" ? 'opacity=".45"' : ""}><title>${l}, ${monthLabel(d.key)}: ${fmtINR(v)}</title></rect>`;
    });
    bars += `<text x="${slot * i + slot / 2}" y="${h + 13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${monthLabel(d.key)}</text>`;
  });
  return `<svg ${chartAlt("Needs and wants by month", data.map(d => `${monthLabel(d.key)} needs ${fmtINR(d.need)}, wants ${fmtINR(d.want)}, not tagged ${fmtINR(d.none)}`))} width="100%" viewBox="0 0 ${w} ${h + 18}" style="display:block"><line x1="0" y1="${h}" x2="${w}" y2="${h}" stroke="var(--line)" stroke-width="1"/>${bars}</svg>`;
}
function needsWantsCard(list, title, income) {
  const k = kindTotals(list);
  if (!(k.total > 0)) return "";
  const tagged = k.need + k.want;
  const pct = (v) => Math.round((v / k.total) * 100);
  const seg = (v, c, o) => v > 0 ? `<div style="width:${(v / k.total) * 100}%;background:${c};${o ? "opacity:.45;" : ""}"></div>` : "";
  const row = (label, v, c) => `<div style="display:flex;align-items:center;gap:8px;font-size:13.5px;padding:4px 0"><span style="width:9px;height:9px;border-radius:50%;background:${c};flex-shrink:0"></span><span style="flex:1;color:var(--ink-soft)">${label}</span><span class="num" style="font-weight:700">${fmtINR(v)}</span><span style="width:34px;text-align:right;color:var(--ink-faint);font-size:12.5px">${pct(v)}%</span></div>`;
  let html = `<div class="card">${sectionLabel(title)}`;
  if (tagged > 0) {
    html += `<div style="display:flex;height:14px;border-radius:7px;overflow:hidden;background:var(--track);margin-bottom:10px">${seg(k.need, KIND_META.need.color)}${seg(k.want, KIND_META.want.color)}${seg(k.none, "var(--ink-faint)", true)}</div>`;
    html += row("Needs", k.need, KIND_META.need.color) + row("Wants", k.want, KIND_META.want.color);
    if (k.none > 0) html += row("Not tagged yet", k.none, "var(--ink-faint)");
    if (income > 0) html += `<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0">Needs are ${Math.round((k.need / income) * 100)}% of your income and wants ${Math.round((k.want / income) * 100)}%. A common rule of thumb is about 50% needs and 30% wants.</p>`;
  } else {
    html += `<p class="muted" style="margin:0">Nothing is tagged yet. Mark each expense as a need or a want and this fills in.</p>`;
  }
  return html + `</div>`;
}
function untaggedCard(list) {
  const rows = list.filter(t => t.type === "expense" && !t.auto && t.kind !== "need" && t.kind !== "want").sort((a, b) => b.amount - a.amount);
  if (!rows.length) return "";
  const btn = (id, v, l) => `<button data-click="setKind('${id}','${v}')" style="border:1px solid var(--line-strong);background:var(--card);color:${KIND_META[v].color};border-radius:11px;min-height:40px;padding:5px 13px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit">${l}</button>`;
  return `<div class="card">${sectionLabel("Tag your spending")}
    <p class="muted" style="margin:0 0 8px">${rows.length} expense${rows.length === 1 ? "" : "s"} (${fmtINR(rows.reduce((a, t) => a + t.amount, 0))}) not tagged. Biggest first:</p>
    ${rows.slice(0, 8).map(t => `<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)"><span style="flex:1;min-width:0"><span style="display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.note || t.category)}</span><span style="display:block;font-size:12px;color:var(--ink-faint)">${esc(t.category)} \u00b7 ${fmtDateFull(t.date)}</span></span><span class="num" style="font-weight:700;font-size:14px;flex-shrink:0">${fmtINR(t.amount)}</span>${btn(t.id, "need", "Need")}${btn(t.id, "want", "Want")}</div>`).join("")}
    ${rows.length > 8 ? `<p class="muted" style="margin:8px 0 0">${rows.length - 8} more. Tag these and the rest appear.</p>` : ""}</div>`;
}
function setKind(id, kind) {
  const t = DB.txns.find(x => x.id === id);
  if (!t || t.type !== "expense" || (kind !== "need" && kind !== "want")) return;
  t.kind = kind; saveDB(); render();
}
function needsWantsTrendCard() {
  const data = kindMonthly(6);
  if (!data.some(d => d.need > 0 || d.want > 0)) return "";
  const dot = (c, l) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink-soft)"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span>${l}</span>`;
  return `<div class="card">${sectionLabel("Needs vs wants \u00b7 last 6 months")}${stackedKindBars(data)}<div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap">${dot(KIND_META.need.color, "Needs")}${dot(KIND_META.want.color, "Wants")}${dot("var(--ink-faint)", "Not tagged")}</div></div>`;
}

/* ==================== toast, undo and budget alerts ==================== */
let UNDO = null, toastTimer = null;
function takeSnap() { return JSON.stringify({ txns: DB.txns, goals: DB.goals, recurring: DB.recurring }); }
function hideToast() {
  clearTimeout(toastTimer); UNDO = null;
  const el = document.getElementById("toast");
  if (el) { el.className = "toast"; el.innerHTML = ""; }
}
// snap = state from before the change; passing it adds an Undo button (valid until the next save or ~8 seconds)
function showToast(msg, snap) {
  clearTimeout(toastTimer);
  UNDO = snap ? { snap, saves: SAVES } : null;
  const el = document.getElementById("toast");
  if (el) {
    el.innerHTML = `<span>${esc(msg)}</span>${snap ? `<button data-click="doUndo()">Undo</button>` : ""}`;
    el.className = "toast show";
  }
  toastTimer = setTimeout(hideToast, snap ? 8000 : 5000);
}
function doUndo() {
  if (!UNDO) return;
  const snap = UNDO.snap; hideToast();
  DB = normalizeDB(JSON.parse(snap));
  saveDB(); render();
}
function budgetFor(cat) {
  const b = DB.goals.monthlyBudgets || {};
  return Object.prototype.hasOwnProperty.call(b, cat) ? Number(b[cat]) || 0 : 0;
}
function budgetPct(cat) {
  const b = budgetFor(cat);
  if (b <= 0) return null;
  return ((computeStats().byCat[cat] || 0) / b) * 100;
}
function budgetStatus(stats) {
  const budgets = DB.goals.monthlyBudgets || {}, out = [];
  const allPct = overallPct();
  const total = allPct !== null ? [{ cat: "Total budget", spent: stats.monthExpenseReal, budget: DB.goals.overallBudget, pct: allPct, over: allPct >= 100 }] : [];
  Object.keys(budgets).forEach(cat => {
    const budget = Number(budgets[cat]) || 0;
    if (budget <= 0) return;
    const spent = stats.byCat[cat] || 0, pct = (spent / budget) * 100;
    if (pct >= 80) out.push({ cat, spent, budget, pct, over: pct >= 100 });
  });
  return total.concat(out.sort((a, b) => b.pct - a.pct));
}
function budgetAlertsCard(stats) {
  const items = budgetStatus(stats), tone = (i) => i.over ? "var(--danger)" : i.pct >= 80 ? "var(--withdraw)" : "var(--saving)";
  if (!items.length) return "";
  const rows = items.map(i => `<div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:5px">
        <span style="font-size:14px;font-weight:600">${esc(i.cat)}</span>
        <span style="font-size:13px;color:${tone(i)};font-weight:700">${i.over ? fmtINR(round2(i.spent - i.budget)) + " over" : fmtINR(round2(i.budget - i.spent)) + " left"}</span>
      </div>
      <div class="track"><div class="fill" style="width:${Math.min(100, i.pct)}%;background:${tone(i)}"></div></div>
      <p style="font-size:12px;color:var(--ink-faint);margin:4px 0 0">${fmtINR(i.spent)} of ${fmtINR(i.budget)}, ${Math.round(i.pct)}% used</p>
    </div>`).join("");
  return `<div class="card">${sectionLabel("Budget this month")}${rows}<button class="btn-text" data-click="setTab('goals')">Change budgets</button></div>`;
}
