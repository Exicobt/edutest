import {
  Atom,
  Briefcase,
  Calculator,
  Chats,
  ClockCounterClockwise,
  Code,
  Cpu,
  Dna,
  FilmSlate,
  Flask,
  ForkKnife,
  GameController,
  GlobeHemisphereWest,
  HandsPraying,
  Heartbeat,
  Lightbulb,
  MusicNotes,
  Palette,
  PawPrint,
  Scales,
  SoccerBall,
  Tag,
  TestTube,
  Translate,
  TrendUp,
} from "@phosphor-icons/react/dist/ssr"
import { cariKategoriBawaan, warnaKustom } from "@/libs/kategori"

export const GAYA_KATEGORI = {
  Matematika: { warna: "#2b3fd6", Ikon: Calculator },
  Sains: { warna: "#1e9e6a", Ikon: Flask },
  Fisika: { warna: "#0369a1", Ikon: Atom },
  Kimia: { warna: "#15803d", Ikon: TestTube },
  Biologi: { warna: "#4d7c0f", Ikon: Dna },
  Sejarah: { warna: "#f97316", Ikon: ClockCounterClockwise },
  Geografis: { warna: "#0e9aa7", Ikon: GlobeHemisphereWest },
  Bahasa: { warna: "#ec4899", Ikon: Translate },
  "Bahasa Inggris": { warna: "#be185d", Ikon: Chats },
  Teknologi: { warna: "#8b5cf6", Ikon: Cpu },
  Pemrograman: { warna: "#475569", Ikon: Code },
  Ekonomi: { warna: "#a16207", Ikon: TrendUp },
  Bisnis: { warna: "#b45309", Ikon: Briefcase },
  PKN: { warna: "#dc2626", Ikon: Scales },
  Agama: { warna: "#0f766e", Ikon: HandsPraying },
  "Seni & Budaya": { warna: "#c2410c", Ikon: Palette },
  Musik: { warna: "#6d28d9", Ikon: MusicNotes },
  Olahraga: { warna: "#1d4ed8", Ikon: SoccerBall },
  Kesehatan: { warna: "#9f1239", Ikon: Heartbeat },
  "Hewan & Alam": { warna: "#166534", Ikon: PawPrint },
  "Film & TV": { warna: "#86198f", Ikon: FilmSlate },
  Game: { warna: "#7c3aed", Ikon: GameController },
  Kuliner: { warna: "#ea580c", Ikon: ForkKnife },
  "Pengetahuan Umum": { warna: "#0891b2", Ikon: Lightbulb },
}

/** Kategori bawaan memakai ikon sendiri; kategori kustom memakai ikon label dengan warna yang konsisten. */
export const gayaKategori = (nama) => {
  const bawaan = cariKategoriBawaan(nama)
  if (bawaan) return GAYA_KATEGORI[bawaan]
  return { warna: nama ? warnaKustom(nama) : "#1b2030", Ikon: Tag }
}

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
