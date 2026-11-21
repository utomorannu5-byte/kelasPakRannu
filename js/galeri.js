// js/galeri.js
// Data & render galeri untuk pages/galeri.html (dulu inline di dalam <script>).
// Struktur data: { id, label, items[] } -> item bertipe "image" | "video".

const galeriData = [
  {
    id: "keuangan",
    label: "🪙 Literasi Keuangan",
    items: [
      {
        type: "video",
        title: "Rama",
        badge: "Literasi Keuangan",
        description: "Mengenal mata uang rupiah dengan identifikasi nominal dan warna uang.",
        src: "https://www.youtube.com/embed/6Y2rXju6EBg",
      },
      {
        type: "video",
        title: "Fauzan",
        badge: "Literasi Keuangan",
        description: "Mengenal mata uang rupiah dengan identifikasi nominal dan warna uang.",
        src: "https://www.youtube.com/embed/wcCINpi0iTw",
      },
      {
        type: "video",
        title: "Ibad",
        badge: "Literasi Keuangan",
        description: "Mengenal mata uang rupiah dengan identifikasi nominal dan warna uang.",
        src: "https://www.youtube.com/embed/Y2Yg2g6XPSM",
      },
      {
        type: "video",
        title: "Syahna",
        badge: "Literasi Keuangan",
        description: "Mengenal mata uang rupiah dengan identifikasi nominal dan warna uang.",
        src: "https://www.youtube.com/embed/DFhZVjJ5sY8",
      },
      {
        type: "video",
        title: "Syafiq",
        badge: "Literasi Keuangan",
        description: "Mengenal mata uang rupiah dengan identifikasi nominal dan warna uang.",
        src: "https://www.youtube.com/embed/8-Ma6UgeE2U",
      },
      {
        type: "video",
        title: "Gibran",
        badge: "Literasi Keuangan",
        description: "Mengenal mata uang rupiah dengan identifikasi nominal dan warna uang.",
        src: "https://www.youtube.com/embed/cpFrfA0AfF8",
      },
      {
        type: "image",
        title: "Mengenal Pecahan Uang",
        badge: "📸 Foto Kegiatan",
        description: "Siswa belajar membedakan nominal uang kertas pecahan kecil.",
        src: "../assets/galeri/lk001.webp",
        alt: "Mengenal pecahan uang",
      },
      {
        type: "image",
        title: "Mengenal Pecahan Uang",
        badge: "📸 Foto Kegiatan",
        description: "Siswa belajar membedakan nominal uang kertas pecahan kecil.",
        src: "../assets/galeri/lk002.webp",
        alt: "Mengenal pecahan uang",
      },
    ],
  },
  {
    id: "budidaya",
    label: "🐟 Budidaya & Tani",
    items: [
      {
        type: "video",
        title: "Memberi Pakan Lele",
        badge: "🎥 Video Pendek",
        description: "Latihan fokus dan keteraturan jadwal memberi pakan.",
        src: "https://www.youtube.com/embed/aPBSmZ4Dc4U",
      },
    ],
  },
  {
    id: "tataboga",
    label: "🍳 Tata Boga",
    items: [
      {
        type: "image",
        title: "Petualangan Sensorik",
        badge: "Membuat Cilok",
        description: "Suasana kelas riuh saat siswa menyentuh tepung tapioka dan mulai membentuk adonan.",
        src: "../assets/galeri/gibran-cc001.jpeg",
        alt: "Membuat cilok",
      },
      {
        type: "image",
        title: "Motorik Halus",
        badge: "Membuat Cilok",
        description: "Jari-jari mulai menguleni adonan dengan fokus, koordinasi, dan rasa ingin tahu.",
        src: "../assets/galeri/fauzan-cc001.jpeg",
        alt: "Motorik halus saat menguleni adonan",
      },
      {
        type: "image",
        title: "Stimulasi Peraba",
        badge: "Membuat Cilok",
        description: "Perubahan tekstur adonan menjadi kalis memberikan stimulasi taktil yang menyenangkan.",
        src: "../assets/galeri/ibad-cc001.jpeg",
        alt: "Stimulasi peraba saat membuat cilok",
      },
      {
        type: "image",
        title: "Fokus dan Cermat",
        badge: "Membuat Cilok",
        description: "Siswa membentuk adonan menjadi bulatan kecil sambil melatih konsentrasi.",
        src: "../assets/galeri/syafiq-cc001.jpeg",
        alt: "Siswa fokus membuat cilok",
      },
      {
        type: "image",
        title: "Multisensori",
        badge: "Membuat Cilok",
        description: "Proses belajar yang melibatkan visual, auditori, dan kinestetik terasa lebih nyata.",
        src: "../assets/galeri/rama-cc001.jpeg",
        alt: "Kegiatan belajar multisensori",
      },
      {
        type: "image",
        title: "Percaya Diri dan Mandiri",
        badge: "Membuat Cilok",
        description: "Senyum dan rasa bangga muncul saat karya mereka siap dinikmati bersama.",
        src: "../assets/galeri/syahna-cc001.jpeg",
        alt: "Siswa bangga dengan hasil karya",
      },
      {
        type: "image",
        title: "Praktik Mengolah Bahan",
        badge: "Tata Boga",
        description: "Siswa mendampingi proses pengolahan bahan di dapur kelas dengan pengawasan guru.",
        src: "../assets/galeri/001.jpg",
        alt: "Praktik tata boga di kelas",
      },
    ],
  },
  {
    id: "halaqah",
    label: "🕌 Halaqah Jumat",
    items: [
      {
        type: "image",
        title: "Duduk Tertib & Hafalan Doa",
        badge: "Halaqah Jumat",
        description: "Kegiatan spiritual rutin hari Jumat yang menumbuhkan kedisiplinan dan ketenangan.",
        src: "../assets/galeri/004.jpg",
        alt: "Halaqah Jumat",
      },
      {
        type: "image",
        title: "Duduk Tertib & Hafalan Doa",
        badge: "Halaqah Jumat",
        description: "Kegiatan spiritual rutin hari Jumat yang menumbuhkan kedisiplinan dan ketenangan.",
        src: "../assets/galeri/003.jpg",
        alt: "Halaqah Jumat",
      },
      {
        type: "image",
        title: "Duduk Tertib & Hafalan Doa",
        badge: "Halaqah Jumat",
        description: "Kegiatan spiritual rutin hari Jumat yang menumbuhkan kedisiplinan dan ketenangan.",
        src: "../assets/galeri/002.jpg",
        alt: "Halaqah Jumat",
      },
    ],
  },
];

