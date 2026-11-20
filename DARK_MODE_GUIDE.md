# 🌙 Dark Mode Setup & Configuration Guide

## Quick Start

Dark mode sudah **otomatis aktif** di semua halaman! Tidak perlu setup tambahan.

### Fitur Default:

- ✅ Toggle button 🌙 di navbar semua halaman
- ✅ Auto-detect preferensi sistem user (OS-level dark mode)
- ✅ Simpan preferensi user di localStorage
- ✅ Smooth transitions 300ms saat berganti mode
- ✅ Optimal colors untuk accessibility

---

## Default Configuration

Dark mode menggunakan default config dari `js/config.js`:

```javascript
window.KONFIG.DARK_MODE = {
  defaultMode: "auto", // 'light', 'dark', 'auto'
  toggleButtonId: "darkModeToggle",
  toggleIconLight: "🌙", // Icon saat light mode
  toggleIconDark: "☀️", // Icon saat dark mode
  enableTransitions: true, // Smooth transition antar mode
  storageKey: "darkModeEnabled",
};
```

---

## Cara Menggunakan

### 1. **Default Behavior (Recommended)**

Cukup klik tombol 🌙 di navbar untuk toggle dark mode:

- **Light mode** → Click → **Dark mode** (icon jadi ☀️)
- **Dark mode** → Click → **Light mode** (icon jadi 🌙)

### 2. **Manual Control via Console**

Toggle dark mode programmatically:

```javascript
// Get instance
const darkMode = DarkModeManager.getInstance();

// Toggle
darkMode.toggle();

// Enable dark mode
darkMode.enable();

// Disable (light mode)
darkMode.disable();

// Check current state
const isDark = document.documentElement.classList.contains("dark");
console.log(isDark ? "🌙 Dark Mode ON" : "☀️ Light Mode ON");
```

### 3. **Customize Configuration**

Edit `js/config.js` untuk mengubah default behavior:

```javascript
window.KONFIG.DARK_MODE = {
  defaultMode: "dark", // Change to: 'light', 'dark', 'auto'
  toggleButtonId: "darkModeToggle",
  toggleIconLight: "🌙",
  toggleIconDark: "☀️",
  enableTransitions: true,
  storageKey: "darkModeEnabled",
};
```

#### Opsi `defaultMode`:

- **`"auto"`** (default): Mengikuti preferensi sistem user
  - Jika user set dark mode di OS → dark mode aktif
  - Jika user tidak set → light mode (fallback)
  - User bisa override dengan klik toggle button

- **`"dark"`**: Selalu dark mode by default
  - Saat pertama kali buka, langsung dark mode
  - User bisa switch ke light mode dengan toggle button

- **`"light"`**: Selalu light mode by default
  - Saat pertama kali buka, langsung light mode
  - User bisa switch ke dark mode dengan toggle button

### 4. **Customize Icons**

```javascript
// Edit di js/config.js
window.KONFIG.DARK_MODE = {
  toggleIconLight: "☀️", // Change this (light mode icon)
  toggleIconDark: "🌙", // Change this (dark mode icon)
  // ... rest of config
};
```

---

## How It Works

### Initialization Flow:

1. **Page Load** → index.html loaded
2. **Script Loading Order:**
   - `config.js` loaded (defines KONFIG.DARK_MODE)
   - `darkmode.js` loaded (reads KONFIG.DARK_MODE)
   - Other scripts loaded

3. **Dark Mode Manager Initialization:**
   - Check localStorage for saved preference
   - If no saved preference:
     - If `defaultMode: "auto"` → check system preference
     - If `defaultMode: "dark"` → enable dark mode
     - If `defaultMode: "light"` → disable dark mode
   - Apply 'dark' class to `<html>` element
   - Setup toggle button listener

4. **User Interaction:**
   - User clicks toggle button → toggle() called
   - Dark mode enabled/disabled → icon updated → localStorage saved

### CSS Implementation:

Dark mode menggunakan Tailwind's `dark:` prefix:

```html
<!-- Light mode: bg-white, Dark mode: bg-slate-800 -->
<div class="bg-white dark:bg-slate-800">Content</div>

<!-- Light mode: text-slate-700, Dark mode: text-slate-200 -->
<p class="text-slate-700 dark:text-slate-200">Text</p>
```

---

## Troubleshooting

### Toggle button tidak berfungsi?

**Check 1: Button ID**

```javascript
// Verify button exists with correct ID
const toggle = document.getElementById("darkModeToggle");
console.log(toggle ? "✓ Button found" : "✗ Button NOT found");
```

**Check 2: Script loading order**

