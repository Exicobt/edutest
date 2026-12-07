'use client'

import { useEffect, useState } from "react"

const WARNA = ["#ffc93c", "#2b3fd6", "#e5484d", "#1e9e6a", "#8b5cf6", "#ff6fb5"]

/** Hujan konfeti layar penuh. Dibuat setelah mount agar acak tidak bentrok dengan render server. */
const Konfeti = ({ jumlah = 70, mulaiDetik = 0 }) => {
  const [butir, setButir] = useState([])

  useEffect(() => {
    setButir(
      Array.from({ length: jumlah }, (_, i) => ({
        kiri: Math.random() * 100,
        tunda: mulaiDetik + Math.random() * 1.6,
        durasi: 3 + Math.random() * 2.5,
        lebar: 7 + Math.random() * 7,
        warna: WARNA[i % WARNA.length],
        bulat: i % 3 === 0,
      }))
    )
  }, [jumlah, mulaiDetik])

  return (
    <div className="konfeti" aria-hidden>
      {butir.map((b, i) => (
        <span
          key={i}
          className="konfeti-butir"
          style={{
            left: `${b.kiri}%`,
            width: b.lebar,
            height: b.bulat ? b.lebar : b.lebar * 1.7,
            background: b.warna,
            borderRadius: b.bulat ? "9999px" : "2px",
            "--d": `${b.durasi}s`,
            "--w": `${b.tunda}s`,
          }}
        />
      ))}
    </div>
  )
}

export default Konfeti
