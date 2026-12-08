"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Button from "@/components/Button";
import Auth from "@/components/Auth";
import FormKuis from "@/components/FormKuis";
import Loading from "@/app/loading";
import { useAuth } from "@/components/AuthProvider";
import { ambilGambarKuis, ambilKuis } from "@/libs/ambilKuis";
import { perbaruiKuis } from "@/libs/perbaruiKuis";
import { dariSoalTersimpan } from "@/libs/soalEditor";

const Pesan = ({ judul, isi, children }) => (
  <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
    <h1 className="text-2xl font-bold">{judul}</h1>
    <p className="mt-2 text-lembut">{isi}</p>
    <div className="mt-6">{children}</div>
  </div>
);

const Page = () => {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: loadingAuth } = useAuth();
  const [data, setData] = useState(null); // { kuis, gambar }
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    if (!id) return;
    let batal = false;
    (async () => {
      try {
        const [kuis, gambar] = await Promise.all([ambilKuis(id), ambilGambarKuis(id)]);
        if (!batal) setData(kuis ? { kuis, gambar } : null);
      } catch {
        if (!batal) toast.error("Gagal memuat kuis");
      } finally {
        if (!batal) setMemuat(false);
      }
    })();
    return () => {
      batal = true;
    };
  }, [id]);

  if (loadingAuth || memuat) return <Loading />;

  if (!data) {
    return (
      <Pesan judul="Kuis tidak ditemukan" isi="Kuis ini mungkin sudah dihapus atau tautannya salah.">
        <Link href="/"><Button variant="secondary" size="md">Kembali ke beranda</Button></Link>
      </Pesan>
    );
  }

  if (!user) {
    return (
      <Pesan judul="Masuk untuk mengedit kuis" isi="Hanya pembuat kuis yang bisa mengubah soalnya.">
        <Auth />
      </Pesan>
    );
  }

  const { kuis, gambar } = data;

  if (kuis.pembuat !== user.uid) {
    return (
      <Pesan judul="Kamu tidak bisa mengedit kuis ini" isi="Hanya pembuat kuis yang bisa mengubah soalnya.">
        <Link href={`/main-kuis/${id}`}><Button variant="secondary" size="md">Kembali ke kuis</Button></Link>
      </Pesan>
    );
  }

  const awal = {
    judul: kuis.judul ?? "",
    deskripsi: kuis.deskripsi ?? "",
    kategori: kuis.kategori ?? "",
    waktu: kuis.waktu ?? 0,
    tipe: kuis.tipe ?? "publik",
    kode: kuis.kode ?? "",
    soal: (kuis.pertanyaan ?? []).map((s) => dariSoalTersimpan(s, s.gambar ? gambar[s.gambar] ?? null : null)),
  };

  const handleSimpan = async ({ informasi, soal }) => {
    setMenyimpan(true);
    try {
      await perbaruiKuis({ id, informasi, soal, gambarLama: gambar });
      toast.success("Perubahan disimpan");
      router.push(`/main-kuis/${id}`);
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "Gagal menyimpan perubahan");
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <FormKuis
      awal={awal}
      onSimpan={handleSimpan}
      menyimpan={menyimpan}
      labelSimpan="Simpan perubahan"
      header={
        <>
          <Link href={`/main-kuis/${id}`} className="inline-block">
            <Button variant="ghost">
              <ArrowLeft size={16} /> Batal
            </Button>
          </Link>

          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Edit <span className="stabilo">kuis</span></h1>
          <p className="mt-2 text-lembut">
            Ubah informasi, ubah atau hapus soal, atau tambah soal baru. Perubahan baru berlaku setelah kamu menekan simpan.
          </p>
        </>
      }
    />
  );
};

export default Page;
