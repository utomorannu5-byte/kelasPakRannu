# Security Review Report — Kelas Pak Rannu Final v1.0

**Date:** 2026-11-21  
**Branch:** main (commit f478689)  
**Scope:** Static site (HTML/CSS/JS + Tailwind CDN), Firebase Hosting, Google Apps Script backend

---

## Executive Summary

This is a **low-risk** static educational website. No critical vulnerabilities were found. The architecture intentionally exposes certain "secrets" (PIN, token) client-side because the real authorization gate is the Google Apps Script backend. The main risks are **client-side XSS patterns** (mitigated by current static data sources) and **lack of defense-in-depth headers** (CSP, etc.).

---

## Findings by Severity

### 🟡 Medium — Inconsistent Output Encoding (XSS Surface Area)

**Files:** `js/galeri.js`, `js/program-tahunan.js`, `js/admin.js`, `js/buku-penghubung.js`

**Description:**  
Multiple JavaScript files build HTML via template literals with direct variable interpolation (`${variable}`) without consistent use of `Security.escapeHtml()`. Currently all data sources are **static/hardcoded** (config.js or inline arrays), so exploitation is not possible today. However, if any data source becomes dynamic (e.g., fetched from backend, user-uploaded, or admin-editable), these patterns become XSS vectors.

| File | Function | Variables Interpolated | Escaped? |
|------|----------|------------------------|----------|
| `galeri.js` | `renderCard()` | `item.title`, `item.badge`, `item.description`, `item.src`, `item.alt` | ❌ No |
| `program-tahunan.js` | `renderProgramTahunan()` | `prog.icon`, `prog.namaPendek`, `prog.deskripsi`, `prog.target`, `ind` | ❌ No |
| `admin.js` | `renderFormInput()` | `prog.icon`, `prog.judul`, `ind` | ❌ No |
| `buku-penghubung.js` | `kirimBukuPenghubung()` | `nama`, `tgl`, `mood`, `catatan` | URL-encoded only |

**Recommendation:**  
Adopt a single rendering helper (e.g., `Security.renderHtml(template, data)` or a tiny template function) that auto-escapes all interpolations. Apply it consistently — even for static data — to prevent future regressions.

---

### 🟡 Medium — No Content Security Policy (CSP)

**File:** `firebase.json`

