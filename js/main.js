// js/main.js
// Utilitas UI yang dipakai bersama di semua halaman (toast & breadcrumb).
// Konstanta data (STRUKTUR_PROGRAM, SKOR_MAP, dst) sekarang ada di js/config.js

// ===== TOAST SYSTEM =====
const toastContainer = document.createElement("div");
toastContainer.id = "toastContainer";
document.body.appendChild(toastContainer);

window.showToast = function (message, type = "info", duration = 4000) {
  const icons = { success: "✅", error: "❌", warning: "⚠️", info: "ℹ️" };
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || "ℹ️"}</span>
    <span>${message}</span>
    <button class="toast-close" aria-label="Tutup notifikasi">✕</button>
  `;
  toastContainer.appendChild(toast);

  const closeBtn = toast.querySelector(".toast-close");
  closeBtn.addEventListener("click", () => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 300);
  });

  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add("hide");
      setTimeout(() => toast.remove(), 300);
    }
  }, duration);
};

// ===== BREADCRUMB OTOMATIS =====
document.addEventListener("DOMContentLoaded", () => {
  const breadcrumb = document.querySelector(".breadcrumb");
  if (!breadcrumb) return;

  const path = window.location.pathname;
  const page = path.split("/").pop().replace(".html", "");
  const labelMap = {
    "iep-laporan": "Laporan IEP",
    "admin-input": "Input IEP",
    "buku-penghubung": "Buku Penghubung",
    "program-tahunan": "Program Tahunan",
    galeri: "Galeri Kegiatan",
    mapel: "Modul Mapel",
    index: "Beranda",
  };

  const current = labelMap[page] || page;
  const basePath = path.includes("/pages/") ? "../" : "";
  breadcrumb.innerHTML = `
    <a href="${basePath}index.html" class="text-teal-600 hover:underline">Beranda</a>
    <span class="text-slate-400">/</span>
    <span class="font-bold text-slate-700">${current}</span>
  `;
});
