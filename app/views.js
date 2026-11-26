// Dompet Keluarga — HTML tiap halaman, dibangun dari data.
// Setiap fungsi menerima `state` (transaksi, anggaran, tujuan, tagihan)
// dan mengembalikan string HTML. Semua nilai dari pengguna di-escape.

import { CATEGORIES, GOALS, HOUSEHOLD, MONTHLY_HISTORY, PRESETS, RULE_503020 } from './data.js';
import {
  formatDateShort,
  formatRupiah,
  filterTransactions,
  monthlyNeededForGoal,
  monthSummary,
  nearBudgetCategories,
  overBudgetCategories,
  pctOfIncome,
  remainingByCategory,
  rule503020Split,
  transactionMonths,
} from './budget.js';
import { categoryBars, donutChart, monthlyBarChart } from './charts.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function categoryName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}

function categoryColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#64748b';
}

// ---------- Dashboard ----------

export function dashboard(state) {
  const { transactions, budgets } = state;
  const summary = monthSummary(transactions, budgets);
  const over = overBudgetCategories(transactions, budgets);
  const near = nearBudgetCategories(transactions, budgets);
  const rows = remainingByCategory(transactions, budgets)
    .filter((r) => r.category.kind !== 'save')
    .map((r) => ({ label: r.category.name, color: r.category.color, spent: r.spent, budget: r.budget, usedPct: r.usedPct }));
  const donutItems = CATEGORIES.map((c) => ({ label: c.name, value: budgets[c.id] || 0, color: c.color }));
  const savingGoal = GOALS[0];
  const savingPct = Math.round((savingGoal.saved / savingGoal.target) * 100);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);

  const alerts = over
    .map(
      (o) => `<li class="alert over"><strong>${escape(o.category.name)} lewat anggaran.</strong> Sudah ${formatRupiah(o.spent)} dari ${formatRupiah(o.budget)} — kelebihan ${formatRupiah(o.over)}. Kurangi jajan minggu ini atau geser dari kategori lain.</li>`,
    )
    .concat(
      near.map(
        (n) => `<li class="alert near"><strong>${escape(n.category.name)} hampir habis.</strong> Terpakai ${n.ratio >= 1 ? '100' : Math.round(n.ratio * 100)}% dari ${formatRupiah(n.budget)} — sisa ${formatRupiah(n.budget - n.spent)} sampai akhir bulan.</li>`,
      ),
    );
  const alertBlock =
    alerts.length > 0
      ? `<section class="card alerts"><h2>Peringatan bulan ini</h2><ul>${alerts.join('')}</ul></section>`
      : `<section class="card alerts ok"><h2>Peringatan bulan ini</h2><p>Semua kategori masih dalam anggaran. Bagus — pertahankan sampai akhir bulan.</p></section>`;

  return `<h1>Dashboard — ${escape(HOUSEHOLD.monthLabel)}</h1>
<p class="lede">${escape(HOUSEHOLD.name)} · ${escape(HOUSEHOLD.members)} · Penghasilan ${formatRupiah(HOUSEHOLD.incomeMonthly)}/bulan</p>

<section class="stat-grid">
  <div class="stat"><span class="stat-label">Penghasilan</span><strong class="stat-value">${formatRupiah(summary.income)}</strong><span class="stat-sub">gaji + penghasilan lain</span></div>
  <div class="stat"><span class="stat-label">Belanja bulan ini</span><strong class="stat-value">${formatRupiah(summary.spent)}</strong><span class="stat-sub">${pctOfIncome(summary.spent)}% dari penghasilan · ${transactions.length} transaksi</span></div>
  <div class="stat"><span class="stat-label">Ditabung</span><strong class="stat-value">${formatRupiah(summary.saving)}</strong><span class="stat-sub">${pctOfIncome(summary.saving)}% dari penghasilan</span></div>
  <div class="stat highlight"><span class="stat-label">Sisa bulan ini</span><strong class="stat-value">${formatRupiah(summary.remaining)}</strong><span class="stat-sub">${summary.remaining >= 0 ? 'Masih ada — simpan sebagai cadangan' : 'Minus! Belanja sudah melewati penghasilan'}</span></div>
</section>

<div class="two-col">
  <section class="card">
    <h2>Alokasi anggaran</h2>
    ${donutChart(donutItems, 'Total rencana', formatRupiah(HOUSEHOLD.incomeMonthly, true))}
    <ul class="legend">${CATEGORIES.map((c) => `<li><span class="cat-dot" style="background:${c.color}"></span>${escape(c.name)}<span class="legend-amount">${formatRupiah(budgets[c.id] || 0, true)} · ${pctOfIncome(budgets[c.id] || 0)}%</span></li>`).join('')}</ul>
    <p class="card-link"><a href="#/planner">Ubah alokasi di Perencana &rarr;</a></p>
  </section>

  <section class="card">
    <h2>Pemakaian per kategori</h2>
    ${categoryBars(rows)}
    <p class="card-link"><a href="#/tracker">Lihat semua transaksi &rarr;</a></p>
  </section>
</div>

${alertBlock}

<div class="two-col">
  <section class="card">
    <h2>Tabungan berjalan</h2>
    <p><strong>${escape(savingGoal.name)}</strong> — ${formatRupiah(savingGoal.saved)} dari ${formatRupiah(savingGoal.target)} (${savingPct}%)</p>
    <div class="bar-track big"><div class="bar-fill" style="width:${savingPct}%;background:#15803d"></div></div>
    <p class="muted">Kurang ${formatRupiah(savingGoal.target - savingGoal.saved)} lagi. Dengan menabung ${formatRupiah(budgets.tabungan || 0)}/bulan, target tercapai sekitar ${monthsToFinish(savingGoal, budgets.tabungan || 0)}.</p>
    <p class="card-link"><a href="#/goals">Semua tujuan tabungan &rarr;</a></p>
  </section>

  <section class="card">
    <h2>Tagihan belum lunas</h2>
    ${unpaid.length === 0 ? '<p>Semua tagihan bulan ini sudah lunas.</p>' : `<p><strong>${unpaid.length} tagihan</strong> belum dibayar, total <strong>${formatRupiah(unpaidTotal)}</strong>:</p><ul class="bill-mini">${unpaid.map((b) => `<li>${escape(b.name)} — ${formatRupiah(b.amount)} <span class="muted">(jatuh tempo ${b.dueDay} Nov)</span></li>`).join('')}</ul>`}
    <p class="card-link"><a href="#/bills">Tagihan &amp; laporan &rarr;</a></p>
  </section>
</div>`;
}

