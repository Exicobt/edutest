'use client'

import { Info, Plus } from 'lucide-react'
import { statusSoal } from '@/libs/soalEditor'

const GAYA = {
  lengkap: 'border-tinta bg-benar text-white',
  kurang: 'border-tinta bg-pensil text-tinta',
  kosong: 'border-garis bg-white text-lembut hover:border-tinta hover:text-tinta',
}

const LABEL = { lengkap: 'lengkap', kurang: 'belum lengkap', kosong: 'masih kosong' }

/**
 * Navigasi soal di sisi kiri editor. Di layar lebar berupa panel menempel dengan grid nomor,
 * di layar kecil berupa deretan nomor yang bisa digeser mendatar.
 */
const NavigasiSoalEditor = ({ pertanyaan, aktif, onPilih, onInfo, onTambah, onSimpan, menyimpan, labelSimpan }) => {
  const lengkap = pertanyaan.filter((p) => statusSoal(p) === 'lengkap').length

  return (
    <nav aria-label="Navigasi soal" className="rounded-2xl border-2 border-tinta bg-white p-3 shadow-[0_4px_0_0_var(--tinta)] lg:p-4">
      <div className="hidden lg:block">
        <h2 className="text-lg font-extrabold">Navigasi soal</h2>
        <p className="mt-0.5 text-sm text-lembut" aria-live="polite">
          {lengkap} dari {pertanyaan.length} soal lengkap
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:mt-4 lg:grid lg:grid-cols-4 lg:gap-2 lg:overflow-visible lg:pb-0">
        <button
          type="button"
          onClick={onInfo}
          title="Informasi dasar"
          aria-label="Ke informasi dasar"
          className="flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-biru bg-biru-muda px-3 text-biru-tua hover:bg-biru hover:text-white lg:col-span-4 lg:gap-2 lg:text-sm lg:font-bold"
        >
          <Info size={16} />
          <span className="hidden lg:inline">Informasi dasar</span>
        </button>

        {pertanyaan.map((p, i) => {
          const status = statusSoal(p)
          return (
            <button
              key={p.kunci}
              type="button"
              onClick={() => onPilih(p.kunci)}
              aria-label={`Pertanyaan ${i + 1}, ${LABEL[status]}`}
              aria-current={aktif === p.kunci ? 'step' : undefined}
              className={`flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 font-display text-sm font-bold transition-colors ${GAYA[status]} ${
                aktif === p.kunci ? 'outline outline-[3px] outline-offset-2 outline-biru' : ''
              }`}
            >
              {i + 1}
            </button>
          )
        })}

        <button
          type="button"
          onClick={onTambah}
          aria-label="Tambah pertanyaan"
          title="Tambah pertanyaan"
          className="flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-tinta text-tinta hover:bg-pensil/40"
        >
          <Plus size={18} />
        </button>
      </div>

      <ul className="mt-4 hidden space-y-1.5 text-sm text-lembut lg:block">
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-tinta bg-benar" /> Lengkap</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-tinta bg-pensil" /> Belum lengkap</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-garis bg-white" /> Masih kosong</li>
      </ul>

      <button
        type="button"
        onClick={onSimpan}
        disabled={menyimpan}
        className="cap mt-4 hidden w-full cursor-pointer items-center justify-center rounded-xl border-2 border-tinta bg-biru px-4 py-2.5 text-sm font-semibold text-white disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 lg:inline-flex"
      >
        {menyimpan ? 'Menyimpan...' : labelSimpan}
      </button>
    </nav>
  )
}

export default NavigasiSoalEditor