const tabList = document.getElementById("tabList");
const galleryContainer = document.getElementById("galleryContainer");

function renderTabs() {
  tabList.innerHTML = galeriData
    .map(
      (tab, index) => `
        <button
          type="button"
          class="tab-btn ${index === 0 ? "" : "bg-white text-slate-600 border border-slate-200"} font-bold text-xs md:text-sm px-4 py-2.5 rounded-2xl whitespace-nowrap"
          data-tab="${tab.id}"
          role="tab"
          aria-selected="${index === 0 ? "true" : "false"}"
          aria-controls="panel-${tab.id}"
        >
          ${tab.label}
        </button>
      `,
    )
    .join("");

  tabList.querySelectorAll(".tab-btn").forEach((button) => {
    button.addEventListener("click", () => bukaTab(button.dataset.tab));
  });
}

function renderCard(item) {
  if (item.type === "video") {
    return `
      <article class="bg-white p-3 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition">
        <div class="aspect-video w-full rounded-2xl overflow-hidden mb-3 bg-slate-100">
          <iframe
            class="w-full h-full"
            src="${item.src}"
            title="${item.title}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
        <span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-xl">${item.badge}</span>
        <h3 class="text-sm font-bold text-slate-800 mt-2">${item.title}</h3>
        <p class="text-xs text-slate-500 mt-1">${item.description}</p>
      </article>
    `;
  }

  return `
    <article class="bg-white p-3 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition">
      <button type="button" class="gallery-trigger media-frame mb-3" data-lightbox-src="${item.src}" data-lightbox-alt="${item.alt || item.title}">
        <img src="${item.src}" loading="lazy" alt="${item.alt || item.title}" class="gallery-photo" />
      </button>
      <span class="text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-xl">${item.badge}</span>
      <h3 class="text-sm font-bold text-slate-800 mt-2">${item.title}</h3>
      <p class="text-xs text-slate-500 mt-1">${item.description}</p>
    </article>
  `;
}

const lightbox = document.createElement("div");
lightbox.className = "lightbox hidden";
lightbox.innerHTML = `
  <div class="lightbox-panel">
    <button type="button" class="lightbox-close" aria-label="Tutup galeri">✕</button>
    <img src="" alt="Preview galeri" />
  </div>
`;
document.body.appendChild(lightbox);

function bukaLightbox(src, alt) {
  const img = lightbox.querySelector("img");
  if (!img) return;
  img.src = src;
  img.alt = alt;
  lightbox.classList.remove("hidden");
}

function tutupLightbox() {
  lightbox.classList.add("hidden");
}

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    tutupLightbox();
  }
});

lightbox.querySelector(".lightbox-close").addEventListener("click", tutupLightbox);

function renderGallery(tabId) {
  const activeTab = galeriData.find((tab) => tab.id === tabId) || galeriData[0];
  galleryContainer.innerHTML = activeTab.items.map(renderCard).join("");

  galleryContainer.querySelectorAll(".gallery-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      bukaLightbox(button.dataset.lightboxSrc, button.dataset.lightboxAlt);
    });
  });

  tabList.querySelectorAll(".tab-btn").forEach((button) => {
    const isActive = button.dataset.tab === activeTab.id;
    button.setAttribute("aria-selected", isActive ? "true" : "false");
    button.className = isActive
      ? "tab-btn bg-teal-600 text-white font-bold text-xs md:text-sm px-4 py-2.5 rounded-2xl whitespace-nowrap"
      : "tab-btn bg-white text-slate-600 border border-slate-200 font-bold text-xs md:text-sm px-4 py-2.5 rounded-2xl whitespace-nowrap";
  });
}

function bukaTab(tabId) {
  renderGallery(tabId);
}

renderTabs();
renderGallery(galeriData[0].id);