function monthsToFinish(goal, perMonth) {
  if (!perMonth || perMonth <= 0) return 'belum bisa dihitung';
  const left = goal.target - goal.saved;
  const n = Math.ceil(left / perMonth);
  return n <= 1 ? 'bulan ini' : `${n} bulan lagi`;
}

// ---------- Perencana anggaran ----------

export function planner(state, draft) {
  const budgets = draft.budgets;
  const split = rule503020Split(budgets);
  const total = split.total;
  const remaining = HOUSEHOLD.incomeMonthly - total;
  const presetButtons = Object.entries(PRESETS)
    .map(
      ([key, p]) =>
        `<button type="button" class="preset ${draft.preset === key ? 'active' : ''}" data-preset="${key}"><strong>${escape(p.label)}</strong><span>${escape(p.desc)}</span></button>`,
    )
    .join('');

  const sliders = CATEGORIES.map((c) => {
    const value = budgets[c.id] || 0;
    return `<div class="slider-row">
  <label for="slider-${c.id}"><span class="cat-dot" style="background:${c.color}"></span>${escape(c.name)} <span class="muted">— ${escape(c.hint)}</span></label>
  <div class="slider-line">
    <input type="range" id="slider-${c.id}" data-category="${c.id}" min="0" max="3000000" step="50000" value="${value}">
    <output id="out-${c.id}" class="slider-value">${formatRupiah(value)}</output>
  </div>
  <span class="slider-pct">${pctOfIncome(value)}% dari penghasilan</span>
</div>`;
  }).join('');

  return `<h1>Perencana anggaran</h1>
<p class="lede">Geser tiap kategori sampai totalnya pas dengan penghasilan ${formatRupiah(HOUSEHOLD.incomeMonthly)}/bulan. Aturan 50/30/20 jadi patokan: kebutuhan 50%, keinginan 30%, tabungan 20%.</p>

<section class="card">
  <h2>Preset keluarga</h2>
  <div class="preset-grid">${presetButtons}</div>
</section>

<section class="card">
  <h2>Atur tiap kategori</h2>
  ${sliders}
</section>

<section class="card total-card ${remaining < 0 ? 'over' : ''}">
  <h2>Total rencana</h2>
  <p class="total-line">Total dialokasikan: <strong id="plan-total">${formatRupiah(total)}</strong> dari penghasilan ${formatRupiah(HOUSEHOLD.incomeMonthly)}</p>
  <p class="total-line">Sisa belum dialokasikan: <strong id="plan-remaining">${formatRupiah(remaining)}</strong></p>
  <p id="plan-warning" class="total-warning">${remaining < 0 ? `Rencana melebihi penghasilan sebesar ${formatRupiah(-remaining)} — turunkan salah satu kategori.` : remaining > 0 ? `Masih ada ${formatRupiah(remaining)} yang belum dialokasikan — masukkan ke tabungan atau dana darurat.` : 'Pas! Seluruh penghasilan sudah dialokasikan.'}</p>
  <div class="rule-503020">
    <div><span class="rule-label">Kebutuhan</span><strong>${split.needPct}%</strong><span class="muted">target ${RULE_503020.need}% · ${formatRupiah(split.need, true)}</span></div>
    <div><span class="rule-label">Keinginan</span><strong>${split.wantPct}%</strong><span class="muted">target ${RULE_503020.want}% · ${formatRupiah(split.want, true)}</span></div>
    <div><span class="rule-label">Tabungan</span><strong>${split.savePct}%</strong><span class="muted">target ${RULE_503020.save}% · ${formatRupiah(split.save, true)}</span></div>
  </div>
  <div class="button-row">
    <button type="button" id="save-plan" class="btn primary">Simpan rencana ini</button>
    <button type="button" id="reset-plan" class="btn">Kembali ke rencana awal</button>
  </div>
  <p id="plan-saved" class="saved-note" hidden>Rencana tersimpan — dashboard dan laporan ikut memakai angka ini.</p>
</section>`;
}

