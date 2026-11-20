// js/logger.js
// ============================================================
// SISTEM ERROR HANDLING & LOGGING
// Menangani error koneksi backend, localStorage, validasi form,
// dan menyimpan log untuk debugging.
// ============================================================

window.Logger = {
  // Menyimpan log history (max 50 entries untuk menghindari memory leak)
  history: [],
  MAX_LOGS: 50,
  DEBUG_MODE: localStorage.getItem("DEBUG_MODE") === "true", // Set ke true untuk development

  /**
   * Catat log dengan timestamp
   * @param {string} level - 'info', 'warn', 'error', 'success'
   * @param {string} message - Pesan log
   * @param {object} data - Data tambahan (optional)
   */
  log(level = "info", message = "", data = null) {
    const timestamp = new Date().toLocaleTimeString("id-ID");
    const logEntry = { timestamp, level, message, data };

    // Simpan ke history
    this.history.push(logEntry);
    if (this.history.length > this.MAX_LOGS) {
      this.history.shift(); // Hapus log paling lama
    }

    // Console output untuk development
    if (this.DEBUG_MODE) {
      const style = {
        info: "color: #0072B2; font-weight: bold",
        warn: "color: #E69F00; font-weight: bold",
        error: "color: #D62828; font-weight: bold",
        success: "color: #009E73; font-weight: bold",
      };
      console.log(`%c[${timestamp}] ${message}`, style[level] || "");
      if (data) console.log("→", data);
    }

    return logEntry;
  },

  /**
   * Log info level
   */
  info(message, data) {
    return this.log("info", message, data);
  },

  /**
   * Log warning level
   */
  warn(message, data) {
    return this.log("warn", message, data);
  },

  /**
   * Log error level + toast notification
   */
  error(message, data) {
    this.log("error", message, data);
    // Tampilkan toast error ke user
    if (window.showToast) {
      window.showToast(message, "error", 5000);
    }
    return message;
  },

  /**
   * Log success level + toast notification
   */
  success(message, data) {
    this.log("success", message, data);
    // Tampilkan toast success ke user
    if (window.showToast) {
      window.showToast(message, "success", 3000);
    }
    return message;
  },

  /**
   * Export log history sebagai file (untuk debugging)
   */
  exportLogs() {
    const logText = this.history.map((log) => `[${log.timestamp}] ${log.level.toUpperCase()}: ${log.message}${log.data ? " → " + JSON.stringify(log.data) : ""}`).join("\n");

    const blob = new Blob([logText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `log_${new Date().getTime()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    this.info("Logs exported", { filename: a.download });
  },

  /**
   * Hapus semua log
   */
  clearLogs() {
    this.history = [];
    this.log("info", "All logs cleared");
  },

  /**
   * Wrap fetch dengan error handling otomatis
   */
  async fetchSafe(url, options = {}) {
    try {
      this.info(`Fetching: ${url}`);
      const response = await fetch(url, options);

      // Request mode "no-cors" (dipakai admin.js untuk POST ke Apps Script)
      // menghasilkan respons opaque: status 0 dan response.ok selalu false,
      // padahal request-nya SUDAH terkirim. Jangan perlakukan sebagai error.
      if (response.type === "opaque") {
        this.info(`Request terkirim (no-cors, respons opaque, tidak bisa diverifikasi): ${url}`);
        return { success: true, data: null, unverified: true };
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      this.success(`Fetch berhasil: ${url}`);
      return { success: true, data };
    } catch (err) {
      this.error(`Fetch gagal: ${url}`, { error: err.message });
      return { success: false, error: err.message };
    }
  },

  /**
   * Wrap localStorage dengan error handling
   */
  saveToStorage(key, value, namespace = "APP") {
    try {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const storageSize = new Blob(Object.values(localStorage)).size;

      if (storageSize > maxSize) {
        throw new Error("LocalStorage hampir penuh (> 5MB)");
      }

      // namespace kosong = pakai key apa adanya (tanpa prefix).
      // Dipakai admin.js supaya key simpan == key baca.
      const storageKey = namespace ? `${namespace}_${key}` : key;
      localStorage.setItem(storageKey, JSON.stringify(value));
      this.info(`Data saved to localStorage: ${storageKey}`);
      return true;
    } catch (err) {
      this.error(`Gagal simpan ke localStorage: ${err.message}`, { key });
      return false;
    }
  },

  /**
   * Wrap localStorage read dengan error handling
   */
  readFromStorage(key, namespace = "APP", defaultValue = null) {
    try {
      const storageKey = namespace ? `${namespace}_${key}` : key;
      const stored = localStorage.getItem(storageKey);
      if (!stored) return defaultValue;
      return JSON.parse(stored);
    } catch (err) {
      this.warn(`Gagal baca dari localStorage: ${err.message}`, { key });
      return defaultValue;
    }
  },

  /**
   * Validasi input sebelum submit form
   */
  validateForm(formElement) {
    const errors = [];

    if (!formElement || !(formElement instanceof HTMLFormElement)) {
      this.error("Invalid form element");
      return errors;
    }

    const inputs = formElement.querySelectorAll("input, textarea, select");
    inputs.forEach((input) => {
      if (input.hasAttribute("required") && !input.value.trim()) {
        errors.push(`${input.name || input.id} tidak boleh kosong`);
      }
    });

    if (errors.length > 0) {
      this.warn(`Validasi form gagal: ${errors.length} field kosong`, { errors });
    } else {
      this.info("Form validation passed");
    }

    return errors;
  },
};

// Global error handler untuk unhandled rejections
window.addEventListener("unhandledrejection", (event) => {
  Logger.error(`Unhandled Promise Rejection: ${event.reason}`);
  event.preventDefault();
});

// Global error handler untuk runtime errors
window.addEventListener("error", (event) => {
  Logger.error(`Runtime Error: ${event.message}`, {
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
  });
});
