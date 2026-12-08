import { collection, doc, getDocs, getFirestore, query, where, writeBatch } from 'firebase/firestore'
import { app } from './firebase'

const db = getFirestore(app)

/**
 * Menyimpan hasil edit kuis yang sudah ada.
 *
 * - Dokumen kuis diperbarui tanpa menyentuh pembuat dan tanggal pembuatan.
 * - Gambar soal (subkoleksi quis/{id}/gambar) hanya ditulis bila isinya berubah, dan gambar
 *   yang tidak dipakai lagi dihapus. gambarLama adalah peta { g0: dataUrl, ... } saat kuis dimuat.
 * - Ruang multiplayer: selama ada permainan berlangsung, edit ditolak karena soal dibaca langsung
 *   dari kuis. Ruang yang masih di lobi ikut diperbarui jumlah soal dan judulnya.
 */
export const perbaruiKuis = async ({ id, informasi, soal, gambarLama = {} }) => {
  const ruangSnap = await getDocs(query(collection(db, 'ruang'), where('kuisId', '==', id)))
  const ruangAktif = ruangSnap.docs.filter((d) => d.data().status !== 'selesai')

  const berlangsung = ruangAktif.find((d) => d.data().status === 'main')
  if (berlangsung) {
    throw new Error(`Kuis sedang dimainkan di ruang ${berlangsung.id.toUpperCase()}. Selesaikan permainannya dulu sebelum mengedit.`)
  }

  const batch = writeBatch(db)
  const kuisRef = doc(db, 'quis', id)

  const pertanyaan = soal.map((s, i) => ({
    soal: s.soal,
    benar: s.benar,
    salah: s.salah,
    ...(s.gambar ? { gambar: `g${i}` } : {}),
  }))

  batch.update(kuisRef, {
    judul: informasi.judul,
    deskripsi: informasi.deskripsi,
    kategori: informasi.kategori,
    waktu: informasi.waktu,
    tipe: informasi.tipe,
    kode: informasi.kode,
    pertanyaan,
    diperbarui: new Date(),
  })

  const idBaru = new Set()
  soal.forEach((s, i) => {
    if (!s.gambar) return
    const gid = `g${i}`
    idBaru.add(gid)
    if (gambarLama[gid] !== s.gambar) batch.set(doc(db, 'quis', id, 'gambar', gid), { data: s.gambar })
  })
  Object.keys(gambarLama).forEach((gid) => {
    if (!idBaru.has(gid)) batch.delete(doc(db, 'quis', id, 'gambar', gid))
  })

  ruangAktif.forEach((d) => {
    batch.update(d.ref, { judul: informasi.judul, total: soal.length })
  })

  await batch.commit()
}
