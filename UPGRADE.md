# Upgrade v0.3.3 - Error Handling, Security, Mobile, Analytics, Testing & Dark Mode

## 📋 Summary Pembaruan

Pembaruan ini menambahkan 6 fitur penting untuk meningkatkan keamanan, performa, UX, dan maintainability:

1. **Error Handling & Logging** (js/logger.js)
2. **Input Validation & Security** (js/security.js)
3. **Unit Testing** (js/tests.js)
4. **Mobile Responsiveness** (improved viewport & mobile-first CSS)
5. **Google Analytics** (tracking penggunaan)
6. **Dark Mode Support** (js/darkmode.js + CSS styling)

---

## 🆕 File-file Baru

### 1. **js/logger.js** - Sistem Error Handling & Logging

Fitur:

- Catat semua event, warning, error dengan timestamp
- Toast notification otomatis untuk user
- Wrap fetch dengan error handling
- Wrap localStorage dengan size limit & error handling
- Form validation helper
- Export logs sebagai file (untuk debugging)

**Cara menggunakan:**

```javascript
Logger.info("Pesan info");
Logger.success("Operasi berhasil!");
Logger.warn("Warning");
Logger.error("Terjadi error");

// Fetch dengan error handling otomatis
const result = await Logger.fetchSafe("https://api.example.com/data");
if (result.success) {
  console.log(result.data);
}

// Simpan ke localStorage dengan error handling
Logger.saveToStorage("my_key", data);
const data = Logger.readFromStorage("my_key", defaultValue);

// Validasi form otomatis
const errors = Logger.validateForm(document.getElementById("myForm"));
```

### 2. **js/security.js** - Validasi & Sanitasi Input

Fitur:

- Escape HTML untuk prevent XSS
- Sanitasi input text
- Validasi PIN, email, nomor WhatsApp, tanggal
- Validasi panjang text dengan range (min-max)
- Form validation dengan multiple rules
- Rate limiting untuk prevent brute force
- CSRF token generation

**Cara menggunakan:**

```javascript
// Validasi PIN
const pinCheck = Security.validatePin("1818");
if (pinCheck.valid) {
  /* ok */
} else {
  console.log(pinCheck.error);
}

// Validasi email
const emailCheck = Security.validateEmail("test@gmail.com");

// Validasi nomor WhatsApp
const phoneCheck = Security.validatePhoneNumber("6281296032171");

// Rate limiting (max 5 attempts dalam 60 detik)
const rateCheck = Security.checkRateLimit("key_name", 5, 60000);
if (!rateCheck.allowed) {
  console.log("Terlalu banyak percobaan. Sisa waktu:", rateCheck.remainingTime);
}
Security.resetRateLimit("key_name");

// Sanitasi input (hapus script tags, event handlers)
const clean = Security.sanitizeInput(userInput);

// Escape HTML
const safe = Security.escapeHtml(text);

// Validasi form dengan multiple rules
const validation = Security.validateFormFields({
  pin: { value: "1818", rules: ["required", "pin"] },
  email: { value: "test@gmail.com", rules: ["email"] },
  notes: { value: "...", rules: ["maxlen:500"] },
});
if (!validation.valid) {
  console.log(validation.errors);
}
```

### 3. **js/tests.js** - Unit Tests

Fitur:

- Test framework untuk fungsi-fungsi kritis
- Test `hitungRataRata()`, `adaDataProgram()`
- Test semua security validations
- Test logger functions
- Test rate limiting
- Export test results sebagai JSON

**Cara menggunakan:**

```javascript
// Run all tests
Tests.runAllTests();
// Output: { total: 30, passed: 28, failed: 2, results: [...] }

// Export test results
Tests.exportResults(); // Download sebagai test-results_*.json

// View results
console.log(Tests.results);
console.log("Passed:", Tests.passed, "| Failed:", Tests.failed);
```

### 4. **js/darkmode.js** - Dark Mode Manager

Fitur:

- Toggle dark mode dengan click button
- Deteksi otomatis preferensi sistem (prefers-color-scheme)
- Simpan preferensi user di localStorage
- Auto-update icon toggle (🌙 ↔ ☀️)
- Smooth transitions antar mode (300ms)
- Responsive di semua ukuran layar

**Cara menggunakan:**

```javascript
// Dark mode toggle button akan aktif otomatis ketika DOM loaded
// Button dengan id="darkModeToggle" akan menangani click event

// Atau akses DarkModeManager secara manual:
const darkMode = new DarkModeManager();
darkMode.toggle(); // Toggle mode
darkMode.enable(); // Aktifkan dark mode
darkMode.disable(); // Nonaktifkan dark mode

// Check current preference:
const isDark = document.documentElement.classList.contains("dark");
console.log(isDark ? "Dark mode ON" : "Dark mode OFF");
```

