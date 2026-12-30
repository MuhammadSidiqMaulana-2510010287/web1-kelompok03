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

