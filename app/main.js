// Dompet Keluarga — router hash, state, dan wiring semua kontrol.
// State (transaksi, anggaran, status tagihan) tersimpan di localStorage
// bila tersedia, kalau tidak di memori. Tidak ada network sama sekali.
//
//   #/           Dashboard
//   #/planner    Perencana anggaran
//   #/tracker    Pelacak pengeluaran
//   #/goals      Tujuan tabungan
//   #/bills      Tagihan & laporan
//
// window.__shotReady false saat halaman dirender, true sesudahnya,
// supaya skrip screenshot tahu kapan boleh memotret.

import { BILLS, CATEGORIES, HOUSEHOLD, PRESETS, TRANSACTIONS } from './data.js';
import { budgetsFromPreset, defaultBudgets, formatRupiah, pctOfIncome, rule503020Split } from './budget.js';
import { bills, dashboard, goals, missing, planner, tracker } from './views.js';

const app = document.getElementById('view');
const navLinks = [...document.querySelectorAll('.nav a')];

// ---------- State ----------

const memoryStore = {};
function storeGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore[key] ?? null;
  }
}
function storeSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore[key] = value;
  }
}

function loadJson(key, fallback) {
  try {
    const raw = storeGet(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

const state = {
  transactions: loadJson('dompet-transactions', TRANSACTIONS),
  budgets: loadJson('dompet-budgets', defaultBudgets()),
  bills: loadJson('dompet-bills', BILLS),
};

// Draf perencana: salinan anggaran yang sedang digeser, belum disimpan.
const draft = { budgets: { ...state.budgets }, preset: 'keluarga' };

// Filter pelacak yang sedang aktif.
const filter = { category: 'all', month: HOUSEHOLD.monthKey };

function saveState() {
  storeSet('dompet-transactions', JSON.stringify(state.transactions));
  storeSet('dompet-budgets', JSON.stringify(state.budgets));
  storeSet('dompet-bills', JSON.stringify(state.bills));
}

// ---------- Router ----------

const ROUTES = {
  '': { title: 'Dompet Keluarga — Anggaran Rumah Tangga', render: () => dashboard(state), wire: () => {} },
  planner: { title: 'Perencana Anggaran | Dompet Keluarga', render: () => planner(state, draft), wire: wirePlanner },
  tracker: { title: 'Pelacak Pengeluaran | Dompet Keluarga', render: () => tracker(state, filter), wire: wireTracker },
  goals: { title: 'Tujuan Tabungan | Dompet Keluarga', render: () => goals(state), wire: () => {} },
  bills: { title: 'Tagihan & Laporan | Dompet Keluarga', render: () => bills(state), wire: wireBills },
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[hash] ? hash : null;
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  if (route === null) {
    document.title = 'Tidak ditemukan | Dompet Keluarga';
    app.innerHTML = missing();
  } else {
    document.title = ROUTES[route].title;
    app.innerHTML = ROUTES[route].render();
    ROUTES[route].wire();
  }
  for (const link of navLinks) {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === `#/${route ?? ''}` || (route === '' && href === '#/'));
    if (route === '' && href === '#/') link.classList.add('active');
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);

// ---------- Perencana ----------

function refreshPlannerTotals() {
  const split = rule503020Split(draft.budgets);
  const total = split.total;
  const remaining = HOUSEHOLD.incomeMonthly - total;
  const totalEl = document.getElementById('plan-total');
  const remainingEl = document.getElementById('plan-remaining');
  const warningEl = document.getElementById('plan-warning');
  if (totalEl) totalEl.textContent = formatRupiah(total);
  if (remainingEl) remainingEl.textContent = formatRupiah(remaining);
  if (warningEl) {
    warningEl.textContent =
      remaining < 0
        ? `Rencana melebihi penghasilan sebesar ${formatRupiah(-remaining)} — turunkan salah satu kategori.`
        : remaining > 0
          ? `Masih ada ${formatRupiah(remaining)} yang belum dialokasikan — masukkan ke tabungan atau dana darurat.`
          : 'Pas! Seluruh penghasilan sudah dialokasikan.';
  }
  const card = document.querySelector('.total-card');
  if (card) card.classList.toggle('over', remaining < 0);
}

function wirePlanner() {
  draft.budgets = { ...state.budgets };
  draft.preset = 'keluarga';
  const sliders = [...document.querySelectorAll('input[type="range"][data-category]')];
  for (const slider of sliders) {
    slider.addEventListener('input', () => {
      const id = slider.dataset.category;
      const value = Number(slider.value);
      draft.budgets[id] = value;
      draft.preset = null;
      const out = document.getElementById(`out-${id}`);
      if (out) out.textContent = formatRupiah(value);
      const pct = slider.closest('.slider-row').querySelector('.slider-pct');
      if (pct) pct.textContent = `${pctOfIncome(value)}% dari penghasilan`;
      for (const btn of document.querySelectorAll('.preset')) btn.classList.remove('active');
      refreshPlannerTotals();
    });
  }
  for (const btn of document.querySelectorAll('.preset[data-preset]')) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      draft.budgets = budgetsFromPreset(PRESETS[key]);
      draft.preset = key;
      for (const slider of sliders) {
        const id = slider.dataset.category;
        slider.value = String(draft.budgets[id] || 0);
        const out = document.getElementById(`out-${id}`);
        if (out) out.textContent = formatRupiah(draft.budgets[id] || 0);
        const pct = slider.closest('.slider-row').querySelector('.slider-pct');
        if (pct) pct.textContent = `${pctOfIncome(draft.budgets[id] || 0)}% dari penghasilan`;
      }
      for (const b of document.querySelectorAll('.preset')) b.classList.toggle('active', b === btn);
      refreshPlannerTotals();
    });
  }
  const saveBtn = document.getElementById('save-plan');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      state.budgets = { ...draft.budgets };
      saveState();
      const note = document.getElementById('plan-saved');
      if (note) note.hidden = false;
    });
  }
  const resetBtn = document.getElementById('reset-plan');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      draft.budgets = defaultBudgets();
      draft.preset = 'keluarga';
      for (const slider of sliders) {
        const id = slider.dataset.category;
        slider.value = String(draft.budgets[id] || 0);
        const out = document.getElementById(`out-${id}`);
        if (out) out.textContent = formatRupiah(draft.budgets[id] || 0);
        const pct = slider.closest('.slider-row').querySelector('.slider-pct');
        if (pct) pct.textContent = `${pctOfIncome(draft.budgets[id] || 0)}% dari penghasilan`;
      }
      for (const b of document.querySelectorAll('.preset')) b.classList.toggle('active', b.dataset.preset === 'keluarga');
      refreshPlannerTotals();
    });
  }
}

