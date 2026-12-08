// Utilitas editor soal yang dipakai halaman buat kuis dan edit kuis.

// "kunci" membuat tiap soal punya identitas stabil, sehingga menghapus soal di tengah
// tidak menggeser isi soal lain. Field ini tidak ikut disimpan.
let nomorKunci = 0

export const buatSoal = (isi = {}) => ({
  kunci: ++nomorKunci,
  soal: "",
  pilihan: ["", "", ""],
  benarIndex: null,
  gambar: null,
  ...isi,
})

/** Mengubah soal tersimpan { soal, benar, salah[], gambar } menjadi bentuk editor. */
export const dariSoalTersimpan = (s, gambar = null) =>
  buatSoal({ soal: s.soal ?? "", pilihan: [s.benar, ...(s.salah ?? [])], benarIndex: 0, gambar })

export const soalKosong = (p) => !p.soal.trim() && !p.gambar && p.pilihan.every((x) => !x.trim())

/** Pesan galat untuk satu soal, atau null bila soal sudah lengkap dan valid. */
export const galatSoal = (p) => {
  const teks = p.pilihan.map((x) => x.trim())
  if (!p.soal.trim()) return "teks soal masih kosong"
  if (teks.some((x) => !x)) return "semua pilihan jawaban harus diisi"
  if (new Set(teks.map((x) => x.toLowerCase())).size !== teks.length) return "ada pilihan jawaban yang sama"
  if (p.benarIndex === null) return "tandai jawaban yang benar"
  return null
}

/** "kosong" | "kurang" (terisi sebagian atau ada yang salah) | "lengkap" */
export const statusSoal = (p) => {
  if (soalKosong(p)) return "kosong"
  return galatSoal(p) ? "kurang" : "lengkap"
}

export const generateKode = () => {
  const karakter = "abcdefghijklmnopqrstuvwxyz0123456789"
  let kode = ""
  for (let i = 0; i < 6; i++) kode += karakter[Math.floor(Math.random() * karakter.length)]
  return kode
}

export const idKartuSoal = (kunci) => `soal-kartu-${kunci}`