// ---------- Pelacak pengeluaran ----------

export function tracker(state, filter) {
  const { transactions } = state;
  const shown = filterTransactions(transactions, filter.category, filter.month);
  const totalShown = shown.reduce((s, t) => s + t.amount, 0);
  const months = transactionMonths(transactions);
  const monthOptions = months
    .map((m) => `<option value="${m}" ${filter.month === m ? 'selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
  const categoryOptions = CATEGORIES.filter((c) => c.kind !== 'save')
    .map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${escape(c.name)}</option>`)
    .join('');

  const rows = shown
    .map(
      (t) => `<tr>
  <td>${formatDateShort(t.date)}</td>
  <td><span class="cat-dot" style="background:${categoryColor(t.category)}"></span>${escape(categoryName(t.category))}</td>
  <td class="amount">${formatRupiah(t.amount)}</td>
  <td>${escape(t.note)}</td>
  <td class="row-actions"><button type="button" class="btn small" data-edit="${t.id}">Ubah</button> <button type="button" class="btn small danger" data-delete="${t.id}">Hapus</button></td>
</tr>`,
    )
    .join('');

  return `<h1>Pelacak pengeluaran</h1>
<p class="lede">Catat setiap rupiah yang keluar. Total di bawah ini dihitung langsung dari transaksi — angka yang sama muncul di dashboard.</p>

<section class="card">
  <h2 id="form-title">Tambah pengeluaran</h2>
  <form id="tx-form" class="tx-form">
    <input type="hidden" id="tx-id" value="">
    <label>Tanggal <input type="date" id="tx-date" value="2026-11-26" required></label>
    <label>Kategori
      <select id="tx-category">${CATEGORIES.filter((c) => c.kind !== 'save').map((c) => `<option value="${c.id}">${escape(c.name)}</option>`).join('')}</select>
    </label>
    <label>Jumlah (Rp) <input type="number" id="tx-amount" min="1000" step="1000" placeholder="150000" required></label>
    <label>Catatan <input type="text" id="tx-note" maxlength="80" placeholder="Contoh: Pasar pagi — sayur &amp; lauk"></label>
    <button type="submit" class="btn primary" id="tx-submit">Tambah transaksi</button>
    <button type="button" class="btn" id="tx-cancel" hidden>Batal ubah</button>
  </form>
  <p id="tx-message" class="saved-note" hidden></p>
</section>

<section class="card">
  <h2>Daftar transaksi</h2>
  <div class="filter-row">
    <label>Filter kategori
      <select id="filter-category"><option value="all" ${filter.category === 'all' ? 'selected' : ''}>Semua kategori</option>${categoryOptions}</select>
    </label>
    <label>Filter bulan
      <select id="filter-month"><option value="all" ${filter.month === 'all' ? 'selected' : ''}>Semua bulan</option>${monthOptions}</select>
    </label>
    <p class="running-total">Total yang tampil: <strong id="tx-total">${formatRupiah(totalShown)}</strong> · ${shown.length} transaksi</p>
  </div>
  ${shown.length === 0 ? '<p>Belum ada transaksi untuk filter ini.</p>' : `<div class="table-wrap"><table class="tx-table">
    <thead><tr><th>Tanggal</th><th>Kategori</th><th>Jumlah</th><th>Catatan</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`}
</section>`;
}