// ---------- Pelacak ----------

function wireTracker() {
  const form = document.getElementById('tx-form');
  const idField = document.getElementById('tx-id');
  const dateField = document.getElementById('tx-date');
  const catField = document.getElementById('tx-category');
  const amountField = document.getElementById('tx-amount');
  const noteField = document.getElementById('tx-note');
  const submitBtn = document.getElementById('tx-submit');
  const cancelBtn = document.getElementById('tx-cancel');
  const titleEl = document.getElementById('form-title');

  // Cari elemen pesan baru tiap kali dipanggil: render() membangun ulang
  // DOM, jadi referensi lama menunjuk elemen yang sudah dilepas.
  function showMessage(text) {
    const el = document.getElementById('tx-message');
    if (el) {
      el.textContent = text;
      el.hidden = false;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Math.round(Number(amountField.value));
    if (!dateField.value || !amount || amount <= 0) {
      showMessage('Isi tanggal dan jumlah yang benar (lebih dari Rp 0).');
      return;
    }
    const editingId = idField.value;
    if (editingId) {
      const tx = state.transactions.find((t) => t.id === editingId);
      if (tx) {
        tx.date = dateField.value;
        tx.category = catField.value;
        tx.amount = amount;
        tx.note = noteField.value.trim();
      }
    } else {
      const id = `u${Date.now().toString(36)}`;
      state.transactions.push({
        id,
        date: dateField.value,
        category: catField.value,
        amount,
        note: noteField.value.trim() || 'Tanpa catatan',
      });
    }
    saveState();
    idField.value = '';
    amountField.value = '';
    noteField.value = '';
    submitBtn.textContent = 'Tambah transaksi';
    titleEl.textContent = 'Tambah pengeluaran';
    cancelBtn.hidden = true;
    render();
    showMessage(editingId ? 'Transaksi berhasil diubah.' : 'Transaksi ditambahkan — total di bawah ikut berubah.');
  });

  cancelBtn.addEventListener('click', () => {
    idField.value = '';
    amountField.value = '';
    noteField.value = '';
    submitBtn.textContent = 'Tambah transaksi';
    titleEl.textContent = 'Tambah pengeluaran';
    cancelBtn.hidden = true;
    const el = document.getElementById('tx-message');
    if (el) el.hidden = true;
  });

  for (const btn of document.querySelectorAll('[data-edit]')) {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find((t) => t.id === btn.dataset.edit);
      if (!tx) return;
      idField.value = tx.id;
      dateField.value = tx.date;
      catField.value = tx.category;
      amountField.value = String(tx.amount);
      noteField.value = tx.note;
      submitBtn.textContent = 'Simpan perubahan';
      titleEl.textContent = `Ubah transaksi — ${formatRupiah(tx.amount)}`;
      cancelBtn.hidden = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  for (const btn of document.querySelectorAll('[data-delete]')) {
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delete);
      saveState();
      render();
      showMessage('Transaksi dihapus.');
    });
  }

  const catFilter = document.getElementById('filter-category');
  const monthFilter = document.getElementById('filter-month');
  if (catFilter) {
    catFilter.addEventListener('change', () => {
      filter.category = catFilter.value;
      render();
    });
  }
  if (monthFilter) {
    monthFilter.addEventListener('change', () => {
      filter.month = monthFilter.value;
      render();
    });
  }
}

// ---------- Tagihan ----------

function wireBills() {
  for (const btn of document.querySelectorAll('[data-pay]')) {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.dataset.pay);
      if (!bill) return;
      bill.paid = true;
      saveState();
      render();
    });
  }
}

render();