---

## ✨ Perubahan pada File Existing

### 1. **pages/admin-input.html**

- ✅ Viewport diperbaiki: `maximum-scale=5.0, user-scalable=yes, viewport-fit=cover`
- ✅ Ditambahkan CSS mobile-first untuk prevent auto-zoom pada iOS (input font-size: 16px)
- ✅ Ditambahkan script: `logger.js`, `security.js`, `tests.js`, `darkmode.js`
- ✅ Ditambahkan Google Analytics placeholder
- ✅ Tailwind config updated dengan `darkMode: 'class'`
- ✅ Dark mode toggle button (🌙) di navbar

### 2. **pages/iep-laporan.html**

- ✅ Viewport diperbaiki sama seperti admin-input
- ✅ Ditambahkan script: `logger.js`, `security.js`, `tests.js`, `darkmode.js`
- ✅ Ditambahkan Google Analytics placeholder
- ✅ Tailwind config updated dengan `darkMode: 'class'`
- ✅ Dark mode toggle button (🌙) di navbar

### 3. **index.html**

- ✅ Ditambahkan script: `logger.js`, `security.js`, `tests.js`, `darkmode.js`
- ✅ Ditambahkan Google Analytics placeholder
- ✅ Tailwind config updated dengan `darkMode: 'class'`
- ✅ Ditambahkan dark mode toggle button (🌙) di navbar
- ✅ Semua element dilengkapi dark mode variants (dark:bg-_, dark:text-_, etc)

### 4. **js/admin.js**

**Perubahan pada `verifikasiPin()`:**

- ✅ Tambah validasi PIN format dengan `Security.validatePin()`
- ✅ Tambah rate limiting (5 percobaan per menit) dengan `Security.checkRateLimit()`
- ✅ Tambah logging untuk setiap event dengan `Logger`
- ✅ Ganti `alert()` dengan `Logger.error()` (lebih user-friendly)

**Perubahan pada `simpanDataPekanan()`:**

- ✅ Tambah validasi form otomatis dengan `Logger.validateForm()`
- ✅ Tambah validasi tanggal dengan `Security.validateDate()`
- ✅ Tambah validasi label minggu dengan `Security.validateTextLength()`
- ✅ Tambah sanitasi input teks dengan `Security.sanitizeInput()`
- ✅ Tambah error handling try-catch
- ✅ Gunakan `Logger.fetchSafe()` untuk fetch ke backend
- ✅ Gunakan `Logger.saveToStorage()` untuk simpan ke localStorage
- ✅ Logging detail untuk setiap step

### 5. **js/laporan.js**

**Perubahan pada `verifikasiAksesSiswa()` & event listener:**

- ✅ Tambah validasi PIN format dengan `Security.validatePin()`
- ✅ Tambah rate limiting (5 percobaan per menit)
- ✅ Tambah logging untuk setiap event
- ✅ Error message lebih detail (menampilkan percobaan ke-X dari 5)

**Perubahan pada `muatDataSiswaOnline()`:**

- ✅ Sanitasi PIN dengan `Security.sanitizeInput()`
- ✅ Gunakan `Logger.fetchSafe()` untuk fetch ke backend
- ✅ Better error handling dan logging
- ✅ Validasi response data lebih ketat

### 6-9. **pages/buku-penghubung.html, galeri.html, mapel.html, program-tahunan.html**

- ✅ Ditambahkan script: `darkmode.js`
- ✅ Tailwind config updated dengan `darkMode: 'class'`
- ✅ Dark mode toggle button (🌙) di navbar semua halaman
- ✅ Full dark mode support untuk semua elemen halaman

### 10. **css/style.css**

- ✅ Ditambahkan dark mode styles untuk `.card`, `.card-title`, `.small-desc`, `.content-box`
- ✅ Ditambahkan dark mode styles untuk `.date-box`, `.toast`, dan notifikasi
- ✅ Transition colors smooth 300ms untuk semua elemen
- ✅ Color adjustments untuk optimal readability di dark mode

---

## 🎯 Fitur-fitur Baru by Category

### 📊 Error Handling & Logging

- **Global error handler**: Tangkap unhandled rejections & runtime errors otomatis
- **Toast notifications**: User feedback untuk info, success, warning, error
- **Log history**: Simpan max 50 log entries di memory untuk debugging
- **Debug mode**: Set `localStorage.DEBUG_MODE = "true"` untuk verbose console output
- **Export logs**: Download log history sebagai `.txt` file

