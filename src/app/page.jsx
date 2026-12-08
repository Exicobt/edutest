"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { collection, doc, getDoc, getDocs, getFirestore, query, where } from "firebase/firestore"
import { Plus } from "lucide-react"
import { Brain, Clock, Hash, Lightning, Trophy, UserCircle } from "@phosphor-icons/react/dist/ssr"
import toast from "react-hot-toast"
import Button from "@/components/Button"
import LembarJawaban from "@/components/LembarJawaban"
import Pita from "@/components/Pita"
import IkonKategori, { gayaKategori } from "@/components/IkonKategori"
import { app } from "@/libs/firebase"
import { formatDurasi } from "@/libs/format"

const PANJANG_KODE = 6

const LANGKAH = [
  {
    no: 1,
    judul: "Masukkan kode",
    isi: "Dapatkan kode ruang dari host, ketik di kolom di atas, lalu tekan Gabung.",
    warna: "bg-biru text-white",
    Ikon: Hash,
  },
  {
    no: 2,
    judul: "Jawab secepatnya",
    isi: "Makin cepat dan beruntun jawabanmu benar, makin besar poinnya.",
    warna: "bg-pensil text-tinta",
    Ikon: Lightning,
  },
  {
    no: 3,
    judul: "Naik podium",
    isi: "Pantau papan skor tiap soal dan rebut posisi juara di akhir permainan.",
    warna: "bg-salah text-white",
    Ikon: Trophy,
  },
]

