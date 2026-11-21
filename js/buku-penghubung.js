// js/buku-penghubung.js
// Form "Buku Penghubung" -> membangun pesan WhatsApp untuk guru/orang tua.
// Dulu logika ini inline di pages/buku-penghubung.html.

function isiTanggalDefault() {
  const el = document.getElementById("tanggal");
  if (el && !el.value) el.valueAsDate = new Date();
}

window.kirimBukuPenghubung = function (e) {
  e.preventDefault();

  const nomorWA = window.KONFIG.NOMOR_WA; // satu sumber, jangan hardcode di sini
  const nama = document.getElementById("namaSiswa").value;
  const tgl = document.getElementById("tanggal").value;
  const mood = document.getElementById("moodAnak").value;
  const catatan = document.getElementById("catatanHarian").value;

  // encodeURIComponent untuk SEMUA isi pesan, supaya karakter &, #, ?, atau
  // baris baru dari textarea tidak merusak URL wa.me.
  const pesan =
    `*📖 BUKU PENGHUBUNG HARIAN*\n\n` +
    `*Nama Siswa:* ${nama}\n` +
    `*Tanggal:* ${tgl}\n` +
    `*Mood Anak:* ${mood}\n\n` +
    `*Catatan Perkembangan:*\n${catatan}`;

  window.open(`https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`, "_blank");

  if (window.showToast) {
    window.showToast("✅ Pesan siap dikirim via WhatsApp!", "success");
  }
};

document.addEventListener("DOMContentLoaded", isiTanggalDefault);
