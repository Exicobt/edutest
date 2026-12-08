// Kategori bawaan. Selain ini, pembuat kuis bisa mengetik kategori sendiri (kategori kustom).
export const KATEGORI = [
  "Matematika",
  "Sains",
  "Fisika",
  "Kimia",
  "Biologi",
  "Sejarah",
  "Geografis",
  "Bahasa",
  "Bahasa Inggris",
  "Teknologi",
  "Pemrograman",
  "Ekonomi",
  "Bisnis",
  "PKN",
  "Agama",
  "Seni & Budaya",
  "Musik",
  "Olahraga",
  "Kesehatan",
  "Hewan & Alam",
  "Film & TV",
  "Game",
  "Kuliner",
  "Pengetahuan Umum",
]

export const PANJANG_MIN_KATEGORI = 2
export const PANJANG_MAKS_KATEGORI = 30

/** Warna untuk kategori kustom; dipilih konsisten dari nama kategori (nama sama = warna sama). */
export const PALET_KUSTOM = [
  "#dc2626", "#0f766e", "#b45309", "#4d7c0f", "#be185d", "#475569",
  "#7c3aed", "#0369a1", "#a16207", "#15803d", "#c2410c", "#6d28d9",
  "#0891b2", "#9f1239", "#1d4ed8", "#166534", "#86198f",
]

export const warnaKustom = (nama) => {
  let h = 0
  for (const c of String(nama).toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PALET_KUSTOM[h % PALET_KUSTOM.length]
}

/** Spasi ganda dirapikan dan panjang dibatasi. */
export const rapikanKategori = (teks) =>
  String(teks ?? "").replace(/\s+/g, " ").trim().slice(0, PANJANG_MAKS_KATEGORI)

/** Mengembalikan nama kategori bawaan bila cocok (tanpa membedakan huruf besar/kecil), kalau tidak null. */
export const cariKategoriBawaan = (teks) => {
  const kecil = rapikanKategori(teks).toLowerCase()
  return KATEGORI.find((k) => k.toLowerCase() === kecil) ?? null
}

export const adalahKategoriBawaan = (teks) => cariKategoriBawaan(teks) !== null

/**
 * Menormalkan kategori sebelum disimpan: cocok dengan kategori bawaan memakai penulisan bakunya,
 * selain itu dipakai apa adanya (kategori kustom).
 */
export const normalisasiKategori = (teks) => cariKategoriBawaan(teks) ?? rapikanKategori(teks)
