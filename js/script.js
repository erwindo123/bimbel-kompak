// === Toggle navbar ===
const navbarNav = document.querySelector(".navbar-nav");
const hamburger = document.querySelector("#hamburger-menu");

if (hamburger && navbarNav) {
  hamburger.onclick = () => {
    navbarNav.classList.toggle("active");
  };

  document.addEventListener("click", function (e) {
    if (!hamburger.contains(e.target) && !navbarNav.contains(e.target)) {
      navbarNav.classList.remove("active");
    }
  });
}

// === Variabel global ===
let namaSiswa = "";
let soal = [];
let indexSoal = 0;
let skor = 0;

// === Fungsi mulai kuis ===
function mulaiKuis() {
  const namaInput = document.getElementById("nama");
  const nama = namaInput.value.trim();

  if (nama === "") {
    alert("Silakan masukkan nama dulu.");
    return;
  }

  namaSiswa = nama;

  document.getElementById("input-nama-container").style.display = "none";
  document.getElementById("kuis-container").style.display = "block";
  document.querySelector(".container").style.display = "block";

  tampilkanSoal();
}

// === Fungsi tampilkan soal ===
function tampilkanSoal() {
  const soalSekarang = soal[indexSoal];
  const quizContainer = document.getElementById("quiz-container");

  quizContainer.innerHTML = `
    <p>${soalSekarang.pertanyaan}</p>
    ${soalSekarang.pilihan
      .map(
        (pilihan) => `
        <label>
          <input type="radio" name="jawaban" value="${pilihan}" />
          ${pilihan}
        </label><br/>
      `
      )
      .join("")}
  `;
}

// === Fungsi tampilkan hasil ===
function tampilkanHasil() {
  document.getElementById("kuis-container").style.display = "none";
  document.getElementById("hasil-container").style.display = "block";

  const waktuSelesai = new Date().toLocaleString("id-ID");
  document.getElementById("hasil-nama").innerText = `Nama: ${namaSiswa}`;
  document.getElementById(
    "hasil-skor"
  ).innerText = `Skor: ${skor} dari ${soal.length}`;
  document.getElementById(
    "hasil-waktu"
  ).innerText = `Waktu selesai: ${waktuSelesai}`;

  const hasil = {
    nama: namaSiswa,
    skor: skor,
    total: soal.length,
    waktu: waktuSelesai,
  };

  console.log("Menyimpan hasil ke localStorage:", hasil);

  const dataSebelumnya = JSON.parse(localStorage.getItem("hasilKuis")) || [];
  dataSebelumnya.push(hasil);
  localStorage.setItem("hasilKuis", JSON.stringify(dataSebelumnya));

  // === Kirim hasil ke backend ===
  const persentase = ((skor / soal.length) * 100).toFixed(0);

  fetch("http://localhost:3000/simpan-hasil", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nama: namaSiswa,
      jumlah_benar: skor,
      skor: skor * 10,
      persentase: persentase + "%",
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log("Hasil berhasil dikirim ke server:", data);
    })
    .catch((err) => {
      console.error("Gagal mengirim hasil ke server:", err);
    });
}

// === Saat halaman dimuat ===
document.addEventListener("DOMContentLoaded", function () {
  const namaInput = document.getElementById("nama");
  const startBtn = document.getElementById("start-btn");
  const nextBtn = document.getElementById("next-btn");

  namaInput.addEventListener("input", function () {
    startBtn.disabled = namaInput.value.trim() === "";
  });

  // Ambil soal dari backend
  fetch("http://localhost:3000/api/questions")
    .then((res) => res.json())
    .then((data) => {
      soal = data;
      console.log("Soal berhasil dimuat:", soal);
    })
    .catch((err) => {
      console.error("Gagal memuat soal:", err);
      alert("Gagal memuat soal. Pastikan backend berjalan.");
    });

  // Tombol "Soal Selanjutnya"
  nextBtn.addEventListener("click", () => {
    const jawabanDipilih = document.querySelector(
      'input[name="jawaban"]:checked'
    );

    if (!jawabanDipilih) {
      alert("Silakan pilih jawaban terlebih dahulu.");
      return;
    }

    const jawaban = jawabanDipilih.value;
    if (jawaban === soal[indexSoal].jawaban) {
      skor++;
    }

    indexSoal++;

    if (indexSoal < soal.length) {
      tampilkanSoal();
    } else {
      console.log("Soal habis, menampilkan hasil...");
      tampilkanHasil();
    }
  });
});
