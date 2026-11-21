// js/config.js
// ============================================================
// SUMBER TUNGGAL (SINGLE SOURCE OF TRUTH) untuk semua konstanta
// dan helper yang dipakai bersama oleh admin.js & laporan.js.
//
// Sebelumnya STRUKTUR_PROGRAM, SKOR_MAP, PIN_GURU, dan URL_SCRIPT
// tercopy-paste terpisah di main.js, admin.js, dan laporan.js
// dengan isi yang sedikit berbeda-beda (misalnya PIN guru sempat
// beda nilai antara main.js "1234" vs admin.js "1818", dan ikon
// program berbeda antar file). File ini menyatukan semuanya agar
// tidak ada lagi risiko data "kembar tapi beda" seperti itu.
//
// Load file ini SEBELUM admin.js atau laporan.js.
// ============================================================

window.KONFIG = {
  // ========== DARK MODE CONFIGURATION ==========
  DARK_MODE: {
    // 'light' = selalu light mode
    // 'dark' = selalu dark mode
    // 'auto' = mengikuti preferensi sistem (default)
    defaultMode: "auto",

    // ID element toggle button
    toggleButtonId: "darkModeToggle",

    // Icon toggle button
    toggleIconLight: "🌙", // Icon saat light mode
    toggleIconDark: "☀️", // Icon saat dark mode

    // Smooth transition antar mode
    enableTransitions: true,

    // Storage key untuk menyimpan preferensi user
    storageKey: "darkModeEnabled",
  },

  // ========== GURU & AKSES CONFIGURATION ==========
  // PIN akses khusus guru untuk halaman input IEP (admin-input.html)
  PIN_GURU: "1818",

  // Token rahasia untuk otorisasi saat mengirim (POST) laporan ke Google Apps
  // Script. Harus SAMA PERSIS dengan TOKEN_ADMIN di code.gs (backend). Ini
  // lapisan tambahan di luar PIN_GURU, karena PIN_GURU cuma gerbang tampilan
  // di browser dan bisa dilihat siapa saja lewat "View Source".
  TOKEN_ADMIN: "ac495e4e-d915-4a59-a7bb-b8aef4f332fba362d1e7",

  // Endpoint Google Apps Script (backend penyimpanan & pengambilan data IEP)
  URL_SCRIPT: "https://script.google.com/macros/s/AKfycbwRWU6iUxgg1ixI5weW4mpbrPk5vNXN912cY0S6hTHbfiH2b5uJad3o_TEQ0O11eZ5iJg/exec",

  // Nomor WhatsApp Pak Rannu (dipakai gelembung WA di beranda & buku penghubung)
  NOMOR_WA: "6281296032171",

  // ========== SISWA & EVALUASI CONFIGURATION ==========
  // Daftar siswa kelas: id = key database, nama = label tampilan
  DAFTAR_SISWA: [
    { id: "fauzan", nama: "Fauzan" },
    { id: "ibad", nama: "Ibad" },
    { id: "syahna", nama: "Syahna" },
    { id: "syafiq", nama: "Syafiq" },
    { id: "rama", nama: "Rama" },
    { id: "gibran", nama: "Gibran" },
  ],

  // Bobot skor tiap kode evaluasi, dari Tahap Awal (0) sampai Mandiri (5)
  SKOR_MAP: { TA: 0, BFP: 1, BFS: 2, BI: 3, BV: 4, M: 5 },

  // Kebalikan dari SKOR_MAP: dari angka skor -> kode evaluasi. Dipakai untuk
  // menampilkan label sumbu grafik & tooltip supaya angka di chart tetap
  // punya makna yang sama dengan legenda (bukan cuma angka 0-5 polos).
  SKOR_LABEL: { 0: "TA", 1: "BFP", 2: "BFS", 3: "BI", 4: "BV", 5: "M" },

  // Warna 4 garis di grafik tren (palet Okabe-Ito, ramah buta warna).
  WARNA_PROGRAM: {
    prog1: "#0072B2", // biru
    prog2: "#E69F00", // oranye
    prog3: "#009E73", // hijau kebiruan
    prog4: "#CC79A7", // ungu kemerahan
  },

  // Struktur 4 program tahunan + indikator per program.
  // SUMBER TUNGGAL: dipakai admin.js (form input), laporan.js (tampilan orang tua),
  // dan program-tahunan.html (kartu deskripsi). Ubah di sini saja.
  STRUKTUR_PROGRAM: [
    {
      id: "prog1",
      judul: "1. Program Literasi Keuangan",
      namaPendek: "Literasi Keuangan",
      icon: "🪙",
      warna: "emerald",
      deskripsi:
        "Pembelajaran fungsional untuk mengenal mata uang Rupiah, membedakan nominal, simulasi transaksi jual-beli sederhana, dan konsep kembalian uang.",
      target: "Kemandirian Transaksi",
      indikator: ["Mengenal fungsi uang", "Mengenal pecahan uang (1k, 2k, 5k, 10k)", "Mengenal pecahan uang (10k, 20k, 50k, 100k)"],
    },
    {
      id: "prog2",
      judul: "2. Program Budidaya Kangkung & Lele",
      namaPendek: "Budidaya Kangkung & Lele",
      icon: "🐟",
      warna: "emerald",
      deskripsi:
        "Kegiatan vokasional berbasis alam: menanam kangkung (hidroponik/tanah), memberi makan ikan lele, merawat, hingga menikmati hasil panen.",
      target: "Keterampilan Vokasional",
      indikator: ["Mengenal fungsi alat", "Menyiram & merawat kangkung", "Memberi pakan lele"],
    },
    {
      id: "prog3",
      judul: "3. Program Tata Boga",
      namaPendek: "Keterampilan Tata Boga",
      icon: "🍳",
      warna: "purple",
      deskripsi:
        "Mengembangkan keterampilan praktis pengolahan makanan, mulai dari pengenalan bahan dan resep dasar, serta memberikan pengalaman dalam proses memasak.",
      target: "Keterampilan Dasar, Pengembangan Skill dan Motorik",
      indikator: ["Persiapan & Orientasi Bahan", "Pengolahan & Eksekusi Teknik Memasak", "Pengemasan & Kebersihan Area Kerja"],
    },
    {
      id: "prog4",
      judul: "4. Program Halaqah Jumat",
      namaPendek: "Halaqah Jumat",
      icon: "🕌",
      warna: "purple",
      deskripsi:
        "Pembinaan karakter dan spiritual melalui kegiatan halaqah Jumat: pengenalan huruf hijaiyah, hafalan doa pendek, serta pembiasaan duduk tenang dan menyimak.",
      target: "Karakter & Spiritual",
      indikator: ["Mengenal huruf hijaiyah", "Duduk tenang & menyimak", "Hafalan doa/surah pendek"],
    },
  ],
};

