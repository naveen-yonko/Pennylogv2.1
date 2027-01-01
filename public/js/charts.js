// Shared page pieces and charts.

/* ==================== render helpers ==================== */
function sparkline(data) {
  if (!data || data.every(d=>d===0)) return "";
  const w=84,h=34,pad=3;
  const max = Math.max(...data.map(Math.abs),1);
  const step = (w-pad*2)/(data.length-1);
  const pts = data.map((d,i)=>`${pad+i*step},${h/2-(d/max)*(h/2-pad)}`).join(" ");
  return `<svg ${chartAlt("Cash in and out, last " + data.length + " days", ["today " + fmtINR(data[data.length-1]), "total " + fmtINR(data.reduce((s, d) => s + d, 0))])} width="${w}" height="${h}" style="flex-shrink:0">
    <line x1="0" y1="${h/2}" x2="${w}" y2="${h/2}" stroke="rgba(251,248,242,0.15)" stroke-width="1"/>
    <polyline points="${pts}" fill="none" stroke="#C9A85E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
function trendChart(months) {
  const w=300,h=90,barW=26,gap=(w-barW*months.length)/(months.length+1);
  const below = months.some(m => m.leftover < 0), zero = below ? h/2 : h-2, room = below ? h/2-6 : h-10; // space under the line only if a month ended below zero
  const max = Math.max(...months.map(m=>Math.abs(m.leftover)),1000);
  let bars = "";
  months.forEach((m,i)=>{
    const barH = Math.max(2,(Math.abs(m.leftover)/max)*room);
    const x = gap+i*(barW+gap);
    const positive = m.leftover>=0;
    const y = positive ? zero-barH : zero;
    bars += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="5" fill="${positive?'var(--saving)':'var(--expense)'}" opacity="${i === months.length-1 ? 1 : 0.55}"/>
      <text x="${x+barW/2}" y="${h+13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${monthLabel(m.key)}</text>`;
  });
  return `<svg ${chartAlt("Month-end balance", months.map(m => `${monthLabel(m.key)} ${fmtINR(m.leftover)}`))} width="100%" viewBox="0 0 ${w} ${h+18}" style="display:block">
    <line x1="0" y1="${zero}" x2="${w}" y2="${zero}" stroke="var(--line)" stroke-width="1"/>${bars}
  </svg>`;
}