function monthLabel(key) {
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const [y, m] = key.split('-').map(Number);
  return `${months[m - 1]} ${y}`;
}

// ---------- Tujuan tabungan ----------

export function goals(state) {
  const savingPerMonth = state.budgets.tabungan || 0;
  const cards = GOALS.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const need = monthlyNeededForGoal(g);
    const reach = monthsToFinish(g, savingPerMonth);
    return `<article class="card goal-card">
  <h2>${escape(g.name)}</h2>
  <p class="goal-numbers"><strong>${formatRupiah(g.saved)}</strong> dari ${formatRupiah(g.target)} <span class="muted">(${pct}%)</span></p>
  <div class="bar-track big"><div class="bar-fill" style="width:${pct}%;background:#15803d"></div></div>
  <p class="muted">${escape(g.note)}</p>
  <dl class="goal-facts">
    <dt>Kurang</dt><dd>${formatRupiah(need.left)}</dd>
    <dt>Target tanggal</dt><dd>${formatDateShort(g.deadline)}</dd>
    <dt>Waktu tersisa</dt><dd>${need.months} bulan</dd>
    <dt>Harus nabung</dt><dd><strong>${formatRupiah(need.perMonth)}/bulan</strong> agar tepat waktu</dd>
  </dl>
  <p class="muted">Dengan alokasi tabungan sekarang (${formatRupiah(savingPerMonth)}/bulan), target ini tercapai sekitar <strong>${reach}</strong>.</p>
</article>`;
  }).join('');

  return `<h1>Tujuan tabungan</h1>
<p class="lede">Tiga target keluarga Prasetyo. Kalkulator di bawah tiap kartu menghitung berapa yang harus ditabung per bulan sampai tanggal target — berdasarkan tanggal hari ini, 26 November 2026.</p>
<div class="goal-grid">${cards}</div>
<section class="card">
  <h2>Cara keluarga ini menabung</h2>
  <ol class="tips">
    <li><strong>Tabung di awal bulan, bukan dari sisa.</strong> Rp 1 jt langsung dipindah ke rekening terpisah tiap tanggal 1 — sebelum belanja apa pun.</li>
    <li><strong>Satu tujuan, satu rekening.</strong> Dana darurat tidak dicampur dengan uang liburan, supaya tidak terpakai diam-diam.</li>
    <li><strong>Naikkan Rp 50 rb tiap kali gaji naik.</strong> Kenaikan kecil yang tidak terasa, tapi mempercepat semua target.</li>
    <li><strong>Uang tak terduga masuk ke dana darurat dulu.</strong> THR, bonus, atau uang kembalian besar langsung menambah saldo, bukan belanja.</li>
  </ol>
  <p class="card-link"><a href="#/planner">Atur alokasi tabungan di Perencana &rarr;</a></p>
</section>`;
}