```javascript
// Verify KONFIG is loaded
console.log(window.KONFIG ? "✓ Config loaded" : "✗ Config NOT loaded");

// Verify DarkModeManager exists
console.log(typeof DarkModeManager !== "undefined" ? "✓ DarkMode loaded" : "✗ DarkMode NOT loaded");
```

**Check 3: Instance initialization**

```javascript
// Check if instance created
console.log(window.__darkModeInstance ? "✓ Instance created" : "✗ Instance NOT created");

// Or get instance
const darkMode = DarkModeManager.getInstance();
console.log(darkMode);
```

**Check 4: Toggle listener attached**

```javascript
// Try toggle manually
const darkMode = DarkModeManager.getInstance();
darkMode.toggle();
console.log("Toggled!");
```

### Dark mode tidak apply ke page?

**Check 1: HTML element**

```javascript
// Verify 'dark' class on html
const isDark = document.documentElement.classList.contains("dark");
console.log(isDark ? "✓ Dark class present" : "✗ Dark class NOT present");
```

**Check 2: CSS classes in HTML**

```html
<!-- Make sure elements have dark: variants -->
<div class="bg-white dark:bg-slate-800">✓ Has dark variant</div>

<div class="bg-white">✗ Missing dark variant</div>
```

**Check 3: Tailwind config**

```javascript
// Verify darkMode: 'class' in Tailwind config
// (should be in index.html <head> script)
tailwind.config = {
  darkMode: "class", // This must be present
  // ...
};
```

---

## Advanced: Custom Configuration per Page

Jika ingin konfigurasi berbeda per halaman, edit sebelum darkmode.js loaded:

```html
<!-- example.html -->
<head>
  <script>
    // Override config sebelum darkmode.js loaded
    window.KONFIG = window.KONFIG || {};
    window.KONFIG.DARK_MODE = {
      defaultMode: "dark", // This page default to dark
      toggleIconLight: "💡", // Custom icons
      toggleIconDark: "🌙",
      // ... other config
    };
  </script>

  <script src="js/config.js"></script>
  <script src="js/darkmode.js"></script>
  <!-- ... rest of scripts -->
</head>
```

---

## LocalStorage

Dark mode preference disimpan di browser's localStorage:

```javascript
// Key: "darkModeEnabled"
// Value: "true" (dark mode) atau "false" (light mode)

// View saved preference:
console.log(localStorage.getItem("darkModeEnabled"));

// Clear preference (back to system default):
localStorage.removeItem("darkModeEnabled");
location.reload();

// Force dark mode:
localStorage.setItem("darkModeEnabled", "true");
location.reload();

// Force light mode:
localStorage.setItem("darkModeEnabled", "false");
location.reload();
```

---

## Browser DevTools

### View in Light Mode (devtools):

```javascript
// Open Console (F12)
document.documentElement.classList.remove("dark");
```

### View in Dark Mode (devtools):

```javascript
// Open Console (F12)
document.documentElement.classList.add("dark");
```

### Emulate System Dark Mode:

1. Open DevTools (F12)
2. Click ⋮ (three dots) → More tools → Rendering
3. Find "Emulate CSS media feature prefers-color-scheme"
4. Select "prefers-color-scheme: dark"

---

## Performance

- **darkmode.js size**: ~2KB minified
- **CSS overhead**: 0KB (using native Tailwind `dark:` prefix)
- **Memory usage**: ~1KB for localStorage + instance
- **Transitions**: Native CSS (zero JS overhead)

---

## Files Involved

| File             | Role                                    |
| ---------------- | --------------------------------------- |
| `js/config.js`   | ⚙️ Dark mode config definition          |
| `js/darkmode.js` | 🌙 Dark mode manager class              |
| `css/style.css`  | 🎨 Dark mode styles for custom elements |
| `index.html`     | 📄 Main page with dark mode             |
| `pages/*.html`   | 📄 All subpages with dark mode          |

---

## CSS Customization

Edit `css/style.css` untuk custom dark mode styles:

```css
/* Example: Dark mode card styling */
.dark .card {
  background: linear-gradient(...); /* Custom dark bg */
  border-color: #334155;
}

.dark .card-title {
  color: #e2e8f0; /* Light text for dark bg */
}
```

---

## Version

- **Dark Mode Version**: 1.0
- **Last Updated**: 2026-08-17
- **Tailwind Version**: CDN (latest)
- **Browser Support**: All modern browsers (Chrome, Firefox, Safari, Edge)

---

## Support

Jika ada masalah:

1. Check localStorage: `console.log(localStorage.getItem('darkModeEnabled'))`
2. Check config: `console.log(window.KONFIG.DARK_MODE)`
3. Check instance: `console.log(window.__darkModeInstance)`
4. Refresh page: `location.reload()`
5. Clear preference & retry: `localStorage.removeItem('darkModeEnabled'); location.reload();`
