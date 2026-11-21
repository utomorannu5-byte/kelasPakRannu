// js/program-tahunan.js
// Render 4 kartu program tahunan di pages/program-tahunan.html
// dari window.KONFIG.STRUKTUR_PROGRAM (sumber tunggal, sama dengan
// yang dipakai form input guru dan tampilan laporan orang tua).

// Palet warna per program (konsisten dengan warna garis di grafik IEP)
const WARNA_KARTU = {
  emerald: {
    border: "border-emerald-100",
    ikonBg: "bg-emerald-50",
    ikonText: "text-emerald-800",
    label: "text-emerald-600",
  },
  purple: {
    border: "border-purple-100",
    ikonBg: "bg-purple-50",
    ikonText: "text-purple-800",
    label: "text-purple-600",
  },
};

function renderProgramTahunan() {
  const wadah = document.getElementById("gridProgram");
  if (!wadah || !window.KONFIG) return;

  wadah.innerHTML = window.KONFIG.STRUKTUR_PROGRAM.map((prog) => {
    const w = WARNA_KARTU[prog.warna] || WARNA_KARTU.emerald;
    const nomor = prog.judul.split(".")[0];

    return `
      <div class="bg-white border ${w.border} rounded-3xl p-6 shadow-xl shadow-slate-900/5 flex flex-col justify-between hover:shadow-2xl transition-shadow duration-300">
        <div>
          <div class="w-14 h-14 ${w.ikonBg} ${w.ikonText} rounded-2xl flex items-center justify-center text-3xl mb-5 shadow-inner">${prog.icon}</div>
          <span class="text-xs font-extrabold uppercase ${w.label} tracking-wider">Program ${nomor}</span>
          <h3 class="text-xl font-bold text-slate-800 mt-1 mb-3">${prog.namaPendek}</h3>
          <p class="text-slate-500 text-sm leading-relaxed mb-4 font-medium">${prog.deskripsi}</p>
          <ul class="text-xs font-semibold text-slate-400 space-y-2 mb-6">
            ${prog.indikator.map((ind) => `<li class="flex items-center gap-2">🔹 ${ind}</li>`).join("")}
          </ul>
        </div>
        <div class="pt-4 border-t border-slate-200 text-xs font-bold text-teal-700">Target: ${prog.target}</div>
      </div>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", renderProgramTahunan);
