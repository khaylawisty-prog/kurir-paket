import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// Ganti dengan konfigurasi dari Firebase Console milikmu
const firebaseConfig = {
  apiKey: "ISI_API_KEY_KAMU",
  databaseURL: "https://NAMA-PROJECT-KAMU-default-rtdb.firebaseio.com",
  projectId: "NAMA-PROJECT-KAMU"
};

let db = null;
const isConfigured = !firebaseConfig.apiKey.includes("ISI_API_KEY");

// State Aplikasi
let adaPaket = false;
let pinAktif = "1234";
let pinTerlihat = false;
let timerPintu = null;

// Elemen DOM
const labelTema = document.getElementById("labelTema");
const statusPaketBadge = document.getElementById("statusPaketBadge");
const statusPaketText = document.getElementById("statusPaketText");
const statusPaketDesc = document.getElementById("statusPaketDesc");

const statusPintuBadge = document.getElementById("statusPintuBadge");
const statusPintuText = document.getElementById("statusPintuText");
const doorProgressBar = document.getElementById("doorProgressBar");
const btnBukaPintu = document.getElementById("btnBukaPintu");
const btnBukaText = document.getElementById("btnBukaText");

const pinMaskDisplay = document.getElementById("pinMaskDisplay");
const iconMata = document.getElementById("iconMata");
const inputPinBaru = document.getElementById("inputPinBaru");
const logList = document.getElementById("logList");

const iconTema = document.getElementById("iconTema");

const svgBulan = `
  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
`;

const svgMatahari = `
  <circle cx="12" cy="12" r="4" />
  <path d="M12 2v2" />
  <path d="M12 20v2" />
  <path d="m4.93 4.93 1.41 1.41" />
  <path d="m17.66 17.66 1.41 1.41" />
  <path d="M2 12h2" />
  <path d="M20 12h2" />
  <path d="m6.34 17.66-1.41 1.41" />
  <path d="m19.07 4.93-1.41 1.41" />
`;
// --- 1. Tema Gelap & Terang ---
function terapkanTema(mode) {
  const isDark = mode === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  labelTema.textContent = isDark ? "Gelap" : "Terang";
  if (iconTema) {
    iconTema.innerHTML = isDark ? svgBulan : svgMatahari;
  }
  localStorage.setItem("smartbox_tema", mode);
}

window.toggleTema = function () {
  const sedangDark = document.body.classList.contains("dark-mode");
  terapkanTema(sedangDark ? "light" : "dark");
};

terapkanTema(localStorage.getItem("smartbox_tema") || "dark");

// --- 2. Log Aktivitas ---
function tambahLog(pesan) {
  const now = new Date();
  const jam = String(now.getHours()).padStart(2, "0");
  const menit = String(now.getMinutes()).padStart(2, "0");
  const detik = String(now.getSeconds()).padStart(2, "0");
  const waktu = `${jam}.${menit}.${detik}`;

  const item = document.createElement("div");
  item.className = "log-item";
  item.innerHTML = `
    <span class="log-time">${waktu}</span>
    <span class="log-msg">${pesan}</span>
  `;
  logList.prepend(item);
}

// --- 3. Tampilan Status Paket ---
function renderStatusPaket(ada) {
  adaPaket = Boolean(ada);
  if (adaPaket) {
    statusPaketBadge.className = "status-badge badge-ada";
    statusPaketText.textContent = "Ada Paket Masuk";
    statusPaketDesc.textContent = "Paket terdeteksi di dalam kotak";
  } else {
    statusPaketBadge.className = "status-badge badge-kosong";
    statusPaketText.textContent = "Kotak Kosong";
    statusPaketDesc.textContent = "Belum ada paket yang dimasukkan";
  }
}

// --- 4. Tampilan & Toggle Lihat PIN ---
function renderPinAktif() {
  if (pinTerlihat) {
    pinMaskDisplay.textContent = pinAktif;
    pinMaskDisplay.style.letterSpacing = "2px";
  } else {
    pinMaskDisplay.textContent = "• ".repeat(pinAktif.length).trim();
    pinMaskDisplay.style.letterSpacing = "1px";
  }
}