export default function Home() {
  const [kuis, setKuis] = useState([])
  const [loading, setLoading] = useState(true)
  const [kode, setKode] = useState("")
  const [fokus, setFokus] = useState(false)
  const [mencari, setMencari] = useState(false)
  const inputRef = useRef(null)
  const router = useRouter()

  const handleIdKuis = async () => {
    if (kode.length < PANJANG_KODE) {
      toast.error(`Kode kuis terdiri dari ${PANJANG_KODE} karakter`)
      inputRef.current?.focus()
      return
    }

    setMencari(true)
    try {
      const db = getFirestore(app)
      const kodeKecil = kode.toLowerCase()

      // Kode ruang multiplayer didahulukan, lalu kode kuis private
      const ruang = await getDoc(doc(db, "ruang", kodeKecil))
      if (ruang.exists() && ruang.data().status !== "selesai") {
        router.push(`/ruang/${kodeKecil}`)
        return
      }

      const q = query(collection(db, "quis"), where("kode", "==", kodeKecil))
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        toast.error("Tidak ada ruang atau kuis dengan kode itu")
        return
      }

      router.push(`/main-kuis/${snapshot.docs[0].id}`)
    } catch (err) {
      console.error("Error finding quiz:", err)
      toast.error("Gagal mencari kuis. Coba lagi.")
    } finally {
      setMencari(false)
    }
  }

  useEffect(() => {
    const fetchKuis = async () => {
      try {
        const db = getFirestore(app)
        const q = query(collection(db, "quis"), where("tipe", "==", "publik"))
        const snapshot = await getDocs(q)
        setKuis(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      } catch (err) {
        console.error("Error fetching quizzes:", err)
        toast.error("Gagal memuat daftar kuis")
      } finally {
        setLoading(false)
      }
    }

    fetchKuis()
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
      <section
        aria-labelledby="judul-hero"
        className="grid items-center gap-12 lg:grid-cols-[1.25fr_0.75fr]"
      >
        <div>
          <div className="flex flex-wrap gap-2" aria-hidden>
            <span className="stiker -rotate-3 bg-pensil">Gratis</span>
            <span className="stiker rotate-2 bg-biru text-white">Multiplayer</span>
            <span className="stiker -rotate-1 bg-merah-muda text-white">Real-time</span>
          </div>

          <h1 id="judul-hero" className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Punya kode? <span className="stabilo">Masukkan di sini.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-lembut">
            Gabung ruang multiplayer atau kuis dari gurumu, atau pilih salah satu kuis publik di bawah.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleIdKuis()
            }}
            className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center"
          >
            <div className="relative flex gap-2 sm:gap-3" onClick={() => inputRef.current?.focus()}>
              {Array.from({ length: PANJANG_KODE }).map((_, i) => {
                const aktif =
                  fokus && (i === kode.length || (i === PANJANG_KODE - 1 && kode.length === PANJANG_KODE))
                return (
                  <div
                    key={`${i}-${kode[i] ?? ""}`}
                    aria-hidden
                    className={`flex h-14 w-11 items-center justify-center rounded-xl border-2 font-display text-2xl font-extrabold uppercase shadow-[0_3px_0_0_var(--tinta)] sm:h-16 sm:w-14 sm:text-3xl ${
                      aktif ? "border-biru bg-biru-muda ring-4 ring-biru-muda" : "border-tinta bg-white"
                    } ${kode[i] ? "hero-gelembung !bg-pensil" : ""}`}
                  >
                    {kode[i] ?? ""}
                  </div>
                )
              })}
              <input
                ref={inputRef}
                value={kode}
                onChange={(e) =>
                  setKode(e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, PANJANG_KODE))
                }
                onFocus={() => setFokus(true)}
                onBlur={() => setFokus(false)}
                aria-label="Kode ruang atau kuis, 6 karakter"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                inputMode="text"
                className="absolute inset-0 h-full w-full cursor-text opacity-0"
              />
            </div>

            <Button type="submit" variant="secondary" size="lg" disabled={mencari}>
              {mencari ? "Mencari..." : "Gabung"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-lembut">
            Ingin membuat kuis sendiri?{" "}
            <Link href="/buat-kuis" className="font-bold text-biru underline underline-offset-4">
              Buat kuis baru
            </Link>
          </p>
        </div>

        <LembarJawaban className="hidden lg:block" />
      </section>

      <Pita />

      <section aria-labelledby="judul-cara">
        <h2 id="judul-cara" className="text-2xl font-extrabold sm:text-3xl">
          Main dalam <span className="stabilo">3 langkah</span>
        </h2>
        <ol className="mt-6 grid gap-5 sm:grid-cols-3">
          {LANGKAH.map(({ no, judul, isi, warna, Ikon }) => (
            <li
              key={no}
              className="goyang-hover rounded-3xl border-2 border-tinta bg-white p-6 shadow-[0_4px_0_0_var(--tinta)]"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-tinta ${warna}`}
                >
                  <Ikon size={26} weight="bold" aria-hidden />
                </span>
                <span className="font-display text-5xl font-extrabold text-black/10">{no}</span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold">{judul}</h3>
              <p className="mt-1 text-sm text-lembut">{isi}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="judul-publik" className="mt-20">
        <div className="flex items-end justify-between border-b-2 border-tinta pb-3">
          <h2 id="judul-publik" className="text-2xl font-extrabold sm:text-3xl">
            Kuis <span className="stabilo">publik</span>
          </h2>
          {!loading && <span className="stiker bg-white">{kuis.length} kuis</span>}
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-black/5" />
            ))}
          </div>
        ) : kuis.length === 0 ? (
          <div className="mt-6 rounded-3xl border-2 border-dashed border-tinta bg-white p-10 text-center">
            <p className="font-extrabold">Belum ada kuis publik.</p>
            <p className="mt-1 text-sm text-lembut">Jadilah yang pertama membuat satu.</p>
            <Link href="/buat-kuis" className="mt-4 inline-block">
              <Button variant="success">
                <Plus size={16} /> Buat kuis
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {kuis.map((quiz) => {
              const { warna } = gayaKategori(quiz.kategori)
              return (
                <li key={quiz.id} className="goyang-hover rounded-3xl">
                  <Link
                    href={`/main-kuis/${quiz.id}`}
                    className="relative block h-full overflow-hidden rounded-3xl border-2 border-tinta bg-white shadow-[0_4px_0_0_var(--tinta)]"
                  >
                    <div style={{ background: warna }} className="h-3 border-b-2 border-tinta" />
                    <div className="flex items-start gap-4 p-5">
                      <IkonKategori kategori={quiz.kategori} />
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug">{quiz.judul}</h3>
                        <span
                          style={{ background: warna }}
                          className="mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-extrabold text-white"
                        >
                          {quiz.kategori}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-5 border-t-2 border-dashed border-garis px-5 py-3 text-sm font-semibold text-lembut">
                      <span className="flex items-center gap-1.5">
                        <Brain size={16} /> {quiz.pertanyaan?.length ?? 0} pertanyaan
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={16} /> {formatDurasi(quiz.waktu)}
                      </span>
                      {quiz.pembuatNama && (
                        <span className="ml-auto flex min-w-0 items-center gap-1.5">
                          <UserCircle size={16} className="shrink-0" />
                          <span className="truncate">{quiz.pembuatNama}</span>
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
