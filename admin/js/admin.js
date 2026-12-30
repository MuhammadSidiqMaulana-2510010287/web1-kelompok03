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

function segarkan() {
  tampilRingkasan();
}

$("#resetData").addEventListener("click", () => {
  simpanData(structuredClone(DATA_AWAL));
  segarkan();
  toast("Data contoh dikembalikan.");
});

segarkan();
