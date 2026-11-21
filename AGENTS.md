# AGENTS.md

## Project

Static class website: vanilla HTML/CSS/JS with Tailwind loaded from CDN. No `package.json`, build step, bundler, lint, or test runner. UI copy is Indonesian.

## Commands

- Serve locally (needed for `fetch`/`HEAD` behavior): `python3 -m http.server 8000`, then open `http://localhost:8000`.
- Tests: load `index.html`, open DevTools console, run `Tests.runAllTests()`; export with `Tests.exportResults()`. `js/tests.js` is only included on `index.html`, so tests cannot run from `pages/*.html`.
- Debug logs: `localStorage.DEBUG_MODE = "true"; location.reload()`, then inspect `Logger.history`.
- Deploy hosting: `firebase deploy --only hosting`.
- Deploy rules: `firebase deploy --only firestore:rules` (current pages do not use Firestore).

## Hosting and secrets

- `firebase.json` uses `"public": "."`: everything is published unless listed in `ignore`. Add any new doc/tooling file to `ignore` before deploying. Only the readme, `AGENTS.md`, `UPGRADE.md`, and `DARK_MODE_GUIDE.md` are excluded.
- `js/config.js` is public by design: `PIN_GURU` and `TOKEN_ADMIN` are readable via View Source and are not real security. Never add secrets or student PII to any deployable file.

## Script load order (breaks silently)

Required order: `config.js` → `darkmode.js` → `logger.js` → `security.js` → `main.js` → page script.

- `darkmode.js` reads `window.KONFIG.DARK_MODE`.
- `security.js` calls `Logger`.
- `admin.js` / `laporan.js` need `KONFIG`, `Logger`, and `Security` already loaded.
- `main.js` defines `showToast`; `Logger` guards for it, but toasts silently do nothing without it.

`index.html` uses root-relative paths (`js/...`); files in `pages/` use `../js/...`.

## Single source of truth

`js/config.js` exposes `window.KONFIG`: student list, 4 programs and indicators, score map, PIN/token, Apps Script URL, WhatsApp number, dark-mode config. Edit it there, not in HTML or page scripts. Shared helpers: `hitungRataRata`, `adaDataProgram`, `getWarnaBadge`.

## Data flow

- Backend is a Google Apps Script at `KONFIG.URL_SCRIPT`; its source is not in this repo. `firestore.rules` exists but is unused by these pages.
- Teacher page: PIN gate stores `sessionStorage.is_admin_logged_in`; data is saved to `localStorage.databaseSiswaIEP_Mingguan` and POSTed with `token` using `mode: "no-cors"`. The opaque response is treated as success (`unverified`) because status cannot be read — do not "fix" this.
- Parent page: one PIN per student, cached in `sessionStorage.pin_akses_siswa`; GET `URL_SCRIPT?pin=...` and expect `{ nama, laporanMingguan: [...] }`.
- `TOKEN_ADMIN` must match the external Apps Script `code.gs`.
- `Logger.saveToStorage(key, value, "")` — pass `""` to keep the raw key; the default `"APP"` namespace prefixes it and breaks the matching read.

## Conventions

- Escape backend/user data with `Security.escapeHtml` before `innerHTML`; sanitize form input with `Security.sanitizeInput`.
- Dark mode uses Tailwind `darkMode: "class"` plus `dark:` variants; every page sets this in its inline `tailwind.config`.
- Page logic lives in `js/<page>.js` and is loaded at the bottom of the matching HTML.
- `pages/galeri.html` is the exception: it loads only `css/galeri.css` and `js/galeri.js` (no `style.css` or `main.js`).
- `js/mapel.js` HEAD-checks `assets/modul-*.pdf`; those PDFs are currently missing, so module buttons stay disabled until files are added.
- `.firebaserc`: the `default` alias is `kelas-pakrannu`, while `pakrannu` is `kelas-pak-rannu-d6e2c`. `firebase deploy` uses `default` — confirm the intended project.
- Commit messages follow the existing `fix(fase N): ...` / `chore(fase N): ...` style.