// ---------- Tagihan & laporan ----------

export function bills(state) {
  const { transactions, budgets, bills } = state;
  const totalBills = bills.reduce((s, b) => s + b.amount, 0);
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = totalBills - unpaidTotal;
  const spendingBudget = CATEGORIES.filter((c) => c.kind !== 'save').reduce((s, c) => s + (budgets[c.id] || 0), 0);
  const comparison = remainingByCategory(transactions, budgets)
    .filter((r) => r.category.kind !== 'save')
    .sort((a, b) => b.spent - a.spent);

  const billRows = bills
    .map(
      (b) => `<tr>
  <td>${escape(b.name)}<br><span class="muted">${escape(b.note)}</span></td>
  <td class="amount">${formatRupiah(b.amount)}</td>
  <td>${b.dueDay} Nov 2026</td>
  <td>${b.paid ? '<span class="badge paid">Lunas</span>' : '<span class="badge due">Belum dibayar</span>'}</td>
  <td>${b.paid ? '' : `<button type="button" class="btn small" data-pay="${b.id}">Tandai lunas</button>`}</td>
</tr>`,
    )
    .join('');

  const compareRows = comparison
    .map(
      (r) => `<tr>
  <td><span class="cat-dot" style="background:${r.category.color}"></span>${escape(r.category.name)}</td>
  <td class="amount">${formatRupiah(r.spent)}</td>
  <td class="amount">${formatRupiah(r.budget)}</td>
  <td class="amount ${r.remaining < 0 ? 'negative' : 'positive'}">${r.remaining < 0 ? '−' : '+'}${formatRupiah(Math.abs(r.remaining))}</td>
</tr>`,
    )
    .join('');

  return `<h1>Tagihan &amp; laporan</h1>
<p class="lede">Tagihan rutin bulan November 2026 dan laporan belanja 6 bulan terakhir — dibandingkan langsung dengan anggaran yang direncanakan.</p>

<section class="card">
  <h2>Tagihan bulan ini</h2>
  <p>Total tagihan <strong>${formatRupiah(totalBills)}</strong> · sudah lunas ${formatRupiah(paidTotal)} · belum dibayar <strong>${formatRupiah(unpaidTotal)}</strong> (${unpaid.length} tagihan).</p>
  <div class="table-wrap"><table class="tx-table">
    <thead><tr><th>Tagihan</th><th>Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead>
    <tbody>${billRows}</tbody>
  </table></div>
  <p class="muted">Tombol “Tandai lunas” mengubah status dan tersimpan di peramban ini.</p>
</section>

<section class="card">
  <h2>Belanja 6 bulan terakhir</h2>
  ${monthlyBarChart(MONTHLY_HISTORY, spendingBudget)}
  <p class="muted">Batang merah = bulan yang belanjanya melewati anggaran belanja (${formatRupiah(spendingBudget)}/bulan). Rata-rata 6 bulan: <strong>${formatRupiah(Math.round(MONTHLY_HISTORY.reduce((s, h) => s + h.spent, 0) / MONTHLY_HISTORY.length))}</strong>. Bulan paling boros: September 2026 (${formatRupiah(7450000)}) — ada biaya masuk sekolah anak.</p>
</section>

<section class="card">
  <h2>Belanja vs anggaran — November 2026</h2>
  <div class="table-wrap"><table class="tx-table">
    <thead><tr><th>Kategori</th><th>Belanja</th><th>Anggaran</th><th>Selisih</th></tr></thead>
    <tbody>${compareRows}</tbody>
  </table></div>
  <p class="muted">Tiga kategori melewati anggaran bulan ini: belanja harian, makan di luar, dan hiburan. Total belanja ${formatRupiah(monthSummary(transactions, budgets).spent)} dari anggaran belanja ${formatRupiah(spendingBudget)}.</p>
</section>`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1>
<p>Tidak ada halaman di alamat ini. Kembali ke <a href="#/">dashboard</a>, atau pilih dari menu di atas.</p>`;
}
