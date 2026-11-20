# Kelas Pak Rannu

Aplikasi web sederhana (vanilla HTML/CSS/JS + Tailwind CDN) untuk kebutuhan kelas inklusi:
laporan IEP mingguan, modul mata pelajaran, galeri kegiatan, program tahunan, dan buku penghubung.

> ⚠️ **Catatan keamanan:** File ini (dan `firebase.json`, `firestore.rules`) sengaja dimasukkan ke
> `ignore` pada `firebase.json` agar tidak ikut ter-deploy ke hosting publik. **Jangan pernah
> menuliskan PIN guru, PIN siswa, atau data pribadi siswa di file yang bisa ter-deploy** —
> sebelumnya PIN siswa sempat tertulis polos di sini dan berpotensi bisa diakses publik karena
> `"public": "."` men-deploy seluruh folder proyek.

## Struktur folder

```
index.html              Beranda
pages/
  admin-input.html       Form input laporan mingguan (khusus guru, dikunci PIN)
  iep-laporan.html        Laporan IEP untuk orang tua (dikunci PIN per-siswa)
  buku-penghubung.html    Catatan harian → dikirim via WhatsApp
  mapel.html              Daftar modul mata pelajaran (unduh PDF)
  program-tahunan.html    Deskripsi 4 program tahunan
  galeri.html             Galeri foto/video kegiatan
js/
  config.js               Sumber tunggal data & konstanta bersama (KONFIG),
                           helper hitungRataRata() & getWarnaBadge()
  main.js                 Utilitas lintas halaman: toast & breadcrumb otomatis
  admin.js                Logika admin-input.html (perlu config.js dimuat lebih dulu)
  laporan.js               Logika iep-laporan.html (perlu config.js dimuat lebih dulu)
css/
  style.css                Kartu custom, animasi hero, dsb (di luar utility Tailwind)
```

## Sumber data bersama (js/config.js)

Sebelumnya `STRUKTUR_PROGRAM`, `SKOR_MAP`, `PIN_GURU`, dan `URL_SCRIPT` tercopy-paste terpisah
di `main.js`, `admin.js`, dan `laporan.js` dengan isi yang perlahan jadi tidak sinkron (PIN guru
sempat beda nilai antar file, ikon program berbeda-beda). Sekarang semuanya ada satu tempat di
`window.KONFIG` — kalau perlu mengubah struktur program atau daftar siswa, cukup edit
`js/config.js` saja.

Halaman yang butuh `KONFIG` (yaitu `admin-input.html` dan `iep-laporan.html`) harus memuat
`js/config.js` **sebelum** `admin.js`/`laporan.js`.

## Alur akses

- **Guru** (`admin-input.html`): masuk pakai `KONFIG.PIN_GURU`, sesi disimpan di `sessionStorage`.
  Data yang disimpan masuk ke `localStorage` perangkat guru (cadangan lokal) dan dikirim ke
  Google Apps Script (`KONFIG.URL_SCRIPT`) sebagai penyimpanan utama.
- **Orang tua** (`iep-laporan.html`): masuk pakai PIN rahasia per-siswa (dikelola di sisi server/
  Google Apps Script, bukan di kode ini). Satu PIN = satu siswa, data diambil langsung dari
  `KONFIG.URL_SCRIPT`.

## Backend

Penyimpanan utama data laporan IEP memakai Google Apps Script (lihat `KONFIG.URL_SCRIPT` di
`js/config.js`), bukan Firestore — `firestore.rules` di root ada untuk kebutuhan lain dan tidak
dipakai oleh halaman-halaman di atas.

## Perubahan element pada page galeri

embed foto melalui GDrive
embed video melalui Youtube
merubah program ADL menjadi tataboga
