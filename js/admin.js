// js/admin.js
// Logika halaman Input Guru (admin-input.html).
// Membutuhkan js/config.js dimuat lebih dulu untuk window.KONFIG.

const KUNCI_LOCALSTORAGE = "databaseSiswaIEP_Mingguan";

// Data contoh minggu 1 & 2 khusus Fauzan, dipakai sekali sebagai seed awal
// localStorage jika belum pernah ada data tersimpan di perangkat guru.
const CONTOH_LAPORAN_FAUZAN = [
  {
    tanggal: "2026-08-01",
    label: "Minggu 1 (1 Agt 2026)",
    prog1: ["BFS", "TA", "TA"],
    catatanProg1: "Perlu bimbingan mengenal nominal uang.",
    prog2: ["BFS", "BV", "BFS"],
    catatanProg2: "Memberi pakan lele dengan bimbingan fisik.",
    prog3: ["BV", "BV", "BV"],
    catatanProg3: "Mulai rutin mencuci tangan.",
    prog4: ["BI", "BI", "TA"],
    catatanProg4: "Mengikuti instruksi visual saat halaqah.",
    catatan: "Pekan pertama awal penyesuaian program.",
  },
  {
    tanggal: "2026-08-08",
    label: "Minggu 2 (8 Agt 2026)",
    prog1: ["BFS", "BI", "TA"],
    catatanProg1: "Sudah mulai mengenali uang 2rb dan 20rb.",
    prog2: ["M", "BV", "BFS"],
    catatanProg2: "Sangat mandiri saat memberi pakan lele.",
    prog3: ["M", "BV", "M"],
    catatanProg3: "ADL meningkat drastis.",
    prog4: ["BV", "BI", "BV"],
    catatanProg4: "Tertib dan konsisten mengikuti gerakan wudhu.",
    catatan: "Kemampuan Ananda meningkat pesat di minggu kedua ini!",
  },
];

// Bangun skeleton database awal secara dinamis dari KONFIG.DAFTAR_SISWA,
// bukan menuliskan ulang daftar nama siswa secara manual.
function buatDataAwal() {
  const data = {};
  window.KONFIG.DAFTAR_SISWA.forEach((siswa) => {
    data[siswa.id] = {
      nama: "Ananda: " + siswa.nama,
      laporanMingguan: siswa.id === "fauzan" ? CONTOH_LAPORAN_FAUZAN : [],
    };
  });
  return data;
}

let db = Logger.readFromStorage(KUNCI_LOCALSTORAGE, "", null) || buatDataAwal();

// --- 🔒 SISTEM SESI AKSES GURU/ADMIN ---

function cekStatusLoginGuru() {
  const isLogin = sessionStorage.getItem("is_admin_logged_in");
  const modalPin = document.getElementById("modalPin");

  if (isLogin === "true") {
    if (modalPin) modalPin.classList.add("hidden");
    inisialisasiFormAdmin();
  } else {
    if (modalPin) modalPin.classList.remove("hidden");
  }
}

function verifikasiPin(e) {
  if (e) e.preventDefault();
  const inputPin = document.getElementById("inputPin");
  const pinValue = inputPin ? inputPin.value.trim() : "";

  // Check rate limit untuk prevent brute force
  const rateLimitCheck = Security.checkRateLimit("pin_attempts_guru", 5, 60000);
  if (!rateLimitCheck.allowed) {
    Logger.error(`Terlalu banyak percobaan PIN. Coba lagi dalam ${Math.ceil(rateLimitCheck.remainingTime / 1000)} detik`);
    return;
  }

  // Validasi PIN format
  const pinValidation = Security.validatePin(pinValue);
  if (!pinValidation.valid) {
    Logger.error(pinValidation.error);
    if (inputPin) inputPin.value = "";
    return;
  }

  // Validasi PIN value
  if (pinValue === window.KONFIG.PIN_GURU) {
    sessionStorage.setItem("is_admin_logged_in", "true");
    const modalPin = document.getElementById("modalPin");
    if (modalPin) modalPin.classList.add("hidden");

    Security.resetRateLimit("pin_attempts_guru");
    Logger.success("PIN benar, akses diberikan");
    inisialisasiFormAdmin();
  } else {
    Logger.warn("PIN salah, percobaan " + rateLimitCheck.attemptsUsed);
    if (inputPin) inputPin.value = "";
  }
}

