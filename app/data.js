// Dompet Keluarga — data contoh satu rumah tangga.
// Semua angka di situs ini berasal dari file ini, supaya dashboard,
// perencana, pelacak, tujuan, dan laporan selalu konsisten satu sama lain.
// Keluarga contoh: Prasetyo, 4 orang, penghasilan Rp 8,5 jt per bulan.

export const HOUSEHOLD = {
  name: 'Keluarga Prasetyo',
  members: 'Ayah, Ibu, dan 2 anak (8 & 5 tahun)',
  incomeMonthly: 8500000,
  monthLabel: 'November 2026',
  monthKey: '2026-11',
  currency: 'IDR',
};

// Kategori belanja. `kind`: 'need' (kebutuhan), 'want' (keinginan),
// 'save' (tabungan — alokasi, bukan belanja). `budget` = rencana bulanan.
export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja harian', kind: 'need', budget: 2200000, color: '#2e7d5b', hint: 'Pasar, supermarket, sayur & buah' },
  { id: 'makan', name: 'Makan di luar & jajan', kind: 'want', budget: 600000, color: '#d97b29', hint: 'Warteg, makan malam keluarga, kopi' },
  { id: 'transport', name: 'Transport & bensin', kind: 'need', budget: 900000, color: '#3d6fb4', hint: 'Bensin motor & mobil, tol, ojek' },
  { id: 'tagihan', name: 'Tagihan rumah', kind: 'need', budget: 850000, color: '#6a4fa3', hint: 'Listrik, air, internet, iuran RT' },
  { id: 'cicilan', name: 'Cicilan & utang', kind: 'need', budget: 1200000, color: '#a33d4f', hint: 'Cicilan motor & HP' },
  { id: 'pendidikan', name: 'Pendidikan anak', kind: 'need', budget: 800000, color: '#0f766e', hint: 'SPP, buku, les' },
  { id: 'kesehatan', name: 'Kesehatan', kind: 'need', budget: 350000, color: '#b45309', hint: 'Obat, vitamin, periksa gigi' },
  { id: 'hiburan', name: 'Hiburan & langganan', kind: 'want', budget: 300000, color: '#be185d', hint: 'Streaming, bioskop, game' },
  { id: 'tabungan', name: 'Tabungan & dana darurat', kind: 'save', budget: 1000000, color: '#15803d', hint: 'Disisihkan di awal bulan' },
  { id: 'lain', name: 'Lain-lain', kind: 'want', budget: 300000, color: '#64748b', hint: 'Servis, hadiah, tak terduga' },
];

// Transaksi nyata bulan berjalan (November 2026). Jumlah per kategori
// dijumlahkan langsung dari daftar ini di semua halaman.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', category: 'belanja', amount: 185000, note: 'Pasar pagi — sayur & lauk' },
  { id: 't02', date: '2026-11-01', category: 'transport', amount: 100000, note: 'Bensin motor' },
  { id: 't03', date: '2026-11-02', category: 'makan', amount: 45000, note: 'Warteg makan siang' },
  { id: 't04', date: '2026-11-02', category: 'pendidikan', amount: 500000, note: 'SPP anak bulan November' },
  { id: 't05', date: '2026-11-03', category: 'belanja', amount: 420000, note: 'Supermarket mingguan' },
  { id: 't06', date: '2026-11-03', category: 'cicilan', amount: 650000, note: 'Cicilan motor' },
  { id: 't07', date: '2026-11-04', category: 'lain', amount: 120000, note: 'Servis kipas angin' },
  { id: 't08', date: '2026-11-05', category: 'belanja', amount: 95000, note: 'Sayur & buah' },
  { id: 't09', date: '2026-11-05', category: 'tagihan', amount: 320000, note: 'Listrik PLN' },
  { id: 't10', date: '2026-11-06', category: 'transport', amount: 250000, note: 'Bensin mobil' },
  { id: 't11', date: '2026-11-06', category: 'hiburan', amount: 99000, note: 'Langganan streaming' },
  { id: 't12', date: '2026-11-07', category: 'makan', amount: 180000, note: 'Makan malam keluarga' },
  { id: 't13', date: '2026-11-08', category: 'belanja', amount: 385000, note: 'Supermarket mingguan' },
  { id: 't14', date: '2026-11-08', category: 'tagihan', amount: 145000, note: 'Air PDAM' },
  { id: 't15', date: '2026-11-09', category: 'pendidikan', amount: 180000, note: 'Buku & alat tulis anak' },
  { id: 't16', date: '2026-11-10', category: 'tagihan', amount: 250000, note: 'Internet rumah' },
  { id: 't17', date: '2026-11-10', category: 'transport', amount: 75000, note: 'Parkir & tol' },
  { id: 't18', date: '2026-11-11', category: 'kesehatan', amount: 150000, note: 'Obat & vitamin' },
  { id: 't19', date: '2026-11-12', category: 'belanja', amount: 210000, note: 'Pasar pagi' },
  { id: 't20', date: '2026-11-12', category: 'tagihan', amount: 75000, note: 'Iuran RT & kebersihan' },
  { id: 't21', date: '2026-11-13', category: 'transport', amount: 100000, note: 'Bensin motor' },
  { id: 't22', date: '2026-11-14', category: 'makan', amount: 65000, note: 'Kopi & jajan sore' },
  { id: 't23', date: '2026-11-15', category: 'belanja', amount: 410000, note: 'Supermarket mingguan' },
  { id: 't24', date: '2026-11-15', category: 'cicilan', amount: 350000, note: 'Cicilan HP' },
  { id: 't25', date: '2026-11-15', category: 'hiburan', amount: 150000, note: 'Nonton bioskop berempat' },
  { id: 't26', date: '2026-11-16', category: 'makan', amount: 210000, note: 'Makan malam keluarga' },
  { id: 't27', date: '2026-11-17', category: 'kesehatan', amount: 200000, note: 'Periksa gigi anak' },
  { id: 't28', date: '2026-11-18', category: 'transport', amount: 250000, note: 'Bensin mobil' },
  { id: 't29', date: '2026-11-19', category: 'belanja', amount: 120000, note: 'Sayur & buah' },
  { id: 't30', date: '2026-11-19', category: 'lain', amount: 150000, note: 'Hadiah ulang tahun tetangga' },
  { id: 't31', date: '2026-11-20', category: 'pendidikan', amount: 120000, note: 'Les renang anak' },
  { id: 't32', date: '2026-11-21', category: 'makan', amount: 55000, note: 'Jajan anak' },
  { id: 't33', date: '2026-11-22', category: 'belanja', amount: 365000, note: 'Supermarket mingguan' },
  { id: 't34', date: '2026-11-22', category: 'hiburan', amount: 75000, note: 'Game anak' },
  { id: 't35', date: '2026-11-23', category: 'transport', amount: 60000, note: 'Ojek online' },
  { id: 't36', date: '2026-11-24', category: 'makan', amount: 85000, note: 'Kopi & jajan sore' },
  { id: 't37', date: '2026-11-25', category: 'belanja', amount: 175000, note: 'Pasar pagi' },
];

