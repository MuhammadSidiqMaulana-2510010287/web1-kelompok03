const halaman = document.body.dataset.page;
const $ = (selector) => document.querySelector(selector);
const rupiah = (angka) => "Rp" + angka.toLocaleString("id-ID");
const WARNA = { "Lunas": "success", "Menunggu cek": "warning", "Belum bayar": "danger" };

function el(tag, teks = "", kelas = "") {
  const node = document.createElement(tag);
  node.textContent = teks;
  node.className = kelas;
  return node;
}

function baris(isi) {
  const tr = document.createElement("tr");
  isi.forEach((nilai) => {
    const td = document.createElement("td");
    td.append(nilai);
    tr.append(td);
  });
  return tr;
}

function toast(pesan) {
  $("#toastText").textContent = pesan;
  bootstrap.Toast.getOrCreateInstance($("#toast")).show();
}

function ubahPeserta(id, perubahan) {
  simpanData(ambilData().map((p) => (p.id === id ? { ...p, ...perubahan } : p)));
}

function tampilRingkasan() {
  const data = ambilData();
  const lunas = data.filter((p) => p.bayar === "Lunas");
  $("#sTotal").textContent = data.length;
  $("#sLunas").textContent = lunas.length;
  $("#sHadir").textContent = data.filter((p) => p.hadir).length;
  $("#sUang").textContent = rupiah(lunas.reduce((total, p) => total + HARGA[p.paket], 0));

  $("#quota").setAttribute("aria-valuenow", data.length);
  $("#quotaBar").style.width = Math.min(100, (data.length / KUOTA) * 100) + "%";
  $("#quotaText").textContent = `${data.length} dari ${KUOTA} kursi terisi.`;

  $("#paketList").replaceChildren(...Object.keys(HARGA).map((paket) => {
    const jumlah = data.filter((p) => p.paket === paket).length;
    return el("li", `${paket}: ${jumlah} orang`, "list-group-item px-0");
  }));
  $("#latestList").replaceChildren(...data.slice(-5).reverse().map((p) =>
    el("li", `${p.nama} · ${p.paket}`, "list-group-item px-0")));
}

function cocokFilter(p, pilihan) {
  if (pilihan === "Semua") return true;
  if (halaman === "pendaftar") return p.paket === pilihan;
  if (halaman === "pembayaran") return p.bayar === pilihan;
  return (p.hadir ? "Hadir" : "Belum hadir") === pilihan;
}

function badgeBayar(status) {
  return el("span", status, "badge text-bg-" + WARNA[status]);
}

function isiBaris(p) {
  if (halaman === "pendaftar") {
    const hapus = el("button", "Hapus", "btn btn-sm btn-outline-danger");
    hapus.type = "button";
    hapus.dataset.bsToggle = "modal";
    hapus.dataset.bsTarget = "#delModal";
    hapus.dataset.id = p.id;
    hapus.dataset.nama = p.nama;
    return baris([p.nama, p.email, p.hp || "-", p.instansi, p.paket, hapus]);
  }

  if (halaman === "pembayaran") {
    const pilih = el("select", "", "form-select form-select-sm status-select");
    pilih.setAttribute("aria-label", "Status pembayaran " + p.nama);
    Object.keys(WARNA).forEach((s) => pilih.add(new Option(s, s, false, s === p.bayar)));
    pilih.addEventListener("change", () => {
      ubahPeserta(p.id, { bayar: pilih.value, hadir: pilih.value === "Lunas" ? p.hadir : "" });
      tampilTabel();
      toast(`Status ${p.nama}: ${pilih.value}`);
    });
    return baris([p.nama, p.paket, rupiah(HARGA[p.paket]), pilih]);
  }

  const tombol = el("button", p.hadir ? "Batalkan" : "Check-in",
    "btn btn-sm " + (p.hadir ? "btn-outline-secondary" : "btn-primary"));
  tombol.type = "button";
  tombol.disabled = p.bayar !== "Lunas";
  tombol.addEventListener("click", () => {
    const jam = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    ubahPeserta(p.id, { hadir: p.hadir ? "" : jam });
    tampilTabel();
    toast(p.hadir ? `Check-in ${p.nama} dibatalkan.` : `${p.nama} sudah check-in.`);
  });
  return baris([p.nama, p.instansi, badgeBayar(p.bayar), p.hadir || "-", tombol]);
}

function tampilTabel() {
  const data = ambilData();
  const kata = $("#search").value.toLowerCase().trim();
  const pilihan = $("#filter").value;
  const hasil = data.filter((p) =>
    `${p.nama} ${p.email} ${p.instansi}`.toLowerCase().includes(kata) && cocokFilter(p, pilihan));
  $("#rows").replaceChildren(...hasil.map(isiBaris));
  $("#count").textContent = `Menampilkan ${hasil.length} dari ${data.length} peserta.`;
}

function segarkan() {
  if (halaman === "index") tampilRingkasan();
  else tampilTabel();
}

if (halaman !== "index") {
  $("#search").addEventListener("input", tampilTabel);
  $("#filter").addEventListener("change", tampilTabel);
}

if (halaman === "pendaftar") {
  $("#addForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const peserta = {
      nama: $("#aNama").value.trim(),
      email: $("#aEmail").value.trim(),
      hp: $("#aHp").value.trim(),
      instansi: $("#aInstansi").value.trim(),
      paket: $("#aPaket").value
    };
    let pesan = "";
    if (kuotaPenuh()) pesan = "Kuota 150 peserta sudah penuh.";
    else if (!peserta.nama || !peserta.instansi) pesan = "Semua kolom wajib diisi.";
    else if (emailTerdaftar(peserta.email)) pesan = "Email sudah terdaftar.";
    $("#addAlert").textContent = pesan;
    $("#addAlert").classList.toggle("d-none", !pesan);
    if (pesan) return;

    tambahPeserta(peserta);
    event.target.reset();
    bootstrap.Modal.getOrCreateInstance($("#addModal")).hide();
    tampilTabel();
    toast("Pendaftar ditambahkan.");
  });

  let idHapus = null;
  $("#delModal").addEventListener("show.bs.modal", (event) => {
    idHapus = Number(event.relatedTarget.dataset.id);
    $("#delName").textContent = event.relatedTarget.dataset.nama;
  });
  $("#delOk").addEventListener("click", () => {
    simpanData(ambilData().filter((p) => p.id !== idHapus));
    bootstrap.Modal.getOrCreateInstance($("#delModal")).hide();
    tampilTabel();
    toast("Data dihapus.");
  });
}

if (halaman === "kehadiran") {
  $("#exportCsv").addEventListener("click", () => {
    const aman = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
    const isi = [["Nama", "Instansi", "Tiket", "Pembayaran", "Jam datang"],
      ...ambilData().map((p) => [p.nama, p.instansi, p.paket, p.bayar, p.hadir || "Belum hadir"])];
    const csv = isi.map((b) => b.map(aman).join(",")).join("\n");
    const tautan = document.createElement("a");
    tautan.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
    tautan.download = "rekap-temudev.csv";
    tautan.click();
    URL.revokeObjectURL(tautan.href);
  });
}

$("#resetData").addEventListener("click", () => {
  simpanData(structuredClone(DATA_AWAL));
  segarkan();
  toast("Data contoh dikembalikan.");
});

segarkan();
