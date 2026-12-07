'use client'

import { useEffect } from "react"
import { Crown } from "lucide-react"
import Avatar from "./Avatar"
import Konfeti from "./Konfeti"
import { urutkanPemain } from "@/libs/ruang"
import { suara } from "@/libs/suara"

const LANGKAH = 1.4 // detik antar pengungkapan
const MULAI = 0.3

// Pengungkapan dari peringkat terbawah ke juara 1
const urutTampil = (jumlah) => [2, 1, 0].filter((i) => i < jumlah)
const tundaPeringkat = (idx, jumlah) => MULAI + urutTampil(jumlah).indexOf(idx) * LANGKAH

/** Berapa detik sampai seluruh podium selesai tampil (dipakai untuk menunda daftar peringkat 4+). */
export const hitungJedaPodium = (jumlah) => MULAI + urutTampil(Math.min(3, jumlah)).length * LANGKAH + 0.4

const KOLOM = [
  // urutan tampil kiri ke kanan: juara 2, juara 1, juara 3
  { idx: 1, tinggi: "h-36", warna: "#cfd6e4", nama: "Juara 2", avatar: 68 },
  { idx: 0, tinggi: "h-52", warna: "#ffc93c", nama: "Juara 1", avatar: 92 },
  { idx: 2, tinggi: "h-28", warna: "#e8a36b", nama: "Juara 3", avatar: 68 },
]

const Podium = ({ pemain, bunyi = true }) => {
  const urut = urutkanPemain(pemain)
  const jumlah = Math.min(3, urut.length)
  const tundaJuara = jumlah > 0 ? tundaPeringkat(0, jumlah) : 0

  // Bunyi tiap pengungkapan; fanfare saat juara 1 muncul
  useEffect(() => {
    if (!bunyi || jumlah === 0) return
    const timers = urutTampil(jumlah).map((idx) =>
      setTimeout(() => (idx === 0 ? suara.fanfare() : suara.ting()), (tundaPeringkat(idx, jumlah) + 0.6) * 1000)
    )
    return () => timers.forEach(clearTimeout)
  }, [bunyi, jumlah])

  if (jumlah === 0) return null

  return (
    <div className="relative mx-auto max-w-xl pt-12">
      <p className="sr-only">
        Tiga besar: {urut.slice(0, 3).map((p, i) => `peringkat ${i + 1} ${p.nama} dengan ${p.skor ?? 0} poin`).join(", ")}.
      </p>

      <Konfeti mulaiDetik={tundaJuara + 0.6} />

      <div className="sorot" style={{ "--w": `${tundaJuara + 0.5}s` }} aria-hidden />

      <div className="relative flex items-end justify-center gap-2 sm:gap-4" role="list" aria-hidden>
        {KOLOM.map(({ idx, tinggi, warna, nama, avatar }) => {
          const p = urut[idx]
          if (!p) return <div key={idx} className="w-[30%]" />

          const tunda = tundaPeringkat(idx, jumlah)
          const juara = idx === 0
          return (
            <div key={idx} role="listitem" className="flex w-[30%] flex-col items-center">
              <div className="muncul-atas flex w-full flex-col items-center" style={{ "--w": `${tunda + 0.55}s` }}>
                {juara && <Crown size={40} className="mahkota mb-1 fill-pensil text-tinta" strokeWidth={2.2} />}
                <Avatar
                  src={p.foto}
                  nama={p.nama}
                  ukuran={avatar}
                  className={`border-[3px] border-tinta ${juara ? "kilau-juara" : ""}`}
                />
                <div className="mt-2 w-full truncate text-center text-sm font-extrabold sm:text-base">{p.nama}</div>
                <div className="font-display text-xl font-extrabold tabular-nums sm:text-2xl">
                  {p.skor ?? 0}
                  <span className="ml-1 text-xs font-bold text-lembut">poin</span>
                </div>
              </div>

              <div
                style={{ animationDelay: `${tunda}s`, background: warna }}
                className={`podium-naik podium-motif relative mt-3 flex w-full flex-col items-center justify-start rounded-t-2xl border-[3px] border-b-0 border-tinta pt-3 ${tinggi}`}
              >
                <span className="font-display text-5xl font-extrabold leading-none sm:text-6xl">{idx + 1}</span>
                <span className="mt-1 text-[11px] font-extrabold uppercase tracking-wide">{nama}</span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="h-2 rounded-b-lg border-[3px] border-tinta bg-tinta" aria-hidden />
    </div>
  )
}

export default Podium
