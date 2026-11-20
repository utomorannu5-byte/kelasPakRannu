// js/security.js
// ============================================================
// SISTEM VALIDASI & SANITASI KEAMANAN
// Input validation, output sanitization, CSRF protection, dll.
// ============================================================

window.Security = {
  /**
   * Escape HTML untuk mencegah XSS
   */
  escapeHtml(text) {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return String(text).replace(/[&<>"']/g, (m) => map[m]);
  },

  /**
   * Sanitize text input (hapus karakter berbahaya)
   */
  sanitizeInput(input) {
    if (typeof input !== "string") return "";
    // Hapus script tags, event handlers, dll
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, "")
      .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
      .trim();
  },

  /**
   * Validasi PIN (hanya angka 4-6 digit)
   */
  validatePin(pin) {
    const pinStr = String(pin).trim();
    if (!/^\d{4,6}$/.test(pinStr)) {
      return { valid: false, error: "PIN harus 4-6 angka" };
    }
    return { valid: true };
  },

  /**
   * Validasi email
   */
  validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return { valid: regex.test(email), error: regex.test(email) ? null : "Email tidak valid" };
  },

  /**
   * Validasi nomor WhatsApp Indonesia
   */
  validatePhoneNumber(phone) {
    const phoneStr = String(phone).replace(/\D/g, "");
    const regex = /^(62|0)8\d{7,10}$/; // 62 atau 0, lalu 8, lalu 7-10 digit

    if (!regex.test(phoneStr)) {
      return { valid: false, error: "Nomor WhatsApp tidak valid (gunakan format 62 atau 0)" };
    }
    return { valid: true };
  },

  /**
   * Validasi tanggal format YYYY-MM-DD
   */
  validateDate(dateStr) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) {
      return { valid: false, error: "Format tanggal harus YYYY-MM-DD" };
    }

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return { valid: false, error: "Tanggal tidak valid" };
    }

    return { valid: true };
  },

  /**
   * Validasi panjang text (min-max characters)
   */
  validateTextLength(text, minLen = 1, maxLen = 1000) {
    const len = String(text).trim().length;
    if (len < minLen) {
      return { valid: false, error: `Minimal ${minLen} karakter` };
    }
    if (len > maxLen) {
      return { valid: false, error: `Maksimal ${maxLen} karakter` };
    }
    return { valid: true };
  },

  /**
   * Validasi form input dengan rules
   * Contoh: Security.validateFormFields({
   *   pin: { value: "1818", rules: ["required", "pin"] },
   *   email: { value: "test@gmail.com", rules: ["email"] },
   *   notes: { value: "...", rules: ["maxlen:500"] }
   * })
   */
  validateFormFields(fields) {
    const errors = {};

    for (const fieldName in fields) {
      const field = fields[fieldName];
      const value = field.value;
      const rules = field.rules || [];

      for (const rule of rules) {
        let result = { valid: true };

        if (rule === "required") {
          result = { valid: Boolean(String(value).trim()) };
          if (!result.valid) errors[fieldName] = "Wajib diisi";
        } else if (rule === "pin") {
          result = this.validatePin(value);
          if (!result.valid) errors[fieldName] = result.error;
        } else if (rule === "email") {
          result = this.validateEmail(value);
          if (!result.valid) errors[fieldName] = result.error;
        } else if (rule === "phone") {
          result = this.validatePhoneNumber(value);
          if (!result.valid) errors[fieldName] = result.error;
        } else if (rule === "date") {
          result = this.validateDate(value);
          if (!result.valid) errors[fieldName] = result.error;
        } else if (rule.startsWith("minlen:")) {
          const minLen = parseInt(rule.split(":")[1]);
          result = this.validateTextLength(value, minLen);
          if (!result.valid) errors[fieldName] = result.error;
        } else if (rule.startsWith("maxlen:")) {
          const maxLen = parseInt(rule.split(":")[1]);
          result = this.validateTextLength(value, 0, maxLen);
          if (!result.valid) errors[fieldName] = result.error;
        }

        if (!result.valid) break; // Stop validasi di field ini jika ada error
      }
    }

    return { valid: Object.keys(errors).length === 0, errors };
  },

  /**
   * Render HTML safely (prevent XSS)
   */
  renderSafeHtml(htmlString) {
    const div = document.createElement("div");
    div.textContent = htmlString; // textContent = plain text, aman dari XSS
    return div.innerHTML;
  },

  /**
   * Generate CSRF token (untuk request ke backend)
   */
  generateCsrfToken() {
    const token = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem("csrf_token", token);
    return token;
  },

  /**
   * Validasi CSRF token
   */
  validateCsrfToken(token) {
    const stored = sessionStorage.getItem("csrf_token");
    return stored && stored === token;
  },

  /**
   * Rate limiting untuk prevent brute force
   */
  checkRateLimit(key, maxAttempts = 5, windowMs = 60000) {
    const now = Date.now();
    const storageKey = `rateLimit_${key}`;
    let attempts = JSON.parse(localStorage.getItem(storageKey) || "[]");

    // Hapus attempts yang sudah expire
    attempts = attempts.filter((time) => now - time < windowMs);

    if (attempts.length >= maxAttempts) {
      Logger.warn(`Rate limit exceeded for: ${key}`, { attempts: attempts.length });
      return { allowed: false, remainingTime: windowMs - (now - attempts[0]) };
    }

    // Tambah attempt baru
    attempts.push(now);
    localStorage.setItem(storageKey, JSON.stringify(attempts));

    return { allowed: true, attemptsUsed: attempts.length, attemptsRemaining: maxAttempts - attempts.length };
  },

  /**
   * Reset rate limit
   */
  resetRateLimit(key) {
    localStorage.removeItem(`rateLimit_${key}`);
  },
};