// Tagihan rutin bulanan. `dueDay` = tanggal jatuh tempo tiap bulan.
// `paid` menandai yang sudah lunas di bulan berjalan.
export const BILLS = [
  { id: 'b01', name: 'Listrik PLN', amount: 320000, dueDay: 5, paid: true, note: 'Token prabayar habis tiap awal bulan' },
  { id: 'b02', name: 'Air PDAM', amount: 145000, dueDay: 8, paid: true, note: 'Tagihan pemakaian Oktober' },
  { id: 'b03', name: 'Internet rumah', amount: 250000, dueDay: 10, paid: true, note: 'Paket 50 Mbps' },
  { id: 'b04', name: 'Cicilan motor', amount: 650000, dueDay: 3, paid: true, note: 'Sisa 14 bulan lagi' },
  { id: 'b05', name: 'Cicilan HP', amount: 350000, dueDay: 15, paid: true, note: 'Sisa 4 bulan lagi' },
  { id: 'b06', name: 'SPP anak', amount: 500000, dueDay: 2, paid: true, note: 'Sekolah dasar, kelas 2' },
  { id: 'b07', name: 'Iuran RT & kebersihan', amount: 75000, dueDay: 12, paid: true, note: 'Dibayar tunai ke bendahara' },
  { id: 'b08', name: 'Langganan streaming', amount: 99000, dueDay: 6, paid: true, note: 'Paket keluarga, 4 layar' },
  { id: 'b09', name: 'Asuransi kesehatan', amount: 275000, dueDay: 28, paid: false, note: 'Premi keluarga, jatuh tempo 2 hari lagi' },
  { id: 'b10', name: 'Tagihan kartu kredit', amount: 450000, dueDay: 30, paid: false, note: 'Bayar penuh sebelum 30 November' },
];

// Tiga tujuan tabungan keluarga.
export const GOALS = [
  { id: 'g1', name: 'Dana darurat', target: 25000000, saved: 14250000, deadline: '2027-12-31', note: 'Idealnya 3× pengeluaran bulanan (Rp 25,5 jt).' },
  { id: 'g2', name: 'Liburan keluarga', target: 8000000, saved: 3400000, deadline: '2027-06-30', note: 'Liburan sekolah ke Yogyakarta, 4 orang.' },
  { id: 'g3', name: 'DP rumah', target: 60000000, saved: 18500000, deadline: '2029-12-31', note: 'DP 20% rumah Rp 300 jt di pinggiran kota.' },
];

// Total belanja 6 bulan terakhir (dihitung dari catatan keluarga).
// November 2026 = jumlah seluruh transaksi di atas (Rp 7.374.000).
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', spent: 6850000 },
  { month: 'Jul 2026', spent: 7120000 },
  { month: 'Agu 2026', spent: 6980000 },
  { month: 'Sep 2026', spent: 7450000 },
  { month: 'Okt 2026', spent: 7210000 },
  { month: 'Nov 2026', spent: 7374000 },
];

// Preset perencana anggaran: persentase dari penghasilan per kategori.
// 'keluarga' = rencana default di atas; dua preset lain untuk dibanding.
export const PRESETS = {
  keluarga: {
    label: 'Keluarga 4 orang',
    desc: 'Dua anak sekolah, satu motor + satu mobil.',
    pct: { belanja: 25.9, makan: 7.1, transport: 10.6, tagihan: 10, cicilan: 14.1, pendidikan: 9.4, kesehatan: 4.1, hiburan: 3.5, tabungan: 11.8, lain: 3.5 },
  },
  pasangan: {
    label: 'Pasangan muda',
    desc: 'Baru menikah, belum punya anak, sewa apartemen.',
    pct: { belanja: 22, makan: 10, transport: 12, tagihan: 11, cicilan: 10, pendidikan: 0, kesehatan: 4, hiburan: 6, tabungan: 20, lain: 5 },
  },
  lajang: {
    label: 'Lajang',
    desc: 'Tinggal sendiri, kerja kantoran, naik motor.',
    pct: { belanja: 18, makan: 12, transport: 15, tagihan: 12, cicilan: 5, pendidikan: 0, kesehatan: 4, hiburan: 8, tabungan: 20, lain: 6 },
  },
};

// Aturan 50/30/20: kebutuhan 50%, keinginan 30%, tabungan 20%.
export const RULE_503020 = { need: 50, want: 30, save: 20 };