/* ==================== charts ==================== */
// Text version of a chart for screen readers
function chartAlt(title, points) { return `role="img" aria-label="${esc(title + ": " + points.join("; "))}"`; }
const DONUT_COLORS = ["var(--ink-soft)", "var(--brass-solid)", "var(--income)", "var(--loan)", "var(--saving)", "var(--plum)", "var(--expense)", "var(--withdraw)"];
function chartMonthsData(n) {
  const ledger = buildLedger(), out = [];
  for (let i = n - 1; i >= 0; i--) {
    const key = monthKeyOffset(-i), m = ledger.find(x => x.key === key);
    out.push({ key, income: m ? m.income : 0, spent: m ? m.spent : 0, saved: m ? m.saved : 0 });
  }
  return out;
}
function groupedBars(data) {
  const w = 300, h = 110, gap = 3, slot = w / data.length, bw = Math.max(3, Math.min(7, (slot - 4 - gap * 2) / 3)), groupW = bw * 3 + gap * 2;
  const max = Math.max(1, ...data.flatMap(d => [d.income, d.spent, d.saved]));
  let bars = "";
  data.forEach((d, i) => {
    const x0 = slot * i + (slot - groupW) / 2;
    [[d.income, "var(--income)", "Income"], [d.spent, "var(--expense)", "Spent"], [d.saved, "var(--saving)", "Saved"]].forEach(([v, c, l], j) => {
      const bh = v > 0 ? Math.max(2, (v / max) * (h - 8)) : 0;
      bars += `<rect x="${x0 + j * (bw + gap)}" y="${h - bh}" width="${bw}" height="${bh}" rx="2" fill="${c}"><title>${l}, ${monthLabel(d.key)}: ${fmtINR(v)}</title></rect>`;
    });
    bars += `<text x="${slot * i + slot / 2}" y="${h + 13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${monthLabel(d.key)}</text>`;
  });
  return `<svg ${chartAlt("Income, spent and saved by month", data.map(d => `${monthLabel(d.key)} income ${fmtINR(d.income)}, spent ${fmtINR(d.spent)}, saved ${fmtINR(d.saved)}`))} width="100%" viewBox="0 0 ${w} ${h + 18}" style="display:block"><line x1="0" y1="${h}" x2="${w}" y2="${h}" stroke="var(--line)" stroke-width="1"/>${bars}</svg>`;
}
function incomeSpendCard() {
  const data = chartMonthsData(6);
  if (data.every(d => !d.income && !d.spent && !d.saved)) return "";
  const avg = (k) => fmtINR(data.reduce((s, d) => s + d[k], 0) / data.length);
  const dot = (c, l) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink-soft)"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span>${l}</span>`;
  return `<div class="card">${sectionLabel("Income vs spending \u00b7 last 6 months")}${groupedBars(data)}
    <div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap">${dot("var(--income)", "Income")}${dot("var(--expense)", "Spent")}${dot("var(--saving)", "Saved")}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0">Average a month: income ${avg("income")} \u00b7 spent ${avg("spent")} \u00b7 saved ${avg("saved")}</p>
  </div>`;
}
function categoryBreakdownCard(list, title) {
  const by = Object.create(null);
  list.forEach(t => { by[t.category] = (by[t.category] || 0) + t.amount; });
  let items = Object.entries(by).sort((a, b) => b[1] - a[1]);
  if (!items.length) return "";
  if (items.length > 6) items = items.slice(0, 5).concat([["Others", items.slice(5).reduce((s, [, v]) => s + v, 0)]]);
  const total = items.reduce((s, [, v]) => s + v, 0);
  if (!(total > 0)) return "";
  const r = 40, C = 2 * Math.PI * r;
  let off = 0, segs = "", legend = "";
  const used = new Set(), colorFor = (c) => { // the category's own colour, or the next free one if two would match
    const own = (catLook(c) || {}).color, col = own && !used.has(own) ? own : DONUT_COLORS.find(x => !used.has(x)) || "var(--ink-faint)";
    used.add(col); return col;
  };
  items.forEach(([c, v], i) => {
    const len = (v / total) * C, col = colorFor(c), pct = Math.round((v / total) * 100);
    segs += `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="13" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 50 50)"><title>${esc(c)}: ${fmtINR(v)}</title></circle>`;
    off += len;
    const go = c !== "Others" && c !== CLEARANCE_CATEGORY; legend += `<${go ? `button data-cat="${esc(c)}" data-click="showCategory(this)"` : "div"} class="legend-row"><span style="width:9px;height:9px;border-radius:50%;background:${col};flex-shrink:0"></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink-soft)">${esc(c)}</span><span class="num" style="font-weight:700">${fmtINR(v)}</span><span style="width:34px;text-align:right;color:var(--ink-faint);font-size:12.5px">${pct}%</span></${go ? "button" : "div"}>`;
  });
  return `<div class="card">${sectionLabel(title)}
    <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
      <svg ${chartAlt(title, items.map(([c, v]) => `${c} ${fmtINR(v)} (${Math.round((v / total) * 100)}%)`))} viewBox="0 0 100 100" width="124" height="124" style="flex-shrink:0;margin:0 auto">${segs}
        <text x="50" y="47" text-anchor="middle" font-size="7" fill="var(--ink-faint)">Total</text>
        <text x="50" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)">${fmtINR(total)}</text></svg>
      <div style="flex:1;min-width:190px">${legend}</div>
    </div></div>`;
}
function metricCard(label, value, opts) {
  opts = opts || {};
  let deltaHtml = "";
  if (opts.delta !== null && opts.delta !== undefined) {
    const good = opts.deltaGood === "up" ? opts.delta >= 0 : opts.delta <= 0;
    const color = good ? "var(--saving)" : "var(--expense)";
    const arrow = opts.delta === 0 ? "Same as" : (opts.delta > 0 ? `\u2191 ${Math.abs(opts.delta)}% vs` : `\u2193 ${Math.abs(opts.delta)}% vs`);
    deltaHtml = `<p style="font-size:12px;margin:3px 0 0;color:${color}">${arrow} last month</p>`;
  }
  const noteHtml = opts.note ? `<p style="font-size:12px;margin:3px 0 0;color:var(--ink-soft)">${esc(opts.note)}</p>` : "";
  const color = opts.highlight && value < 0 ? "var(--danger)" : "var(--ink)";
  return `<div class="metric">
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 5px">${esc(label)}</p>
    <p class="num" style="font-size:18px;font-weight:700;margin:0;color:${color}">${typeof value === "string" ? esc(value) : fmtINR(value)}</p>
    ${deltaHtml}${noteHtml}
  </div>`;
}
function txnRow(t, editable) {
  const meta = TYPE_META[t.type], look = txnLook(t);
  if (t.auto) editable = false; // automatic rows can't be changed
  const clickAttr = editable && t.loanId ? `data-click="showLoan('${t.loanId}')"` : editable ? `data-click="openEdit('${t.id}')"` : "";
  const autoTag = t.auto ? `<span class="pill" style="background:var(--brass-tint);color:var(--brass);margin-left:6px;vertical-align:1px">Auto</span>` : "";
  const extTag = (t.type === "saving" && t.source === "external") ? `<span class="pill" style="background:var(--brass-tint);color:var(--brass);margin-left:6px;vertical-align:1px">Not from my accounts</span>` : "";
  const kindTag = (t.type === "expense" && (t.kind === "need" || t.kind === "want")) ? `<span class="pill" style="background:${KIND_META[t.kind].tint};color:${KIND_META[t.kind].color};margin-left:6px;vertical-align:1px">${t.kind === "need" ? "Need" : "Want"}</span>` : "";
  const wdTag = t.type === "withdrawal" ? `<span class="pill" style="background:var(--withdraw-tint);color:var(--withdraw);margin-left:6px;vertical-align:1px">To cash</span>` : "";
  const tag = editable ? "button" : "div";
  return `<${tag} class="row" ${clickAttr} style="${editable?'':'cursor:default'}">
    <div style="display:flex;align-items:center;gap:11px;min-width:0;flex:1">
      <span class="icon-badge tinted" style="--c:${look.color}">${icon(look.icon,17)}</span>
      <div style="min-width:0;text-align:left">
        <p style="font-size:15px;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)">${esc(titleOf(t))}${kindTag}${extTag}${wdTag}${autoTag}</p>
        <p style="font-size:12.5px;color:var(--ink-faint);margin:0">${fmtDateShort(t.date)}${acctPart(t)}${t.note?` \u00b7 ${esc(t.note)}`:""}</p>
      </div>
    </div>
    <span class="num" style="font-size:15px;font-weight:700;color:${t.type === "expense" && !t.auto ? "var(--ink)" : meta.color};flex-shrink:0">${meta.sign}${fmtINR(t.amount)}</span>
  </${tag}>`;
}
function sectionLabel(text, iconName) {
  return `<div class="section-label" role="heading" aria-level="2">${iconName?icon(iconName,15):""}<span>${esc(text)}</span></div>`;
}
