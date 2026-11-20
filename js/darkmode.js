// js/darkmode.js
// Dark Mode Manager - Mengelola preferensi dan toggle dark mode dengan default UI config

// Global Dark Mode Configuration
const DarkModeConfig = {
  storageKey: "darkModeEnabled",
  defaultMode: "auto", // 'light', 'dark', 'auto' (mengikuti system preference)
  toggleButtonId: "darkModeToggle",
  toggleIconLight: "🌙",
  toggleIconDark: "☀️",
  enableTransitions: true,
};

class DarkModeManager {
  constructor(config = {}) {
    // Gunakan config dari KONFIG.DARK_MODE jika ada, otherwise gunakan default
    const externalConfig = window.KONFIG && window.KONFIG.DARK_MODE ? window.KONFIG.DARK_MODE : {};
    this.config = { ...DarkModeConfig, ...externalConfig, ...config };
    this.storageKey = this.config.storageKey;
    this.isInitialized = false;
    this.init();
  }

  init() {
    // Cek apakah sudah di-initialize
    if (this.isInitialized) return;
    this.isInitialized = true;

    // Apply dark mode berdasarkan preferensi
    this.applyPreference();

    // Setup toggle button (dengan retry jika belum tersedia)
    this.setupToggleButton();

    // Listen untuk perubahan system preference
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
      if (!this.getSavedPreference()) {
        e.matches ? this.enable() : this.disable();
      }
    });
  }

  applyPreference() {
    const isDark = this.getDarkModeState();
    if (isDark) {
      this.enable(false); // false = don't update toggle, belum siap
    } else {
      this.disable(false);
    }
  }

  getDarkModeState() {
    const saved = this.getSavedPreference();

    // Jika ada preferensi tersimpan, gunakan itu
    if (saved !== null) {
      return saved;
    }

    // Jika default mode adalah 'auto', gunakan system preference
    if (this.config.defaultMode === "auto") {
      return this.getSystemPreference();
    }

    // Jika default mode adalah 'dark', enable dark mode
    if (this.config.defaultMode === "dark") {
      return true;
    }

    // Default: light mode
    return false;
  }

  getSavedPreference() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved === null) return null;
      return JSON.parse(saved);
    } catch (e) {
      console.warn("Error reading dark mode preference:", e);
      return null;
    }
  }

  getSystemPreference() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  setupToggleButton() {
    // Coba setup button sekarang
    if (this.attachToggleListener()) {
      this.updateToggleIcon();
      return;
    }

    // Jika button belum ada, retry setelah DOM ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        if (this.attachToggleListener()) {
          this.updateToggleIcon();
        }
      });
    }
  }

  attachToggleListener() {
    const toggle = document.getElementById(this.config.toggleButtonId);
    if (!toggle) return false;

    // Hapus listener lama jika ada
    if (this.boundToggle) {
      toggle.removeEventListener("click", this.boundToggle);
    }

    // Attach listener dengan bind
    this.boundToggle = () => this.toggle();
    toggle.addEventListener("click", this.boundToggle);
    return true;
  }

  enable(updateUI = true) {
    if (this.config.enableTransitions) {
      document.documentElement.style.transition = "color 0.3s ease, background-color 0.3s ease";
    }
    document.documentElement.classList.add("dark");
    if (updateUI !== false) {
      localStorage.setItem(this.storageKey, "true");
    }
    if (updateUI !== false) {
      this.updateToggleIcon();
    }
  }

  disable(updateUI = true) {
    if (this.config.enableTransitions) {
      document.documentElement.style.transition = "color 0.3s ease, background-color 0.3s ease";
    }
    document.documentElement.classList.remove("dark");
    if (updateUI !== false) {
      localStorage.setItem(this.storageKey, "false");
    }
    if (updateUI !== false) {
      this.updateToggleIcon();
    }
  }

  toggle() {
    if (document.documentElement.classList.contains("dark")) {
      this.disable();
    } else {
      this.enable();
    }
  }

  updateToggleIcon() {
    const toggle = document.getElementById(this.config.toggleButtonId);
    if (!toggle) return;

    const isDark = document.documentElement.classList.contains("dark");
    toggle.textContent = isDark ? this.config.toggleIconDark : this.config.toggleIconLight;
    toggle.setAttribute("aria-label", isDark ? "Aktifkan light mode" : "Aktifkan dark mode");
  }

  // Public API untuk kontrol manual
  static getInstance() {
    if (!window.__darkModeInstance) {
      window.__darkModeInstance = new DarkModeManager();
    }
    return window.__darkModeInstance;
  }

  static setConfig(config) {
    if (window.KONFIG && window.KONFIG.DARK_MODE) {
      Object.assign(window.KONFIG.DARK_MODE, config);
    } else {
      Object.assign(DarkModeConfig, config);
    }
  }
}

// Global singleton instance
let darkModeInstance = null;

// Initialize saat DOM ready
function initDarkMode() {
  if (darkModeInstance) return;
  darkModeInstance = new DarkModeManager();
  window.__darkModeInstance = darkModeInstance;
}

// Priority 1: DOMContentLoaded
document.addEventListener("DOMContentLoaded", initDarkMode);

// Priority 2: Jika sudah di-load sebelum script ini dijalankan
if (document.readyState !== "loading") {
  initDarkMode();
}