### 🔒 Security

- **PIN validation**: Format (4-6 digit), brute force protection
- **Email validation**: RFC-compliant check
- **Phone validation**: Indonesia WhatsApp format checker
- **Date validation**: YYYY-MM-DD format + date existence check
- **Text length**: Min-max character validation
- **XSS prevention**: Escape HTML, remove script tags & event handlers
- **CSRF tokens**: Generate & validate untuk backend requests
- **Rate limiting**: Configurable per-key (attempts, time window)

### 📱 Mobile Responsiveness

- **Improved viewport**: Zoom control untuk accessibility
- **Mobile-first CSS**: Input font-size 16px untuk prevent iOS auto-zoom
- **Touch-friendly forms**: Full-width selects & inputs di mobile

### 🌙 Dark Mode Support

- **Auto detection**: Mengikuti preferensi sistem user (OS-level dark mode)
- **Manual toggle**: Button 🌙 di navbar untuk switch mode
- **Persistent storage**: Preferensi disimpan di localStorage
- **Smooth transitions**: CSS transition 300ms untuk perubahan mulus
- **Full page coverage**: Semua halaman (index + 6 pages) support dark mode
- **Optimized colors**: Kontras tinggi untuk accessibility & readability
- **Theme colors**: Teal untuk primary, slate untuk backgrounds & text

### 📈 Google Analytics Integration

- Placeholder untuk Google Analytics ID di setiap halaman
- Replace `G-XXXXXXXXXX` dengan ID Analytics Anda
- Track: page views, user interactions, events

### 🧪 Testing Framework

- Unit tests untuk fungsi kritis: `hitungRataRata()`, `adaDataProgram()`, validations
- Test coverage: 30+ test cases
- JSON export untuk CI/CD integration

---

## 🚀 Quick Start Setup

### 1. Enable Debug Mode (Development)

```javascript
// Di browser console
localStorage.DEBUG_MODE = "true";
location.reload();
```

### 2. Setup Google Analytics