function logoutGuru() {
  sessionStorage.removeItem("is_admin_logged_in");
  location.reload();
}

function inisialisasiFormAdmin() {
  const tglInput = document.getElementById("tglEvaluasi");
  if (tglInput && !tglInput.value) {
    tglInput.valueAsDate = new Date();
  }
  renderFormInput();
}

// --- 📱 RENDER FORMULIR INPUT (MOBILE FRIENDLY) ---

function renderFormInput() {
  const wadah = document.getElementById("wadahFormInput");
  if (!wadah) return;

  let htmlContent = "";

  window.KONFIG.STRUKTUR_PROGRAM.forEach((prog) => {
    htmlContent += `
      <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 shadow-sm">
        <h4 class="font-bold text-teal-800 text-sm flex items-center gap-2">
          ${prog.icon} ${prog.judul}
        </h4>
        <div class="space-y-2.5">
    `;

    prog.indikator.forEach((ind, idx) => {
      htmlContent += `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-200/60 shadow-2xs">
          <span class="text-xs font-bold text-slate-700 leading-snug">${idx + 1}. ${ind}</span>

          <!-- Select Option Lebar Penuh di Layar HP agar Mudah Ditekan Jempol -->
          <select id="${prog.id}_${idx}" class="w-full sm:w-auto p-2.5 sm:p-2 rounded-xl sm:rounded-lg border border-teal-200 text-xs font-bold text-teal-800 bg-teal-50/50 outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer transition-all">
            <option value="TA">TA (0 - Tahap Awal)</option>
            <option value="BFP">BFP (1 - Bimb. Fisik Penuh)</option>
            <option value="BFS">BFS (2 - Bimb. Fisik Sebagian)</option>
            <option value="BI">BI (3 - Bimb. Isyarat/Visual)</option>
            <option value="BV">BV (4 - Bimb. Verbal)</option>
            <option value="M">M (5 - Mandiri)</option>
          </select>
        </div>
      `;
    });

    htmlContent += `
        </div>
        <div class="pt-1">
          <label for="catatan_${prog.id}" class="block text-[11px] font-bold text-slate-500 mb-1">Catatan Pekanan ${prog.judul}:</label>
          <input type="text" id="catatan_${prog.id}" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 bg-white transition-all" placeholder="Tuliskan catatan khusus minggu ini...">
        </div>
      </div>
    `;
  });

  wadah.innerHTML = htmlContent;
}

// --- 💾 SIMPAN DATA ---

