import {
  Calculator,
  ClockCounterClockwise,
  Cpu,
  Flask,
  GlobeHemisphereWest,
  Translate,
  Question,
} from "@phosphor-icons/react/dist/ssr"

export const GAYA_KATEGORI = {
  Matematika: { warna: "#2b3fd6", Ikon: Calculator },
  Sains: { warna: "#1e9e6a", Ikon: Flask },
  Sejarah: { warna: "#f97316", Ikon: ClockCounterClockwise },
  Bahasa: { warna: "#ec4899", Ikon: Translate },
  Teknologi: { warna: "#8b5cf6", Ikon: Cpu },
  Geografis: { warna: "#0e9aa7", Ikon: GlobeHemisphereWest },
}

export const gayaKategori = (nama) => GAYA_KATEGORI[nama] ?? { warna: "#1b2030", Ikon: Question }

/** Kotak ikon berwarna sesuai kategori kuis. */
const IkonKategori = ({ kategori, ukuran = 44 }) => {
  const { warna, Ikon } = gayaKategori(kategori)
  return (
    <span
      aria-hidden
      style={{ width: ukuran, height: ukuran, background: warna }}
      className="inline-flex shrink-0 items-center justify-center rounded-xl border-2 border-tinta text-white shadow-[0_2px_0_0_var(--tinta)]"
    >
      <Ikon size={ukuran * 0.55} weight="bold" />
    </span>
  )
}

export default IkonKategori
