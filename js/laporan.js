// js/laporan.js
// Logika halaman Laporan IEP untuk orang tua (iep-laporan.html).
// Membutuhkan js/config.js dimuat lebih dulu untuk window.KONFIG,
// window.hitungRataRata, dan window.getWarnaBadge.
// Akses per-siswa: satu PIN rahasia = satu siswa (bukan dropdown pilih siswa),
// data diambil langsung dari Google Apps Script via muatDataSiswaOnline().

let dataSiswaAktif = null;
let indexTanggalAktif = 0;
let chartIEP = null;

// --- 🔒 SISTEM VERIFIKASI PIN ---

function verifikasiAksesSiswa() {
  const pinTersimpan = sessionStorage.getItem("pin_akses_siswa");
  if (pinTersimpan) {
    Logger.info("PIN tersimpan ditemukan, memuat data...");
    muatDataSiswaOnline(pinTersimpan);
    return true;
  }
  tampilkanModalPin();
  return false;
}

function tampilkanModalPin() {
  const modalExisting = document.getElementById("modalPinSiswa");
  if (modalExisting) modalExisting.remove();

  const modalHtml = `
    <div id="modalPinSiswa" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
      <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center">
        <div class="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-xl">
          🔐
        </div>
        <h3 class="text-lg font-bold text-slate-800">Akses Laporan Siswa</h3>
        <p class="text-xs text-slate-500 mt-1 mb-4">Masukkan PIN Rahasia Ananda yang telah diberikan oleh Pak Rannu.</p>

        <form id="formPinAkses" class="space-y-3">
          <input
            type="password"
            id="inputPinSiswa"
            maxlength="6"
            placeholder="Masukkan Kode PIN..."
            class="w-full px-4 py-3 border border-slate-300 rounded-xl text-center text-lg font-bold tracking-widest text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            required
            autofocus
            autocomplete="one-time-code"
            inputmode="numeric"
            pattern="[0-9]*"
            aria-describedby="pinHelpSiswa"
          />
          <span id="pinHelpSiswa" class="sr-only">Masukkan 4-6 digit PIN numerik</span>
          <p id="pesanErrorPin" class="text-xs text-red-500 font-medium hidden">PIN Salah atau Data Tidak Ditemukan!</p>
          <button
            type="submit"
            id="btnBukaLaporan"
            class="w-full bg-teal-600 hover:bg-teal-700 active:scale-95 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-teal-600/20"
          >
            Buka Laporan
          </button>
        </form>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHtml);

  document.getElementById("formPinAkses").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pin = document.getElementById("inputPinSiswa").value.trim();
    const btn = document.getElementById("btnBukaLaporan");
    const errorMsg = document.getElementById("pesanErrorPin");

    // Validasi PIN format
    const pinValidation = Security.validatePin(pin);
    if (!pinValidation.valid) {
      Logger.error(pinValidation.error);
      errorMsg.textContent = pinValidation.error;
      errorMsg.classList.remove("hidden");
      return;
    }

    // Check rate limit
    const rateLimitCheck = Security.checkRateLimit("pin_attempts_siswa", 5, 60000);
    if (!rateLimitCheck.allowed) {
      Logger.error(`Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(rateLimitCheck.remainingTime / 1000)} detik`);
      errorMsg.textContent = "Terlalu banyak percobaan. Coba lagi nanti.";
      errorMsg.classList.remove("hidden");
      return;
    }

    btn.innerText = "⏳ Memeriksa PIN...";
    btn.disabled = true;

    const sukses = await muatDataSiswaOnline(pin);
    if (sukses) {
      sessionStorage.setItem("pin_akses_siswa", pin);
      Security.resetRateLimit("pin_attempts_siswa");
      Logger.success("PIN benar, laporan dimuat");
      document.getElementById("modalPinSiswa").remove();
    } else {
      Logger.warn("PIN salah atau data tidak ditemukan");
      errorMsg.textContent = "PIN Salah atau Data Tidak Ditemukan! (Percobaan " + rateLimitCheck.attemptsUsed + "/" + 5 + ")";
      errorMsg.classList.remove("hidden");
      btn.innerText = "Buka Laporan";
      btn.disabled = false;
    }
  });
}

function keluarAksesSiswa() {
  sessionStorage.removeItem("pin_akses_siswa");
  location.reload();
}

// --- 📊 FETCH DATA SECARA AMAN DARI BACKEND ---

async function muatDataSiswaOnline(pin) {
  const urlScript = window.KONFIG.URL_SCRIPT;
  if (!urlScript || urlScript.trim() === "") {
    Logger.error("URL Script backend tidak dikonfigurasi");
    return false;
  }

  try {
    // PIN sudah divalidasi format (4-6 digit), gunakan langsung tanpa sanitasi
    // Sanitasi tidak perlu untuk PIN numerik saja
    const url = `${urlScript}?pin=${encodeURIComponent(pin)}`;

    // Gunakan Logger.fetchSafe untuk error handling otomatis
    const result = await Logger.fetchSafe(url);

    if (!result.success) {
      Logger.error("Gagal mengambil data dari server: " + result.error);
      return false;
    }

    const data = result.data;

    // Debug: log response dari backend
    Logger.info("Backend response structure", {
      status: data?.status,
      hasLaporanMingguan: !!data?.laporanMingguan,
      laporanLength: data?.laporanMingguan?.length || 0,
      keys: data ? Object.keys(data) : [],
    });

    // Validasi struktur data: { nama, laporanMingguan, ... }
    const isValid = data && data.nama && Array.isArray(data.laporanMingguan) && data.laporanMingguan.length > 0;

    if (isValid) {
      dataSiswaAktif = data;
      Logger.success("Data siswa berhasil dimuat dari backend");
      tampilkanDataSiswa();
      return true;
    } else {
      const reason = !data
        ? "Response kosong"
        : !data.nama
          ? "Tidak ada field nama"
          : !Array.isArray(data.laporanMingguan)
            ? "laporanMingguan bukan array"
            : data.laporanMingguan.length === 0
              ? "Belum ada laporan mingguan"
              : "Struktur data tidak sesuai";

      Logger.warn("Response tidak valid: " + reason, { receivedData: data });
      return false;
    }
  } catch (err) {
    Logger.error(`Exception saat memuat data: ${err.message}`);
    return false;
  }
}

function inisialisasiChart() {
  const el = document.getElementById("chartIEP");
  if (!el) return;

  const warna = window.KONFIG.WARNA_PROGRAM;
  const labelSkor = window.KONFIG.SKOR_LABEL;

  const ctx = el.getContext("2d");
  chartIEP = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        { label: "Literasi Keuangan", data: [], borderColor: warna.prog1, backgroundColor: warna.prog1, tension: 0.3, spanGaps: false },
        { label: "Budidaya Kangkung & Lele", data: [], borderColor: warna.prog2, backgroundColor: warna.prog2, tension: 0.3, spanGaps: false },
        { label: "Tata Boga", data: [], borderColor: warna.prog3, backgroundColor: warna.prog3, tension: 0.3, spanGaps: false },
        { label: "Halaqah Jumat", data: [], borderColor: warna.prog4, backgroundColor: warna.prog4, tension: 0.3, spanGaps: false },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: 0,
          max: 5,
          ticks: {
            stepSize: 1,
            // Tampilkan kode evaluasi (TA, BFP, dst) di sumbu Y, bukan angka polos,
            // supaya sama persis maknanya dengan legenda di atas grafik.
            callback: (value) => (labelSkor[value] !== undefined ? labelSkor[value] : value),
          },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (context) => {
              const nilai = context.parsed.y;
              if (nilai === null || nilai === undefined) return `${context.dataset.label}: belum ada data`;
              const kodeTerdekat = labelSkor[Math.round(nilai)] || "-";
              return `${context.dataset.label}: ${kodeTerdekat} (rata-rata ${nilai.toFixed(1)})`;
            },
          },
        },
      },
    },
  });
}

function tampilkanDataSiswa() {
  if (!dataSiswaAktif) return;

  const namaEl = document.getElementById("namaSiswaTeks");
  const wadahEl = document.getElementById("wadahProgram");
  const catatanEl = document.getElementById("catatanTeks");
  const selectTgl = document.getElementById("pilihTanggal");
  const pesanChartKosong = document.getElementById("pesanChartKosong");
  const canvasChart = document.getElementById("chartIEP");

  // nama ditulis lewat innerText (aman dari HTML), tidak perlu escape.
  if (namaEl) namaEl.innerText = dataSiswaAktif.nama;

  if (selectTgl) selectTgl.innerHTML = "";

  if (dataSiswaAktif.laporanMingguan && dataSiswaAktif.laporanMingguan.length > 0) {
    if (pesanChartKosong) pesanChartKosong.classList.add("hidden");
    if (canvasChart) canvasChart.classList.remove("invisible");

    if (selectTgl) {
      dataSiswaAktif.laporanMingguan.forEach((lap, idx) => {
        // label/tanggal juga datang dari backend -> escape sebelum jadi HTML
        const labelOpsi = Security.escapeHtml(lap.label || lap.tanggal || "");
        selectTgl.innerHTML += `<option value="${idx}">${labelOpsi}</option>`;
      });
      indexTanggalAktif = dataSiswaAktif.laporanMingguan.length - 1;
      selectTgl.value = indexTanggalAktif;
    }

    updateGrafikTren();
    tampilkanLaporanDetail();
  } else {
    if (wadahEl) wadahEl.innerHTML = '<p class="text-center text-slate-400 py-6">Belum ada laporan mingguan untuk siswa ini.</p>';
    if (catatanEl) catatanEl.innerText = "-";
    if (pesanChartKosong) pesanChartKosong.classList.remove("hidden");
    if (canvasChart) canvasChart.classList.add("invisible");
  }
}

function gantiTanggal(index) {
  indexTanggalAktif = parseInt(index);
  tampilkanLaporanDetail();
}

function updateGrafikTren() {
  if (!chartIEP || !dataSiswaAktif || !dataSiswaAktif.laporanMingguan) return;
  const labels = [];
  const d1 = [],
    d2 = [],
    d3 = [],
    d4 = [];

  dataSiswaAktif.laporanMingguan.forEach((lap) => {
    labels.push(lap.label || lap.tanggal);
    // hitungRataRata mengembalikan null kalau minggu itu belum ada data valid
    // sama sekali -- Chart.js akan menampilkan celah/putus di garis, BUKAN
    // seolah-olah skornya turun ke 0.
    d1.push(window.hitungRataRata(lap.prog1));
    d2.push(window.hitungRataRata(lap.prog2));
    d3.push(window.hitungRataRata(lap.prog3));
    d4.push(window.hitungRataRata(lap.prog4));
  });

  chartIEP.data.labels = labels;
  chartIEP.data.datasets[0].data = d1;
  chartIEP.data.datasets[1].data = d2;
  chartIEP.data.datasets[2].data = d3;
  chartIEP.data.datasets[3].data = d4;
  chartIEP.update();
}

function tampilkanLaporanDetail() {
  if (!dataSiswaAktif || !dataSiswaAktif.laporanMingguan) return;

  const lap = dataSiswaAktif.laporanMingguan[indexTanggalAktif];
  if (!lap) return;

  const labelTgl = document.getElementById("labelTglAktif");
  const catatanTeks = document.getElementById("catatanTeks");

  if (labelTgl) labelTgl.innerText = "Periode: " + (lap.label || lap.tanggal);
  if (catatanTeks) catatanTeks.innerText = lap.catatan || "-";

  const wadah = document.getElementById("wadahProgram");
  if (!wadah) return;
  wadah.innerHTML = "";

  const skorMap = window.KONFIG.SKOR_MAP;

  window.KONFIG.STRUKTUR_PROGRAM.forEach((prog) => {
    const skorList = lap[prog.id] || ["TA", "TA", "TA"];
    const keyCatatan = "catatan" + prog.id.charAt(0).toUpperCase() + prog.id.slice(1);
    // Escape dulu: catatan berasal dari backend dan bisa berisi karakter HTML.
    const catatanProg = Security.escapeHtml(lap[keyCatatan] || "-");

    let html = `
    <div class="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 md:p-5 space-y-3">
      <h3 class="text-base font-bold text-teal-800 flex items-center gap-2">
        <span>${prog.icon}</span> ${prog.judul}
      </h3>
      <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table class="w-full text-left text-xs md:text-sm min-w-[340px]">
          <thead>
            <tr class="bg-slate-100/70 text-slate-600 font-bold border-b border-slate-200">
              <th class="p-2.5 text-center w-10">No</th>
              <th class="p-2.5">Indikator Keterampilan</th>
              <th class="p-2.5 text-center w-36">Status Bimbingan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 font-medium text-slate-700">
  `;

    prog.indikator.forEach((ind, idx) => {
      const st = skorList[idx] || "TA";
      html += `
      <tr>
        <td class="p-2.5 text-slate-400 font-bold text-center">${idx + 1}</td>
        <td class="p-2.5 leading-snug">${ind}</td>
        <td class="p-2.5 text-center font-bold">
          <span class="px-2.5 py-1 rounded-lg text-[11px] inline-block w-full ${window.getWarnaBadge(st)}">
            ${st} (${skorMap[st] !== undefined ? skorMap[st] : 0})
          </span>
        </td>
      </tr>
    `;
    });

    html += `
          </tbody>
        </table>
      </div>
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 font-medium flex flex-col gap-1 w-full">
        <span class="font-bold text-teal-700 flex items-center gap-1">📌 Catatan Pekanan:</span>
        <p class="leading-relaxed break-words w-full text-slate-700">${catatanProg}</p>
      </div>
    </div>
  `;
    wadah.innerHTML += html;
  });
}

window.addEventListener("DOMContentLoaded", () => {
  inisialisasiChart();
  verifikasiAksesSiswa();
});
