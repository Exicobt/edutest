'use client'

import { Check, ChevronDown, PencilLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import IkonKategori from '@/components/IkonKategori'
import { adalahKategoriBawaan, KATEGORI as options, PANJANG_MAKS_KATEGORI } from '@/libs/kategori'

const Select = ({ onChange, value = null }) => {
  const [terbuka, setTerbuka] = useState(false)
  // Mode kustom: pembuat kuis mengetik nama kategori sendiri. Otomatis aktif bila nilai awal
  // (misalnya dari impor JSON atau kuis yang sedang diedit) bukan kategori bawaan.
  const [modeKustom, setModeKustom] = useState(false)
  const ref = useRef(null)
  const inputKustomRef = useRef(null)

  const teks = value || ''
  const kustom = modeKustom || (teks !== '' && !adalahKategoriBawaan(teks))
  const dipilih = !kustom && teks ? teks : null

  useEffect(() => {
    if (!terbuka) return
    const klikLuar = (e) => ref.current && !ref.current.contains(e.target) && setTerbuka(false)
    const esc = (e) => e.key === 'Escape' && setTerbuka(false)
    document.addEventListener('mousedown', klikLuar)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', klikLuar)
      document.removeEventListener('keydown', esc)
    }
  }, [terbuka])

  const pilih = (option) => {
    setTerbuka(false)
    setModeKustom(false)
    onChange && onChange(option)
  }

  const pilihKustom = () => {
    setTerbuka(false)
    // Bila sebelumnya memilih kategori bawaan, kolom dikosongkan agar pembuat langsung mengetik
    if (adalahKategoriBawaan(teks)) onChange && onChange('')
    setModeKustom(true)
    setTimeout(() => inputKustomRef.current?.focus(), 0)
  }

  const labelTombol = kustom ? 'Kategori lain (ketik sendiri)' : dipilih

  return (
    <div className="relative w-full" ref={ref}>
      <span id="label-kategori" className="mb-2 block font-semibold">Kategori</span>

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={terbuka}
        aria-labelledby="label-kategori"
        onClick={() => setTerbuka((t) => !t)}
        className="input flex cursor-pointer items-center justify-between gap-3 text-left"
      >
        <span className={`flex min-w-0 items-center gap-2.5 ${labelTombol ? '' : 'text-[#98a1b3]'}`}>
          {dipilih && <IkonKategori kategori={dipilih} ukuran={24} />}
          {kustom && <PencilLine size={18} className="shrink-0" />}
          <span className="truncate">{labelTombol ?? 'Pilih kategori'}</span>
        </span>
        <ChevronDown size={18} className={`shrink-0 transition-transform duration-200 ${terbuka ? 'rotate-180' : ''}`} />
      </button>

      {terbuka && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border-2 border-tinta bg-white py-1 shadow-[0_4px_0_0_var(--tinta)]"
        >
          {options.map((option) => (
            <li
              key={option}
              role="option"
              aria-selected={dipilih === option}
              onClick={() => pilih(option)}
              className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2 hover:bg-biru-muda ${
                dipilih === option ? 'bg-biru-muda font-semibold text-biru-tua' : ''
              }`}
            >
              <span className="flex items-center gap-2.5">
                <IkonKategori kategori={option} ukuran={26} />
                {option}
              </span>
              {dipilih === option && <Check size={16} />}
            </li>
          ))}

          <li
            role="option"
            aria-selected={kustom}
            onClick={pilihKustom}
            className={`mt-1 flex cursor-pointer items-center justify-between gap-3 border-t-2 border-dashed border-garis px-4 py-3 font-semibold hover:bg-pensil/30 ${
              kustom ? 'bg-pensil/30' : ''
            }`}
          >
            <span className="flex items-center gap-2.5">
              <PencilLine size={18} />
              Kategori lain (ketik sendiri)
            </span>
            {kustom && <Check size={16} />}
          </li>
        </ul>
      )}

      {kustom && (
        <div className="mt-3">
          <label htmlFor="kategori-kustom" className="mb-2 block text-sm font-semibold">Nama kategori</label>
          <div className="flex items-center gap-3">
            <input
              id="kategori-kustom"
              ref={inputKustomRef}
              value={teks}
              onChange={(e) => onChange && onChange(e.target.value.slice(0, PANJANG_MAKS_KATEGORI))}
              type="text"
              autoComplete="off"
              maxLength={PANJANG_MAKS_KATEGORI}
              placeholder="Contoh: Astronomi, Sastra Jawa, Fiqih"
              className="input"
            />
            {teks.trim() && <IkonKategori kategori={teks.trim()} ukuran={40} />}
          </div>
          <p className="mt-1.5 text-sm text-lembut">
            {teks.trim().length}/{PANJANG_MAKS_KATEGORI} karakter. Kategori ini hanya berlaku untuk kuis ini.
          </p>
        </div>
      )}
    </div>
  )
}

export default Select
