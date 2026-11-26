# Dompet Keluarga — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/mikaelkarlmax/budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/mikaelkarlmax/budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga yang benar-benar jalan, untuk keluarga contoh
**Keluarga Prasetyo** (4 orang, penghasilan Rp 8,5 jt/bulan). Dibangun untuk
kompetisi make.fun [best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457).

## Yang bisa dilakukan

- **Dashboard** — ringkasan bulan: penghasilan, belanja, sisa, donat alokasi
  anggaran, progress tabungan, dan peringatan kategori yang lewat anggaran.
- **Perencana anggaran** — slider per kategori yang menghitung ulang total
  dan sisa secara live, patokan 50/30/20, dan preset keluarga 4 orang,
  pasangan muda, atau lajang.
- **Pelacak pengeluaran** — tambah, ubah, dan hapus transaksi (tanggal,
  kategori, jumlah, catatan), filter kategori + bulan, total berjalan.
  Data tersimpan di peramban (localStorage).
- **Tujuan tabungan** — dana darurat, liburan keluarga, dan DP rumah, lengkap
  dengan progress bar dan kalkulator "berapa per bulan sampai tanggal X".
- **Tagihan & laporan** — daftar tagihan bulanan + jatuh tempo (bisa ditandai
  lunas), bar chart belanja 6 bulan terakhir, dan perbandingan belanja vs
  anggaran per kategori.

Semua angka konsisten antar halaman karena berasal dari satu sumber data
(`app/data.js`). Chart digambar sendiri sebagai SVG — tanpa library, tanpa
framework. Situs berjalan offline penuh: tanpa network call, tanpa aset
berhak cipta.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

## Struktur

- `app/index.html` — kerangka + navigasi hash-route
- `app/style.css` — gaya situs (hijau tua, krem, amber)
- `app/data.js` — satu sumber data: keluarga, kategori, transaksi, tagihan, tujuan
- `app/budget.js` — logika hitung (total, sisa, over-budget, 50/30/20, target tabungan)
- `app/charts.js` — donat alokasi + bar chart 6 bulan, SVG buatan sendiri
- `app/views.js` — HTML tiap halaman
- `app/main.js` — router hash + state + wiring semua kontrol
- `main.ts` — program penyerahan (menyalin app/ + screenshots/ dan menulis dossier.json)
- `screenshots/` — 4 screenshot asli dari situs yang berjalan
- `shots.json` — daftar screenshot dan rute yang dipotret

## Lisensi

MIT — lihat `LICENSE`.
