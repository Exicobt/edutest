'use client'

import Podium, { hitungJedaPodium } from "./Podium"
import Papan from "./Papan"
import { urutkanPemain } from "@/libs/ruang"

/** Akhir permainan: podium juara 1-3, lalu peringkat 4 sampai pemain terakhir. */
const HasilAkhir = ({ pemain, uid }) => {
  const total = urutkanPemain(pemain).length
  const jeda = hitungJedaPodium(total)

  return (
    <>
      <Podium pemain={pemain} />

      {total > 3 && (
        <section aria-labelledby="peringkat-lain" className="mt-14">
          <h2
            id="peringkat-lain"
            style={{ animationDelay: `${jeda}s` }}
            className="masuk-kiri mb-4 border-b-2 border-tinta pb-3 text-2xl font-bold"
          >
            Peringkat 4{total > 4 ? ` sampai ${total}` : ""}
          </h2>
          <Papan pemain={pemain} uid={uid} lewati={3} jeda={jeda} />
        </section>
      )}
    </>
  )
}

export default HasilAkhir
