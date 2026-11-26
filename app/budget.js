// Dompet Keluarga — logika hitung anggaran.
// Fungsi murni: menerima data dari data.js (atau state yang disimpan),
// mengembalikan angka yang dipakai semua halaman. Tidak menyentuh DOM.

import { CATEGORIES, HOUSEHOLD } from './data.js';

// Format rupiah: 8500000 -> "Rp 8.500.000". `short` -> "Rp 8,5 jt".
export function formatRupiah(amount, short = false) {
  const n = Math.round(amount);
  if (short) {
    if (Math.abs(n) >= 1000000) {
      const jt = n / 1000000;
      const s = Number.isInteger(jt) ? String(jt) : jt.toFixed(1).replace('.', ',');
      return `Rp ${s} jt`;
    }
    if (Math.abs(n) >= 1000) return `Rp ${Math.round(n / 1000)} rb`;
    return `Rp ${n}`;
  }
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Persen dari penghasilan, dibulatkan 1 desimal.
export function pctOfIncome(amount) {
  return Math.round((amount / HOUSEHOLD.incomeMonthly) * 1000) / 10;
}

// Jumlah belanja per kategori dari daftar transaksi.
// Kategori 'tabungan' tidak dihitung sebagai belanja.
export function spentByCategory(transactions) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of transactions) {
    if (out[t.category] === undefined) out[t.category] = 0;
    out[t.category] += t.amount;
  }
  return out;
}

// Total belanja bulan berjalan (semua kategori kecuali tabungan).
export function totalSpent(transactions) {
  return transactions
    .filter((t) => t.category !== 'tabungan')
    .reduce((sum, t) => sum + t.amount, 0);
}

// Ringkasan bulan: penghasilan, belanja, tabungan yang dialokasikan, sisa.
export function monthSummary(transactions, budgets) {
  const income = HOUSEHOLD.incomeMonthly;
  const spent = totalSpent(transactions);
  const saving = budgets.tabungan || 0;
  return { income, spent, saving, remaining: income - spent - saving };
}

// Kategori yang belanjanya sudah melewati anggaran, terurut paling parah.
export function overBudgetCategories(transactions, budgets) {
  const spent = spentByCategory(transactions);
  return CATEGORIES
    .filter((c) => c.kind !== 'save' && spent[c.id] > budgets[c.id])
    .map((c) => ({
      category: c,
      spent: spent[c.id],
      budget: budgets[c.id],
      over: spent[c.id] - budgets[c.id],
      ratio: spent[c.id] / budgets[c.id],
    }))
    .sort((a, b) => b.ratio - a.ratio);
}

// Kategori yang pemakaiannya sudah di atas 80% anggaran (peringatan dini).
export function nearBudgetCategories(transactions, budgets) {
  const spent = spentByCategory(transactions);
  return CATEGORIES
    .filter((c) => c.kind !== 'save' && spent[c.id] <= budgets[c.id] && spent[c.id] / budgets[c.id] >= 0.8)
    .map((c) => ({
      category: c,
      spent: spent[c.id],
      budget: budgets[c.id],
      ratio: spent[c.id] / budgets[c.id],
    }))
    .sort((a, b) => b.ratio - a.ratio);
}

// Anggaran default dari data.js: { belanja: 2200000, ... }.
export function defaultBudgets() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = c.budget;
  return out;
}

// Terapkan preset (persentase penghasilan) menjadi anggaran rupiah.
export function budgetsFromPreset(preset) {
  const out = {};
  for (const c of CATEGORIES) {
    out[c.id] = Math.round(((preset.pct[c.id] || 0) / 100) * HOUSEHOLD.incomeMonthly / 1000) * 1000;
  }
  return out;
}

// Kelompokkan anggaran menurut aturan 50/30/20.
export function rule503020Split(budgets) {
  const split = { need: 0, want: 0, save: 0 };
  for (const c of CATEGORIES) split[c.kind] += budgets[c.id] || 0;
  const total = split.need + split.want + split.save;
  return {
    need: split.need,
    want: split.want,
    save: split.save,
    total,
    needPct: total ? Math.round((split.need / total) * 1000) / 10 : 0,
    wantPct: total ? Math.round((split.want / total) * 1000) / 10 : 0,
    savePct: total ? Math.round((split.save / total) * 1000) / 10 : 0,
  };
}

// Sisa anggaran bulan ini per kategori (negatif = sudah lewat).
export function remainingByCategory(transactions, budgets) {
  const spent = spentByCategory(transactions);
  return CATEGORIES.map((c) => ({
    category: c,
    spent: spent[c.id],
    budget: budgets[c.id],
    remaining: budgets[c.id] - spent[c.id],
    usedPct: budgets[c.id] ? Math.min(100, Math.round((spent[c.id] / budgets[c.id]) * 100)) : 0,
  }));
}

// Berapa bulan tersisa sampai tanggal target, dihitung dari "hari ini"
// (di contoh ini November 2026). Minimal 1 bulan.
export function monthsUntil(deadlineIso, todayIso = '2026-11-26') {
  const [ty, tm] = todayIso.split('-').map(Number);
  const [dy, dm] = deadlineIso.split('-').map(Number);
  return Math.max(1, (dy - ty) * 12 + (dm - tm));
}

// Berapa yang harus ditabung per bulan agar target tercapai tepat waktu.
export function monthlyNeededForGoal(goal, todayIso = '2026-11-26') {
  const left = Math.max(0, goal.target - goal.saved);
  const months = monthsUntil(goal.deadline, todayIso);
  return { left, months, perMonth: Math.ceil(left / months / 1000) * 1000 };
}

// Format tanggal "2026-11-05" -> "5 Nov 2026".
export function formatDateShort(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

// Filter transaksi menurut kategori dan/atau bulan ("2026-11" atau "all").
export function filterTransactions(transactions, categoryId, monthKey) {
  return transactions
    .filter((t) => (categoryId === 'all' || t.category === categoryId))
    .filter((t) => (monthKey === 'all' || t.date.startsWith(monthKey)))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// Daftar bulan yang ada di transaksi, terbaru dulu ("2026-11" dst).
export function transactionMonths(transactions) {
  const keys = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();
  return keys;
}