// --- HELPER: Cek apakah minggu ini punya minimal 1 indikator yang terisi ---
// (membedakan "belum ada data" dari "skor 0 / Tahap Awal" yang sungguhan)
window.adaDataProgram = function (arrKode) {
  if (!arrKode || arrKode.length === 0) return false;
  return arrKode.some((kode) => window.KONFIG.SKOR_MAP[kode] !== undefined);
};

// --- HELPER: Hitung rata-rata skor dari sekumpulan kode evaluasi ---
// Mengembalikan Number (bukan string), atau null kalau tidak ada data valid
// sama sekali (supaya grafik menampilkan celah/gap, bukan seolah skornya 0).
window.hitungRataRata = function (arrKode) {
  if (!window.adaDataProgram(arrKode)) return null;
  const map = window.KONFIG.SKOR_MAP;
  const nilaiValid = arrKode.filter((kode) => map[kode] !== undefined).map((kode) => map[kode]);
  const total = nilaiValid.reduce((sum, nilai) => sum + nilai, 0);
  return Math.round((total / nilaiValid.length) * 10) / 10;
};

// --- HELPER: Warna badge Tailwind sesuai kode evaluasi ---
window.getWarnaBadge = function (kode) {
  const map = {
    TA: "bg-slate-200 text-slate-700",
    BFP: "bg-red-100 text-red-800 border border-red-200",
    BFS: "bg-orange-100 text-orange-800 border border-orange-200",
    BI: "bg-amber-100 text-amber-800 border border-amber-200",
    BV: "bg-blue-100 text-blue-800 border border-blue-200",
    M: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  };
  return map[kode] || "bg-slate-100 text-slate-600";
};
