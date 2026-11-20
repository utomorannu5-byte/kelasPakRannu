// js/mapel.html -> js/mapel.js
// Daftar modul mata pelajaran + logika modal unduh untuk halaman pages/mapel.html.
// Daftar ini terpisah dari KONFIG.STRUKTUR_PROGRAM (program tahunan IEP) karena
// memang beda domain: mapel = modul PDF, program = indikator evaluasi.

const DAFTAR_MODUL = [
  {
    judul: "Matematika",
    desc: "Latihan mengenal angka visual, mengenal nilai uang, mengenal jam, penjumlahan dasar.",
    warna: { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-100", hover: "hover:bg-amber-100" },
    file: "../assets/modul-matematika.pdf",
  },
  {
    judul: "Bahasa",
    desc: "Pengenalan huruf, kosa kata harian bergambar, serta latihan menebalkan huruf.",
    warna: { bg: "bg-sky-50", text: "text-sky-800", border: "border-sky-100", hover: "hover:bg-sky-100" },
    file: "../assets/modul-bahasa.pdf",
  },
  {
    judul: "IPA",
    desc: "Mengenal tumbuhan sekitar, dan lingkungan hidup secara langsung.",
    warna: { bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-100", hover: "hover:bg-emerald-100" },
    file: "../assets/modul-ipa.pdf",
  },
  {
    judul: "Pengetahuan Umum (PU)",
    desc: "Mempelajari kemandirian harian dan interaksi sosial bermasyarakat dan bernegara.",
    warna: { bg: "bg-purple-50", text: "text-purple-800", border: "border-purple-100", hover: "hover:bg-purple-100" },
    file: "../assets/modul-pu.pdf",
  },
  {
    judul: "SBK",
    desc: "Seni budaya & keterampilan: mewarnai pola tebal, kerajinan tangan, menggunting dan melipat.",
    warna: { bg: "bg-rose-50", text: "text-rose-800", border: "border-rose-100", hover: "hover:bg-rose-100" },
    file: "../assets/modul-sbk.pdf",
  },
  {
    judul: "Tata Boga",
    desc: "Mengenal bahan & alat dapur, kebersihan diri saat memasak, serta praktik mengolah bahan sederhana.",
    warna: { bg: "bg-orange-50", text: "text-orange-800", border: "border-orange-100", hover: "hover:bg-orange-100" },
    file: "../assets/modul-tataboga.pdf",
  },
];

// Cek ketersediaan file PDF lewat HEAD request. File yang belum ada akan
// menonaktifkan tombolnya, supaya user tidak klik link yang 404.
async function cekKetersediaanFile(url) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

function renderModul() {
  const wadah = document.getElementById("gridModul");
  if (!wadah) return;

  wadah.innerHTML = DAFTAR_MODUL.map(
    (m, idx) => `
      <div class="card">
        <p class="card-title">${m.judul}</p>
        <p class="small-desc">${m.desc}</p>
        <button
          type="button"
          id="btnModul_${idx}"
          disabled
          class="w-full ${m.warna.bg} ${m.warna.text} font-bold text-sm py-3 rounded-2xl border ${m.warna.border} shadow-sm ${m.warna.hover} transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Memeriksa...
        </button>
      </div>
    `,
  );

  DAFTAR_MODUL.forEach((m, idx) => {
    const btn = document.getElementById(`btnModul_${idx}`);
    if (!btn) return;

    cekKetersediaanFile(m.file).then((ada) => {
      if (ada) {
        btn.disabled = false;
        btn.innerText = "Buka Modul PDF →";
        btn.addEventListener("click", () => bukaModal(m.judul, `Silahkan unduh modul ${m.judul} dalam bentuk PDF.`, m.file));
      } else {
        btn.innerText = "Modul belum tersedia";
        btn.title = `File ${m.file} belum diunggah`;
      }
    });
  });
}

function bukaModal(judul, isi, namaFilePdf) {
  document.getElementById("modalJudul").innerText = judul;
  document.getElementById("modalIsi").innerText = isi;
  document.getElementById("btnDownload").href = namaFilePdf;
  const modal = document.getElementById("modalMateri");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function tutupModal() {
  const modal = document.getElementById("modalMateri");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

window.bukaModal = bukaModal;
window.tutupModal = tutupModal;

document.addEventListener("DOMContentLoaded", renderModul);
