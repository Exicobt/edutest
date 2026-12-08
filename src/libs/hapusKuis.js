import { collection, deleteDoc, doc, getDocs, getFirestore, query, where, writeBatch } from 'firebase/firestore'
import { app } from './firebase'

const db = getFirestore(app)

/**
 * Menghapus kuis beserta gambar soalnya. Hanya pembuat yang diizinkan (aturan Firestore).
 * Ditolak bila masih ada ruang multiplayer yang belum selesai.
 *
 * Gambar dihapus lebih dulu: aturan subkoleksi gambar memeriksa dokumen kuis induknya,
 * jadi dokumen kuis harus masih ada saat gambar dihapus.
 */
export const hapusKuis = async (id) => {
  const ruang = await getDocs(query(collection(db, 'ruang'), where('kuisId', '==', id)))
  const aktif = ruang.docs.find((d) => d.data().status !== 'selesai')
  if (aktif) {
    throw new Error(`Kuis masih dipakai di ruang ${aktif.id.toUpperCase()}. Selesaikan atau tutup ruangnya dulu.`)
  }

  const gambar = await getDocs(collection(db, 'quis', id, 'gambar'))
  for (let i = 0; i < gambar.docs.length; i += 400) {
    const batch = writeBatch(db)
    gambar.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }

  await deleteDoc(doc(db, 'quis', id))
}