1. Dapatkan ID dari [Google Analytics](https://analytics.google.com)
2. Replace semua `G-XXXXXXXXXX` dengan ID Anda di:
   - `index.html`
   - `pages/admin-input.html`
   - `pages/iep-laporan.html`

### 3. Run Tests

```javascript
// Di browser console saat halaman dimuat
Tests.runAllTests();

// Export results
Tests.exportResults();
```

### 4. Check Logs

```javascript
// Di browser console
Logger.history; // Lihat semua logs
Logger.exportLogs(); // Download logs sebagai file
Logger.clearLogs(); // Hapus semua logs
```

### 5. Use Dark Mode

```javascript
// Dark mode toggle button (🌙) sudah aktif otomatis di navbar
// Cukup klik button untuk toggle antara light & dark mode

// Atau gunakan di console:
const darkMode = new DarkModeManager();
darkMode.toggle(); // Toggle dark mode ON/OFF
darkMode.enable(); // Force enable dark mode
darkMode.disable(); // Force disable dark mode

// Check status:
const isDarkMode = document.documentElement.classList.contains("dark");
console.log(isDarkMode ? "🌙 Dark Mode ON" : "☀️ Light Mode ON");

// Force reset ke system preference:
localStorage.removeItem("darkModeEnabled");
location.reload();
```

---

## 🔧 Configuration

### Logger Configuration

```javascript
// Disable/enable debug mode
Logger.DEBUG_MODE = false;

// Max log entries (default: 50)
Logger.MAX_LOGS = 100;
```

### Security Configuration

```javascript
// Rate limit untuk PIN (5 attempts dalam 60000ms = 1 menit)
Security.checkRateLimit("pin_attempts_guru", 5, 60000);

// Validate text length
Security.validateTextLength(text, 3, 500); // min 3, max 500
```

### Dark Mode Configuration

Dark mode sekarang menggunakan **centralized configuration** dari `js/config.js`:

```javascript
// js/config.js
window.KONFIG.DARK_MODE = {
  defaultMode: "auto", // 'light', 'dark', 'auto'
  toggleButtonId: "darkModeToggle",
  toggleIconLight: "🌙", // Icon saat light mode
  toggleIconDark: "☀️", // Icon saat dark mode
  enableTransitions: true, // Smooth transition antar mode
  storageKey: "darkModeEnabled",
};
```

#### Opsi `defaultMode`:

- **`"auto"`** (default): Mengikuti preferensi sistem user, bisa di-override dengan toggle button
- **`"dark"`**: Selalu dark mode by default, tapi user bisa switch
- **`"light"`**: Selalu light mode by default, tapi user bisa switch

#### **Untuk mengubah default mode:**

1. Edit `js/config.js`
2. Ubah nilai `defaultMode` sesuai preferensi
3. Save & refresh browser

---

## 🔧 Dark Mode Fixes (v0.3.3+)

### Masalah yang Diperbaiki:

1. ✅ **Toggle button tidak berfungsi** - Fixed script loading order
2. ✅ **Initialization timing** - Improved with retry mechanism
3. ✅ **Missing configuration** - Added centralized config system
4. ✅ **Missing documentation** - Added DARK_MODE_GUIDE.md

### Changes:

**1. Script Loading Order** - Fixed in all files:

- OLD: darkmode.js → config.js
- NEW: config.js → darkmode.js → logger.js → security.js → tests.js

Updated files:

- `index.html`
- `pages/admin-input.html`
- `pages/buku-penghubung.html`
- `pages/galeri.html`
- `pages/iep-laporan.html`
- `pages/mapel.html`
- `pages/program-tahunan.html`

**2. js/darkmode.js** - Improved implementation:

- Added config support from `window.KONFIG.DARK_MODE`
- Robust initialization with retry mechanism
- Proper event listener attachment with cleanup
- Support for transitions from config
- Better error handling

**3. js/config.js** - Added Dark Mode section:

- Centralized dark mode configuration
- Organized config into sections (DARK_MODE, GURU, SISWA, etc)
- Full documentation of config options

**4. New Guide** - DARK_MODE_GUIDE.md:

- Quick start guide
- Configuration options
- Manual console control
- Troubleshooting tips
- LocalStorage management
- Browser DevTools integration

### Testing Dark Mode:

```javascript
// Open Console (F12) dan run:

// 1. Check if everything loaded
console.log(window.KONFIG?.DARK_MODE, "✓ Config");
console.log(window.__darkModeInstance, "✓ Instance");
console.log(DarkModeManager, "✓ Class");

// 2. Get instance
const dm = DarkModeManager.getInstance();

// 3. Test toggle
dm.toggle(); // Should work now!

// 4. Force enable dark mode
dm.enable();

// 5. Force light mode
dm.disable();

// 6. Check current state
const isDark = document.documentElement.classList.contains("dark");
console.log(isDark ? "🌙 Dark Mode ON" : "☀️ Light Mode ON");
```

---

## 📝 Migration Guide dari v0.3.2

**Tidak ada breaking changes!** Semua update backward compatible.

Jika Anda sudah punya custom JS di halaman:

1. Pastikan script load order: `logger.js` → `security.js` → `config.js` → custom script
2. Update error handling: ganti `alert()` dengan `Logger.error()`
3. Update fetch calls: gunakan `Logger.fetchSafe()` atau wrap dengan try-catch
4. Update localStorage: gunakan `Logger.saveToStorage()` & `Logger.readFromStorage()`

---

## 🐛 Debugging

### Enable Debug Mode

```javascript
// Buka DevTools (F12) Console
Logger.DEBUG_MODE = true;
Logger.history.slice(-10); // Lihat 10 log terakhir
```

### Check Network

```javascript
// Monitor fetch requests
// DevTools → Network tab
// Atau gunakan Logger.fetchSafe() yang auto-log semua requests
```

### Inspect Logs

```javascript
// Di console
Logger.history.filter((log) => log.level === "error"); // Lihat semua errors
Logger.history.filter((log) => log.timestamp); // Group by timestamp
```

---

## 📊 Performance Impact

- **logger.js**: ~4KB minified
- **security.js**: ~3KB minified
- **tests.js**: ~3KB minified
- **darkmode.js**: ~2KB minified
- **Total overhead**: ~12KB (gzip: ~3.5KB)
- **Memory usage**: ~100KB untuk max 50 logs + data + dark mode preferences

Tidak ada performance degradation karena:

- Logger events async & non-blocking
- Security validations lightweight (regex based)
- Tests hanya run on-demand
- Dark mode switches dengan class toggle (native CSS, zero JS overhead)

---

## 🎓 Learning Resources

- [MDN Web Docs - Input Validation](https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation)
- [OWASP - Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [Web Security Academy](https://portswigger.net/web-security)

---

## 📞 Support

Jika ada pertanyaan atau bug:

1. Check `Logger.history` untuk error details
2. Run `Tests.runAllTests()` untuk verify functionality
3. Check console untuk unhandled errors

---

**Version**: 0.3.3+ (with Dark Mode) | **Date**: 2026-08-17
