"use client";

import Button from "@/components/Button";
import Select from "@/components/Select";
import SoalBaru from "@/components/SoalBaru";
import ImporJson from "@/components/ImporJson";
import NavigasiSoalEditor from "@/components/NavigasiSoalEditor";
import { Copy, Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { normalisasiKategori, PANJANG_MIN_KATEGORI } from "@/libs/kategori";
import { buatSoal, galatSoal, generateKode, idKartuSoal, soalKosong } from "@/libs/soalEditor";

const OpsiTipe = ({ nilai, tipe, onPilih, judul, deskripsi }) => (
  <label
    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${
      tipe === nilai ? "border-tinta bg-biru-muda" : "border-garis bg-white hover:border-[#b9c1d1]"
    }`}
  >
    <input
      type="radio"
      name="tipe"
      value={nilai}
      checked={tipe === nilai}
      onChange={() => onPilih(nilai)}
      className="peer sr-only"
    />
    <span
      className={`gelembung mt-0.5 !h-6 !w-6 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-biru ${
        tipe === nilai ? "gelembung-terisi" : ""
      }`}
    />
    <span>
      <span className="block font-bold">{judul}</span>
      <span className="block text-sm text-lembut">{deskripsi}</span>
    </span>
  </label>
);

/**
 * Form kuis yang dipakai untuk membuat maupun mengedit kuis, lengkap dengan navigasi soal di kiri.
 *
 * awal      : { judul, deskripsi, kategori, waktu, tipe, kode, soal: [bentuk editor] } (opsional)
 * onSimpan  : async ({ informasi, soal }) dipanggil setelah semua isian lolos validasi
 * menyimpan : true selama penyimpanan berjalan
 */
const FormKuis = ({ awal, onSimpan, menyimpan, labelSimpan = "Simpan kuis", header }) => {
  const [pertanyaan, setPertanyaan] = useState(() =>
    awal?.soal?.length ? awal.soal : [buatSoal(), buatSoal(), buatSoal()]
  );
  const [judul, setJudul] = useState(awal?.judul ?? "");
  const [deskripsi, setDeskripsi] = useState(awal?.deskripsi ?? "");
  const [kategori, setKategori] = useState(awal?.kategori ?? "");
  const [waktu, setWaktu] = useState(awal?.waktu ?? 0);
  const [tipe, setTipe] = useState(awal?.tipe ?? "publik");
  const [kodeSoal, setKodeSoal] = useState(awal?.kode ?? "");
  // Kode lama dipertahankan bila tipe dibolak-balik saat mengedit, supaya kode yang sudah dibagikan tidak berubah
  const [kodeAsli] = useState(awal?.kode ?? "");
  const [aktif, setAktif] = useState(null);

  const ubahSoal = (kunci, perubahan) =>
    setPertanyaan((prev) => prev.map((p) => (p.kunci === kunci ? { ...p, ...perubahan } : p)));

  const lompatKeSoal = (kunci, { fokus = true } = {}) => {
    setAktif(kunci);
    document.getElementById(idKartuSoal(kunci))?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (fokus) setTimeout(() => document.getElementById(`soal-${kunci}`)?.focus({ preventScroll: true }), 350);
  };

  const tambahPertanyaan = () => {
    const baru = buatSoal();
    setPertanyaan((prev) => [...prev, baru]);
    setTimeout(() => lompatKeSoal(baru.kunci), 50);
  };

  const aturTipe = (value) => {
    setTipe(value);
    setKodeSoal(value === "private" ? kodeSoal || kodeAsli || generateKode() : "");
  };

  const hapusSoal = (index) => {
    if (pertanyaan.length < 4) {
      toast.error("Kuis minimal memiliki 3 pertanyaan");
      return;
    }
    setPertanyaan(pertanyaan.filter((_, i) => i !== index));
  };

  const salinKode = async () => {
    try {
      await navigator.clipboard.writeText(kodeSoal);
      toast.success("Kode disalin");
    } catch {
      toast.error("Kode gagal disalin");
    }
  };

  // Soal yang sedang terlihat di layar ditandai di navigasi kiri
  const daftarKunci = pertanyaan.map((p) => p.kunci).join(",");
  useEffect(() => {
    const elemen = daftarKunci
      .split(",")
      .map((k) => document.getElementById(idKartuSoal(k)))
      .filter(Boolean);
    if (elemen.length === 0) return;
    const pengamat = new IntersectionObserver(
      (entri) => {
        const terlihat = entri.filter((e) => e.isIntersecting);
        if (terlihat.length) setAktif(Number(terlihat[0].target.dataset.kunci));
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    elemen.forEach((el) => pengamat.observe(el));
    return () => pengamat.disconnect();
  }, [daftarKunci]);

  /** Menerapkan hasil impor JSON ke form. Mengembalikan true bila diterapkan. */
  const terapkanImpor = async (hasil) => {
    const adaIsi = pertanyaan.some((p) => !soalKosong(p));
    let mode = "ganti";

    if (adaIsi) {
      const jawab = await Swal.fire({
        title: "Sudah ada soal di form",
        text: `Ada ${hasil.soal.length} soal dari JSON. Tambahkan ke soal yang ada, atau ganti semuanya?`,
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Tambahkan",
        denyButtonText: "Ganti semua",
        cancelButtonText: "Batal",
        confirmButtonColor: "#2b3fd6",
        denyButtonColor: "#e5484d",
        cancelButtonColor: "#5b6478",
      });
      if (jawab.isDismissed) return false;
      mode = jawab.isConfirmed ? "tambah" : "ganti";
    }

    const baru = hasil.soal.map((s) => buatSoal({ soal: s.soal, pilihan: [s.benar, ...s.salah], benarIndex: 0 }));
    setPertanyaan((prev) => {
      const hasilAkhir = mode === "ganti" ? baru : [...prev.filter((p) => !soalKosong(p)), ...baru];
      // Selalu sediakan minimal 3 kotak soal
      while (hasilAkhir.length < 3) hasilAkhir.push(buatSoal());
      return hasilAkhir;
    });

    // Informasi kuis: saat "ganti" semuanya ditimpa, saat "tambah" hanya mengisi kolom yang masih kosong
    const timpa = mode === "ganti";
    const { info } = hasil;
    if (info.judul && (timpa || !judul.trim())) setJudul(info.judul);
    if (info.deskripsi && (timpa || !deskripsi.trim())) setDeskripsi(info.deskripsi);
    if (info.kategori && (timpa || !kategori.trim())) setKategori(info.kategori);
    if (info.waktu && (timpa || !waktu)) setWaktu(info.waktu);
    if (info.tipe && (timpa || tipe === "publik")) aturTipe(info.tipe);

    toast.success(`${hasil.soal.length} soal berhasil diimpor`);
    setTimeout(() => document.getElementById("daftar-soal")?.scrollIntoView({ behavior: "smooth" }), 100);
    return true;
  };

  const handleSimpan = async () => {
    const kategoriBersih = normalisasiKategori(kategori);

    if (judul.trim() === "" || deskripsi.trim() === "" || waktu === 0) {
      toast.error("Mohon isi semua data!");
      return;
    }
    if (kategoriBersih.length < PANJANG_MIN_KATEGORI) {
      toast.error(kategoriBersih ? "Nama kategori terlalu pendek" : "Pilih atau ketik kategori kuis");
      document.getElementById("info-dasar")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (pertanyaan.length < 3) {
      toast.error("Kuis minimal memiliki 3 pertanyaan");
      return;
    }

    const soal = [];
    for (let i = 0; i < pertanyaan.length; i++) {
      const p = pertanyaan[i];
      const galat = galatSoal(p);
      if (galat) {
        toast.error(`Pertanyaan ${i + 1}: ${galat}`);
        lompatKeSoal(p.kunci, { fokus: false });
        return;
      }
      const teks = p.pilihan.map((x) => x.trim());
      soal.push({
        soal: p.soal.trim(),
        benar: teks[p.benarIndex],
        salah: teks.filter((_, k) => k !== p.benarIndex),
        gambar: p.gambar,
      });
    }

    const finalKode = tipe === "private" ? kodeSoal || kodeAsli || generateKode() : "";
    if (tipe === "private" && !kodeSoal) setKodeSoal(finalKode);

    await onSimpan({
      informasi: {
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        waktu,
        kategori: kategoriBersih,
        tipe,
        kode: finalKode,
      },
      soal,
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      {header}

      <div className="mt-8 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="sticky top-[4.75rem] z-30 -mx-1 self-start px-1 pb-1 lg:top-24">
          <NavigasiSoalEditor
            pertanyaan={pertanyaan}
            aktif={aktif}
            onPilih={lompatKeSoal}
            onInfo={() => document.getElementById("info-dasar")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            onTambah={tambahPertanyaan}
            onSimpan={handleSimpan}
            menyimpan={menyimpan}
            labelSimpan={labelSimpan}
          />
        </aside>

        <div className="min-w-0">
          <ImporJson onImpor={terapkanImpor} />

          <form onSubmit={(e) => e.preventDefault()} className="mt-10 space-y-10">
            <section aria-labelledby="info-dasar" className="scroll-mt-28 rounded-3xl border-2 border-tinta bg-white p-6 sm:p-8">
              <h2 id="info-dasar" className="text-xl font-bold">Informasi dasar</h2>

              <div className="mt-6 space-y-6">
                <div>
                  <label htmlFor="judul" className="mb-2 block font-semibold">Judul kuis</label>
                  <input
                    id="judul"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    type="text"
                    autoComplete="off"
                    maxLength={100}
                    placeholder="Contoh: Perkalian dasar kelas 4"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="deskripsi" className="mb-2 block font-semibold">Deskripsi</label>
                  <textarea
                    id="deskripsi"
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    placeholder="Jelaskan kuis ini dalam satu atau dua kalimat"
                    rows={3}
                    maxLength={500}
                    className="input"
                  />
                </div>

                <Select value={kategori} onChange={setKategori} />

                <div>
                  <label htmlFor="waktu" className="mb-2 block font-semibold">Waktu pengerjaan</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="waktu"
                      value={waktu === 0 ? "" : waktu}
                      onChange={(e) => setWaktu(Number(e.target.value) || 0)}
                      type="number"
                      min={1}
                      placeholder="60"
                      className="input !w-32"
                    />
                    <span className="text-lembut">detik</span>
                  </div>
                </div>

                <fieldset>
                  <legend className="mb-2 font-semibold">Tipe akses</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <OpsiTipe nilai="publik" tipe={tipe} onPilih={aturTipe} judul="Publik" deskripsi="Tampil di beranda, siapa saja bisa main." />
                    <OpsiTipe nilai="private" tipe={tipe} onPilih={aturTipe} judul="Private" deskripsi="Hanya bisa dimainkan lewat kode." />
                  </div>

                  {tipe === "private" && kodeSoal && (
                    <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border-2 border-dashed border-tinta bg-pensil/30 px-4 py-3">
                      <div>
                        <div className="text-sm text-lembut">Kode akses</div>
                        <div className="font-display text-2xl font-extrabold tracking-widest uppercase">{kodeSoal}</div>
                      </div>
                      <Button onClick={salinKode}>
                        <Copy size={16} /> Salin
                      </Button>
                    </div>
                  )}
                </fieldset>
              </div>
            </section>

            <section aria-labelledby="daftar-soal">
              <h2 id="daftar-soal" className="text-xl font-bold">Pertanyaan ({pertanyaan.length})</h2>

              {pertanyaan.map((p, index) => (
                <SoalBaru
                  key={p.kunci}
                  nomorSoal={index + 1}
                  data={p}
                  onUbah={(perubahan) => ubahSoal(p.kunci, perubahan)}
                  onDelete={() => hapusSoal(index)}
                />
              ))}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button onClick={tambahPertanyaan} variant="primary" size="md">
                  <Plus size={18} /> Tambah pertanyaan
                </Button>

                <Button onClick={handleSimpan} variant="secondary" size="md" disabled={menyimpan}>
                  {menyimpan ? "Menyimpan..." : labelSimpan}
                </Button>
              </div>
            </section>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FormKuis;