window.toggleLihatPin = function () {
  pinTerlihat = !pinTerlihat;
  renderPinAktif();

  if (pinTerlihat) {
    iconMata.innerHTML = `
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    `;
  } else {
    iconMata.innerHTML = `
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    `;
  }
};

// --- 5. Koneksi Firebase Realtime Database ---
if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);

  onValue(ref(db, "kamar_01/ada_paket"), (snapshot) => {
    const statusDb = Boolean(snapshot.val());
    renderStatusPaket(statusDb);
    tambahLog(statusDb ? "Kurir memasukkan paket baru." : "Paket telah diambil oleh penghuni.");
  });

  onValue(ref(db, "kamar_01/pin"), (snapshot) => {
    const pinDb = snapshot.val();
    if (pinDb) {
      pinAktif = String(pinDb);
      renderPinAktif();
    }
  });
}

// --- 6. Simulasi Paket ---
window.simulasiPaket = function () {
  const statusBaru = !adaPaket;
  renderStatusPaket(statusBaru);

  if (db) {
    set(ref(db, "kamar_01/ada_paket"), statusBaru);
  } else {
    tambahLog(statusBaru ? "Kurir memasukkan paket baru." : "Paket telah diambil oleh penghuni.");
  }
};

// --- 7. Kontrol Buka Pintu (5 Detik + Progress Bar) ---
window.bukaKunciWeb = function () {
  if (timerPintu) return;

  const totalMs = 5000;
  const mulai = Date.now();

  btnBukaPintu.disabled = true;
  statusPintuBadge.className = "status-badge badge-terbuka";
  statusPintuText.textContent = "Terbuka (5s)";
  btnBukaText.textContent = "Pintu Terbuka (5s)...";
  doorProgressBar.style.width = "100%";
  tambahLog("Perintah buka pintu (5 detik) dikirim.");

  if (db) {
    set(ref(db, "kamar_01/buka_pintu"), true);
  }

  timerPintu = setInterval(() => {
    const berlalu = Date.now() - mulai;
    const sisaMs = Math.max(0, totalMs - berlalu);
    const sisaDetik = Math.ceil(sisaMs / 1000);
    const persen = (sisaMs / totalMs) * 100;

    doorProgressBar.style.width = `${persen}%`;

    if (sisaMs > 0) {
      statusPintuText.textContent = `Terbuka (${sisaDetik}s)`;
      btnBukaText.textContent = `Pintu Terbuka (${sisaDetik}s)...`;
    } else {
      clearInterval(timerPintu);
      timerPintu = null;

      doorProgressBar.style.width = "0%";
      statusPintuBadge.className = "status-badge badge-terkunci";
      statusPintuText.textContent = "Terkunci";
      btnBukaText.textContent = "Buka Pintu (5s)";
      btnBukaPintu.disabled = false;
      tambahLog("Pintu kembali terkunci otomatis.");

      if (db) {
        set(ref(db, "kamar_01/buka_pintu"), false);
      }
    }
  }, 100);
};

// --- 8. Simpan PIN Baru (4-8 Digit) ---
inputPinBaru.addEventListener("input", function () {
  this.value = this.value.replace(/[^0-9]/g, "");
});

window.simpanPin = function () {
  const pinBaru = inputPinBaru.value.trim();
  if (pinBaru.length < 4 || pinBaru.length > 8) {
    alert("Masukkan 4–8 angka numerik baru.");
    return;
  }

  pinAktif = pinBaru;
  renderPinAktif();
  inputPinBaru.value = "";

  if (db) {
    set(ref(db, "kamar_01/pin"), pinBaru);
  }

  tambahLog(`PIN kamar diperbarui (${pinBaru.length} digit).`);
};

// Inisialisasi awal
renderStatusPaket(false);
renderPinAktif();
tambahLog("Sistem siap digunakan.");