async function simpanDataPekanan(e) {
  e.preventDefault();

  const btnSubmit = document.getElementById("btnSubmit");
  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerText = "⏳ Menyimpan Data...";
  }

  try {
    // 1. Validasi input
    const selectSiswa = document.getElementById("pilihSiswaAdmin");
    const tglInput = document.getElementById("tglEvaluasi");
    const labelInput = document.getElementById("labelMinggu");
    const catatanAdminInput = document.getElementById("catatanAdmin");

    const kunci = selectSiswa ? selectSiswa.value : window.KONFIG.DAFTAR_SISWA[0].id;
    const tgl = tglInput?.value || "";
    const lbl = labelInput?.value || "";
    const catatanAdmin = catatanAdminInput?.value || "";

    // Validasi form fields
    const validationErrors = Logger.validateForm(document.querySelector("form"));
    if (validationErrors.length > 0) {
      Logger.error("Form validation gagal: " + validationErrors.join(", "));
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerText = "➕ Tambahkan Laporan Minggu Ini Ke Database";
      }
      return;
    }

    // Validasi tanggal
    const dateValidation = Security.validateDate(tgl);
    if (!dateValidation.valid) {
      Logger.error(dateValidation.error);
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerText = "➕ Tambahkan Laporan Minggu Ini Ke Database";
      }
      return;
    }

    // Validasi label minggu (minimal 3 karakter)
    const labelValidation = Security.validateTextLength(lbl, 3, 100);
    if (!labelValidation.valid) {
      Logger.error(labelValidation.error);
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerText = "➕ Tambahkan Laporan Minggu Ini Ke Database";
      }
      return;
    }

    // 2. Buat payload dengan sanitasi
    const payload = {
      siswaId: kunci,
      tanggal: tgl,
      label: Security.sanitizeInput(lbl),
      catatan: Security.sanitizeInput(catatanAdmin),
      token: window.KONFIG.TOKEN_ADMIN,
    };

    window.KONFIG.STRUKTUR_PROGRAM.forEach((prog) => {
      const arr = [];
      prog.indikator.forEach((_, idx) => {
        const elSelect = document.getElementById(`${prog.id}_${idx}`);
        arr.push(elSelect ? elSelect.value : "TA");
      });
      payload[prog.id] = arr;

      const keyCatatan = "catatan" + prog.id.charAt(0).toUpperCase() + prog.id.slice(1);
      const elCatatan = document.getElementById(`catatan_${prog.id}`);
      payload[keyCatatan] = Security.sanitizeInput(elCatatan ? elCatatan.value : "");
    });

    // 3. Simpan ke localStorage
    if (!db[kunci]) {
      const namaOpt = selectSiswa ? selectSiswa.selectedOptions[0].text.replace(/^\d+\.\s*/, "") : kunci;
      db[kunci] = { nama: "Ananda: " + namaOpt, laporanMingguan: [] };
    }

    const { token, ...payloadLokal } = payload;
    db[kunci].laporanMingguan.push(payloadLokal);

    // Key simpan HARUS sama dengan key baca di baris `let db = ...` di atas.
    // (Dulu dipanggil sebagai Logger.Logger.saveToStorage -> TypeError, sehingga
    //  data tidak pernah tersimpan dan POST ke Apps Script ikut tidak jalan.)
    if (!Logger.saveToStorage(KUNCI_LOCALSTORAGE, db, "")) {
      throw new Error("Gagal menyimpan ke localStorage");
    }

    Logger.info("Data simpan lokal berhasil", { siswaId: kunci, tanggal: tgl });

    // 4. Kirim ke Google Apps Script (backend)
    if (window.KONFIG.URL_SCRIPT && window.KONFIG.URL_SCRIPT.trim() !== "") {
      const sendResult = await Logger.fetchSafe(window.KONFIG.URL_SCRIPT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (sendResult.success) {
        // no-cors: tidak bisa membaca status asli, hanya memastikan request terkirim
        Logger.success(sendResult.unverified ? `Laporan ${lbl} terkirim ke server (mode no-cors).` : `Laporan ${lbl} berhasil disimpan ke server!`);
      } else {
        Logger.warn(`Laporan ${lbl} disimpan lokal saja. Server error: ${sendResult.error}`);
      }
    } else {
      Logger.warn("URL backend tidak dikonfigurasi, data hanya tersimpan lokal");
    }

    setTimeout(() => {
      location.reload();
    }, 1500);
  } catch (err) {
    Logger.error("Error saat simpan: " + err.message);
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.innerText = "➕ Tambahkan Laporan Minggu Ini Ke Database";
    }
  }
}

// --- 🧑‍🎓 ISI OPSI DROPDOWN SISWA DARI KONFIG (bukan hardcode di HTML) ---

function isiOpsiSiswa() {
  const select = document.getElementById("pilihSiswaAdmin");
  if (!select) return;
  select.innerHTML = window.KONFIG.DAFTAR_SISWA.map((s, idx) => `<option value="${s.id}">${idx + 1}. ${s.nama}</option>`).join("");
}

// Event Listener Inisialisasi
window.addEventListener("DOMContentLoaded", () => {
  isiOpsiSiswa();
  cekStatusLoginGuru();

  const formPin = document.getElementById("formPinModal");
  if (formPin) {
    formPin.addEventListener("submit", verifikasiPin);
  }

  const formAdmin = document.getElementById("formAdminInput");
  if (formAdmin) {
    formAdmin.addEventListener("submit", simpanDataPekanan);
  }
});
