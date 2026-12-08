"use client";

import Button from "@/components/Button";
import FormKuis from "@/components/FormKuis";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { simpanKuis } from "@/libs/simpanKuis";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import Auth from "@/components/Auth";
import Loading from "@/app/loading";

const Page = () => {
  const router = useRouter();
  const { user, nama, loading: loadingAuth } = useAuth();
  const [menyimpan, setMenyimpan] = useState(false);

  const handleSimpan = async ({ informasi, soal }) => {
    setMenyimpan(true);
    try {
      const kuisId = await simpanKuis({ pembuat: { uid: user.uid, nama }, informasi, soal });
      toast.success("Kuis berhasil disimpan");
      router.push(`/main-kuis/${kuisId}`);
    } catch (err) {
      toast.error(err?.message || "Terjadi kesalahan");
    } finally {
      setMenyimpan(false);
    }
  };

  if (loadingAuth) return <Loading />;

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-extrabold">Masuk untuk membuat kuis</h1>
        <p className="mt-2 text-lembut">
          Kuis yang kamu buat terhubung ke akunmu, sehingga hanya kamu yang bisa menjadi host multiplayer.
        </p>
        <div className="mt-6">
          <Auth />
        </div>
      </div>
    );
  }

  return (
    <FormKuis
      onSimpan={handleSimpan}
      menyimpan={menyimpan}
      labelSimpan="Simpan kuis"
      header={
        <>
          <Link href="/" className="inline-block">
            <Button variant="ghost">
              <ArrowLeft size={16} /> Kembali
            </Button>
          </Link>

          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Buat <span className="stabilo">kuis baru</span></h1>
          <p className="mt-2 text-lembut">
            Tulis soal satu per satu, atau impor sekaligus dari JSON. Minimal 3 pertanyaan.
          </p>
        </>
      }
    />
  );
};

export default Page;
