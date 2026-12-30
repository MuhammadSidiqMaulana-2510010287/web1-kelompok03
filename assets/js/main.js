const menuBtn = document.querySelector(".menu-btn");
const menu = document.querySelector("#menu");
menuBtn.addEventListener("click", () => {
  const terbuka = menu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(terbuka));
});

const countdown = document.querySelector("#countdown");
if (countdown) {
  const sisa = Math.ceil((new Date(countdown.dataset.date) - new Date()) / 86400000);
  countdown.textContent = sisa > 0 ? `${sisa} hari lagi` : "Acara sudah dimulai";
}

const tombolFilter = document.querySelectorAll("[data-filter]");
tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", () => {
    tombolFilter.forEach((t) => t.setAttribute("aria-pressed", String(t === tombol)));
    document.querySelectorAll("#rundownBody tr").forEach((baris) => {
      const pilihan = tombol.dataset.filter;
      baris.hidden = pilihan !== "semua" && baris.dataset.type !== pilihan;
    });
  });
});

const form = document.querySelector("#regForm");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;

    form.querySelectorAll("input, select").forEach((input) => {
      let pesan = "";
      if (input.type === "checkbox") {
        if (!input.checked) pesan = "Centang persetujuan terlebih dahulu.";
      } else if (!input.value.trim()) {
        pesan = "Wajib diisi.";
      } else if (!input.checkValidity()) {
        pesan = "Format isian belum sesuai.";
      } else if (input.id === "email" && emailTerdaftar(input.value.trim())) {
        pesan = "Email ini sudah terdaftar.";
      }
      document.querySelector(`#${input.id}Error`).textContent = pesan;
      input.setAttribute("aria-invalid", String(Boolean(pesan)));
      if (pesan) valid = false;
    });

    const feedback = document.querySelector("#feedback");
    if (!valid) {
      feedback.textContent = "Periksa lagi isian yang ditandai.";
      return;
    }
    if (kuotaPenuh()) {
      feedback.textContent = "Maaf, kuota 150 peserta sudah penuh.";
      return;
    }
    tambahPeserta({
      nama: form.nama.value.trim(),
      email: form.email.value.trim(),
      hp: form.hp.value.trim(),
      instansi: form.instansi.value.trim(),
      paket: form.paket.value
    });
    form.reset();
    feedback.textContent = "Pendaftaran tersimpan. Cek halaman Admin untuk melihat datanya.";
  });
}