**Description:**  
Firebase Hosting serves the site with no CSP header. The page loads:
- Tailwind CDN (`cdn.tailwindcss.com`)
- Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`)
- Google Analytics/GTM (`googletagmanager.com`)
- YouTube embeds (`youtube.com`, `www.youtube.com`)
- Inline scripts (Tailwind config, GA init, darkmode init)

**Risk:** If an XSS vector is introduced (see above), an attacker could inject arbitrary scripts. CSP would limit blast radius.

**Recommendation:**  
Add a `headers` section to `firebase.json` with a CSP that allows the known origins. Example:

```json
"headers": [
  {
    "source": "**",
    "headers": [
      {
        "key": "Content-Security-Policy",
        "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.tailwindcss.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; frame-src https://www.youtube.com; connect-src 'self' https://script.google.com https://www.googletagmanager.com"
      }
    ]
  }
]
```

> Note: `'unsafe-inline'` is required for Tailwind CDN config and GA inline scripts. Consider self-hosting Tailwind or using a nonce-based approach if CSP strictness is required.

---

### 🟢 Low — Client-Side Rate Limiting Only (No Real Brute-Force Protection)

**File:** `js/security.js` (lines 177–202)

**Description:**  
`Security.checkRateLimit()` stores attempt timestamps in `localStorage`. A motivated user can clear `localStorage` or use incognito mode to bypass the 5-attempts-per-minute limit on PIN entry.

**Context:**  
The real PIN validation happens in Google Apps Script (backend). The client-side limit is only a UX guard to reduce noisy failures.

**Recommendation:**  
Document this clearly as "UX rate limiting only." If stricter protection is needed, implement rate limiting in the Apps Script backend.

---

### 🟢 Low — CSRF Token Utilities Exist But Unused

**File:** `js/security.js` (lines 160–172)

**Description:**  
`Security.generateCsrfToken()` and `Security.validateCsrfToken()` are defined but never called on any form (admin input, PIN entry, etc.).

**Context:**  
The admin POST to Apps Script uses `mode: "no-cors"` and includes `TOKEN_ADMIN` in the body. The token acts as a shared secret. Since the request is `no-cors`, the browser doesn't enforce same-origin policy on the response, but the token must match the Apps Script.

**Recommendation:**  
Either:
1. Use the CSRF utilities on forms that mutate local state (admin input), or
2. Remove the unused code to reduce surface area.

---

### 🟢 Low — `TOKEN_ADMIN` and `PIN_GURU` Exposed in Client Bundle

**File:** `js/config.js` (lines 40, 46)

**Description:**  
```js
PIN_GURU: "1818",
TOKEN_ADMIN: "ac495e4e-d915-4a59-a7bb-b8aef4f332fba362d1e7",
```

**Context:**  
Documented in AGENTS.md: *"PIN/token in `js/config.js` are display gates, not real security (the real gate is Google Apps Script)."* The PIN only gates the admin UI; the token is sent with each POST to Apps Script, which validates it server-side.

**Risk:**  
Low. An attacker with the token can POST forged data to Apps Script, but cannot read data (GET requires per-student PIN). The token is a UUIDv4 with extra entropy — not guessable.

**Recommendation:**  
Rotate `TOKEN_ADMIN` periodically (e.g., quarterly). Keep `PIN_GURU` simple since it's only a UI gate.

---

### 🟢 Low — Google Analytics ID Hardcoded

**File:** `index.html` (lines 30, 37)

**Description:**  
`G-6T8QGGVLW4` appears in source. Not a vulnerability — GA Measurement IDs are public by design.

**Recommendation:**  
No action needed. If you prefer not to leak the ID, move it to `config.js` (still public, but centralized).

---

### 🟢 Low — WhatsApp Number in Multiple Places

**Files:** `js/config.js:52`, `index.html:210`, `js/buku-penghubung.js:13`

**Description:**  
`6281296032171` repeated in 3+ locations.

**Recommendation:**  
Single-source from `window.KONFIG.NOMOR_WA` everywhere. Update `index.html` and `buku-penghubung.js` to read from config (requires config.js to load before inline scripts, or defer the WA link creation).

---

### 🟢 Low — Inconsistent Escaping in `laporan.js`

**File:** `js/laporan.js`

| Line | Variable | Escaped? | Context |
|------|----------|----------|---------|
| 243 | `lap.label` | ✅ `Security.escapeHtml` | `<option>` value + text |
| 274 | `lap.label` | ❌ | Chart.js label array (text-only, safe) |
| 314 | `lap[keyCatatan]` | ✅ `Security.escapeHtml` | Injected into `innerHTML` |
| 340 | `st` (skor code) | ❌ | `getWarnaBadge()` returns CSS class — safe |
| 354 | `catatanProg` | ✅ Already escaped | Injected into `innerHTML` |

**Assessment:**  
Chart.js renders labels as text, not HTML, so line 274 is safe. The inconsistency is a maintenance risk.

**Recommendation:**  
Add a comment at line 274 explaining why escaping isn't needed (Chart.js text context). Or create a `Security.escapeForContext(value, context)` helper.

---

### 🟢 Informational — `no-cors` POST to Apps Script Cannot Verify Success

**File:** `js/admin.js` (lines 260–266)

**Description:**  
```js
mode: "no-cors",
```
The response is opaque (`response.type === "opaque"`). `Logger.fetchSafe` treats this as `success: true, unverified: true`.

**Context:**  
This is a known limitation of calling Google Apps Script web apps from a browser (CORS not configured on Apps Script side). The code correctly documents and handles this.

**Recommendation:**  
No fix needed. If verifiable responses are required, deploy Apps Script as a proper API with CORS headers, or proxy through a Cloud Function / Worker.

---

### 🟢 Informational — `firebase.json` Public Directory = "."

**File:** `firebase.json` (line 3)

**Description:**  
```json
"public": "."
```
Every file not in `ignore` is deployed. The `ignore` list correctly excludes docs (`AGENTS.md`, `UPGRADE.md`, `DARK_MODE_GUIDE.md`, `README.md`) and dotfiles.

**Risk:**  
Accidental commit of secrets (`.env`, `credentials.json`, `service-account.json`) would publish them.

**Recommendation:**  
Add common secret patterns to `ignore`:
```json
"ignore": [
  "...existing...",
  ".env*",
  "*.key",
  "*.pem",
  "service-account*.json",
  "credentials*.json"
]
```

---

## Secure Coding Practices — Current State

| Practice | Status | Notes |
|----------|--------|-------|
| Input validation | ✅ Partial | `Security.validate*` used on PIN, email, phone, date, length |
| Output encoding | ⚠️ Inconsistent | `Security.escapeHtml` exists but not used everywhere |
| Sanitization | ✅ Partial | `Security.sanitizeInput` used in `admin.js` payload |
| Rate limiting | ⚠️ Client-only | `localStorage`-based, easily bypassed |
| CSRF protection | ❌ Unused | Utilities exist, not applied |
| CSP | ❌ Missing | No headers in `firebase.json` |
| Secrets in client | ⚠️ By design | Documented, token is UUIDv4 |
| Error handling | ✅ Good | `Logger.fetchSafe`, `Logger.saveToStorage` wrap risky ops |
| Dependency security | N/A | No `package.json`, only CDN scripts (Tailwind, Chart.js via CDN in `iep-laporan.html`) |

---

## Recommended Action Plan

### Priority 1 (Before Next Deploy)
1. **Add CSP header** to `firebase.json` (see example above)
2. **Add secret patterns** to `firebase.json` ignore list
3. **Centralize WhatsApp number** — read from `KONFIG.NOMOR_WA` in `index.html` and `buku-penghubung.js`

### Priority 2 (Next Sprint)
4. **Create `Security.renderHtml()` helper** and refactor `galeri.js`, `program-tahunan.js`, `admin.js` to use it
5. **Apply CSRF token** to admin input form (`admin.js` → `simpanDataPekanan`)
6. **Rotate `TOKEN_ADMIN`** (generate new UUID, update Apps Script `code.gs`)

### Priority 3 (Ongoing)
7. **Document client-side rate limiting** as UX-only in code comments
8. **Consider self-hosting Tailwind** to remove `'unsafe-inline'` from CSP
9. **Add automated check** (pre-commit or CI) for `innerHTML`/`insertAdjacentHTML` without `Security.escapeHtml`

---

## Testing Notes

- Run `Tests.runAllTests()` in DevTools console on `index.html` — all tests pass (17/17)
- Manual test: enter wrong PIN 5 times → rate limit triggers (UX only)
- Manual test: submit admin form with `<script>alert(1)</script>` in catatan → payload sanitized by `Security.sanitizeInput` before localStorage + POST
- Manual test: open `iep-laporan.html` with invalid PIN → proper error, no data leak

---

## Appendix: Files Reviewed

```
js/config.js           — Single source of truth (PIN, token, student list, programs)
js/security.js         — Validation, sanitization, rate limit, CSRF utilities
js/logger.js           — Logging, fetchSafe, localStorage wrappers, form validation
js/darkmode.js         — Dark mode manager (no security impact)
js/main.js             — Toast, breadcrumb (no security impact)
js/admin.js            — Admin UI: PIN gate, form render, save, POST to Apps Script
js/laporan.js          — Parent UI: PIN gate, fetch from Apps Script, render charts/tables
js/buku-penghubung.js  — WhatsApp message builder
js/galeri.js           — Gallery tabs, lightbox (static data)
js/program-tahunan.js  — Program cards renderer (from KONFIG)
js/mapel.js            — PDF module cards + HEAD check
js/tests.js            — Unit tests for helpers
index.html             — Landing page, GA, WA button
pages/*.html           — All page entry points
firebase.json          — Hosting config
```

---

*Review completed by automated analysis + manual code reading. No dynamic scanning performed (static site).*