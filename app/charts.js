// Dompet Keluarga — chart SVG buatan sendiri, tanpa library.
// Mengembalikan string SVG yang siap disisipkan ke halaman.

import { formatRupiah } from './budget.js';

// Donat alokasi anggaran: satu irisan per kategori (tabungan ikut dihitung).
// `items`: [{ label, value, color }]. `centerLabel` tampil di tengah donat.
export function donutChart(items, centerLabel, centerValue) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const cx = 110;
  const cy = 110;
  const r = 88;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const slices = items
    .map((item) => {
      const frac = item.value / total;
      const len = Math.max(0, frac * circ - 2);
      const dash = `${len.toFixed(2)} ${(circ - len).toFixed(2)}`;
      const rot = (offset / total) * 360 - 90;
      offset += item.value;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="30" stroke-dasharray="${dash}" stroke-dashoffset="0" transform="rotate(${rot.toFixed(1)} ${cx} ${cy})"><title>${item.label}: ${formatRupiah(item.value)}</title></circle>`;
    })
    .join('');
  return `<svg viewBox="0 0 220 220" role="img" aria-label="Donat alokasi anggaran" class="chart-donut">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e9e2d4" stroke-width="30"></circle>
  ${slices}
  <text x="${cx}" y="104" text-anchor="middle" class="donut-center-label">${centerLabel}</text>
  <text x="${cx}" y="128" text-anchor="middle" class="donut-center-value">${centerValue}</text>
</svg>`;
}

// Bar chart belanja 6 bulan terakhir dengan garis anggaran.
// `history`: [{ month, spent }], `budgetLine`: angka anggaran belanja bulanan.
export function monthlyBarChart(history, budgetLine) {
  const width = 640;
  const height = 300;
  const padLeft = 64;
  const padBottom = 34;
  const padTop = 18;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(budgetLine, ...history.map((h) => h.spent)) * 1.08;
  const y = (v) => padTop + plotH - (v / maxVal) * plotH;
  const slot = plotW / history.length;
  const barW = Math.min(52, slot * 0.55);

  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const gy = padTop + plotH - f * plotH;
      const label = formatRupiah(maxVal * f, true);
      return `<line x1="${padLeft}" y1="${gy}" x2="${width - 16}" y2="${gy}" class="chart-grid"></line>
  <text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" class="chart-axis">${label}</text>`;
    })
    .join('\n  ');

  const bars = history
    .map((h, i) => {
      const x = padLeft + i * slot + (slot - barW) / 2;
      const over = h.spent > budgetLine;
      const fill = over ? '#a33d4f' : '#2e7d5b';
      return `<rect x="${x.toFixed(1)}" y="${y(h.spent).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(h.spent)).toFixed(1)}" rx="4" fill="${fill}"><title>${h.month}: belanja ${formatRupiah(h.spent)} (anggaran ${formatRupiah(budgetLine)})</title></rect>
  <text x="${(x + barW / 2).toFixed(1)}" y="${(y(h.spent) - 6).toFixed(1)}" text-anchor="middle" class="chart-bar-label">${formatRupiah(h.spent, true)}</text>
  <text x="${(x + barW / 2).toFixed(1)}" y="${height - 12}" text-anchor="middle" class="chart-axis">${h.month}</text>`;
    })
    .join('\n  ');

  const lineY = y(budgetLine);
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart belanja 6 bulan terakhir" class="chart-bars">
  ${grid}
  ${bars}
  <line x1="${padLeft}" y1="${lineY.toFixed(1)}" x2="${width - 16}" y2="${lineY.toFixed(1)}" class="chart-budget-line"></line>
  <text x="${width - 18}" y="${(lineY - 6).toFixed(1)}" text-anchor="end" class="chart-budget-label">Anggaran ${formatRupiah(budgetLine, true)}/bln</text>
</svg>`;
}

// Bar horizontal pemakaian anggaran per kategori (dipakai di dashboard).
// `rows`: [{ label, spent, budget, color, usedPct }] — atau bentuk mentah
// remainingByCategory: [{ category: { name, color }, spent, budget, usedPct }].
export function categoryBars(rows) {
  return rows
    .map((row) => {
      const label = row.label ?? row.category?.name;
      const color = row.color ?? row.category?.color ?? '#64748b';
      const over = row.spent > row.budget;
      const widthPct = Math.min(100, row.usedPct);
      return `<div class="cat-row">
  <div class="cat-head"><span class="cat-dot" style="background:${color}"></span><span class="cat-name">${label}</span><span class="cat-amount">${formatRupiah(row.spent)} <span class="cat-of">/ ${formatRupiah(row.budget, true)}</span></span></div>
  <div class="bar-track"><div class="bar-fill ${over ? 'over' : ''}" style="width:${widthPct}%;background:${color}"></div></div>
  <div class="cat-note">${over ? `Lewat ${formatRupiah(row.spent - row.budget)} dari anggaran` : `Sisa ${formatRupiah(row.budget - row.spent)}`}</div>
</div>`;
    })
    .join('');
}
