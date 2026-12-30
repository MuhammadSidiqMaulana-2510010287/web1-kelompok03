const STORE_KEY = "temudev-peserta";
const HARGA = { "Seminar": 50000, "Seminar + Workshop": 100000 };
const KUOTA = 150;

const DATA_AWAL = [
  ["Dewi Anggraini", "Universitas Cakrawala", "Seminar + Workshop", "Lunas", "07.52"],
  ["Bagas Wicaksono", "Politeknik Bahari", "Seminar", "Lunas", ""],
  ["Citra Maharani", "Universitas Cakrawala", "Seminar + Workshop", "Menunggu cek", ""],
  ["Eko Prasetyo", "SMK Teknologi Timur", "Seminar", "Belum bayar", ""],
  ["Farah Nabila", "Institut Sagara", "Seminar + Workshop", "Lunas", "08.05"],
  ["Gilang Permana", "Umum", "Seminar", "Menunggu cek", ""],
  ["Hana Puspita", "Politeknik Bahari", "Seminar + Workshop", "Lunas", ""]
].map(([nama, instansi, paket, bayar, hadir], i) => ({
  id: i + 1,
  nama,
  email: nama.split(" ")[0].toLowerCase() + "@example.com",
  instansi,
  paket,
  bayar,
  hadir
}));

let cadangan = null;

function ambilData() {
  try {
    const teks = localStorage.getItem(STORE_KEY);
    if (teks) return JSON.parse(teks);
  } catch (e) {}
  return cadangan || structuredClone(DATA_AWAL);
}

function simpanData(data) {
  cadangan = data;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) {}
}

function emailTerdaftar(email) {
  return ambilData().some((p) => p.email.toLowerCase() === email.toLowerCase());
}

function kuotaPenuh() {
  return ambilData().length >= KUOTA;
}

function tambahPeserta({ nama, email, hp, instansi, paket }) {
  const data = ambilData();
  const id = data.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  data.push({ id, nama, email, hp, instansi, paket, bayar: "Belum bayar", hadir: "" });
  simpanData(data);
}
