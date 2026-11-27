import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const btnTema = document.getElementById("btnTema");

function terapkanTema(mode) {
  const isDark = mode === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  if (btnTema) {
    btnTema.textContent = isDark ? "☀️ Light" : "🌙 Dark";
  }
  localStorage.setItem("smartbox_tema", mode);
}

window.toggleTema = function () {
  const sedangDark = document.body.classList.contains("dark-mode");
  terapkanTema(sedangDark ? "light" : "dark");
};

// Muat tema tersimpan saat halaman dibuka
const temaTersimpan = localStorage.getItem("smartbox_tema") || "light";
terapkanTema(temaTersimpan);
// Ganti dengan konfigurasi dari Firebase Console milikmu
const firebaseConfig = {
  apiKey: "ISI_API_KEY_KAMU",
  databaseURL: "https://NAMA-PROJECT-KAMU-default-rtdb.firebaseio.com",
  projectId: "NAMA-PROJECT-KAMU"
};

let db = null;
const isConfigured = !firebaseConfig.apiKey.includes("ISI_API_KEY");

if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);

  // Pantau status paket secara real-time dari sensor ESP32
  onValue(ref(db, "kamar_01/ada_paket"), (snapshot) => {
    const ada = snapshot.val();
    const badge = document.getElementById("statusPaket");
    if (ada) {
      badge.textContent = "Ada Paket Masuk";
      badge.className = "badge badge-ada";
      tambahLog("Kurir memasukkan paket ke kotak.");
    } else {
      badge.textContent = "Kosong";
      badge.className = "badge badge-kosong";
    }
  });
} else {
  tambahLog("Mode Simulasi (Firebase belum dihubungkan).");
}

// Memastikan input PIN hanya menerima karakter angka
const inputPin = document.getElementById("inputPinBaru");
inputPin.addEventListener("input", function () {
  this.value = this.value.replace(/[^0-9]/g, "");
});

// Fungsi Buka Kunci Kotak (5 Detik)
window.bukaKunciWeb = function () {
  const statusKunci = document.getElementById("statusKunci");
  const btnBuka = document.querySelector(".btn-buka");

  btnBuka.disabled = true;
  statusKunci.innerHTML = 'Status Pintu: <strong style="color:#2563eb; display:inline;">Terbuka (5 detik)...</strong>';
  tambahLog("Perintah buka kunci dikirim dari Web.");

  if (db) {
    set(ref(db, "kamar_01/buka_pintu"), true);
  }

  setTimeout(() => {
    statusKunci.innerHTML = 'Status Pintu: <strong style="display:inline;">Terkunci</strong>';
    btnBuka.disabled = false;
    if (db) {
      set(ref(db, "kamar_01/buka_pintu"), false);
    }
  }, 5000);
};

// Fungsi Simpan PIN Baru
window.simpanPin = function () {
  const pinBaru = inputPin.value.trim();

  if (pinBaru.length < 4) {
    alert("PIN minimal 4 digit angka.");
    return;
  }

  if (db) {
    set(ref(db, "kamar_01/pin"), pinBaru);
  }

  tambahLog(`PIN kamar diperbarui menjadi: ${pinBaru}`);
  inputPin.value = "";
  alert("PIN berhasil diperbarui!");
};

// Fungsi Menambah Log Aktivitas
function tambahLog(pesan) {
  const waktu = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  const logBox = document.getElementById("logBox");
  logBox.innerHTML = `• [${waktu}] ${pesan}<br>` + logBox.innerHTML;
}