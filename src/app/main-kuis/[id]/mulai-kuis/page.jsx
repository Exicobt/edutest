"use client";

import Loading from "@/app/loading";
import Button from "@/components/Button";
import { ambilKuis, ambilGambarKuis } from "@/libs/ambilKuis";
import GambarSoal from "@/components/GambarSoal";
import SuasanaKompetisi from "@/components/SuasanaKompetisi";
import { hitungIntensitas, labelTingkat } from "@/libs/intensitas";
import { suara } from "@/libs/suara";
import { Clock, Trophy, House, CheckCircle, XCircle, Question, Flag, CaretLeft, CaretRight, SkipForward, PaperPlaneTilt } from "@phosphor-icons/react/dist/ssr";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

const acakArray = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

export default function MulaiKuisClient() {
    const { id } = useParams();
    const router = useRouter();
    const [kuis, setKuis] = useState([]);
    const [loading, setLoading] = useState(true);
    const [detik, setDetik] = useState(0);
    const [index, setIndex] = useState(0);
    const [score, setScore] = useState(0);
    // Opsi diacak sekali per soal, supaya urutannya tetap saat pindah-pindah soal
    const [opsiMap, setOpsiMap] = useState([]);
    // jawaban[i] = indeks opsi terpilih pada opsiMap[i], atau null bila belum dijawab
    const [jawaban, setJawaban] = useState([]);
    const [ragu, setRagu] = useState([]);
    const [jawabanUser, setJawabanUser] = useState([]);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [timeExpired, setTimeExpired] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [gambarMap, setGambarMap] = useState({});

    const deadlineRef = useRef(null);
    const selesaiRef = useRef(false);
    const kuisRef = useRef([]);
    const opsiRef = useRef([]);
    const jawabanRef = useRef([]);
    kuisRef.current = kuis;
    opsiRef.current = opsiMap;
    jawabanRef.current = jawaban;

    const formatWaktu = (detik) => {
        const jam = Math.floor(detik / 3600);
        const menit = Math.floor((detik % 3600) / 60);
        const sisaDetik = detik % 60;
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(jam)}:${pad(menit)}:${pad(sisaDetik)}`;
    };

    // Status tiap soal: 'ragu' (menimpa status lain), 'dijawab', atau 'belum'
    const statusSoal = (i) => (ragu[i] ? 'ragu' : jawaban[i] !== null && jawaban[i] !== undefined ? 'dijawab' : 'belum');

    const jumlahDijawab = jawaban.filter((j) => j !== null && j !== undefined).length;
    const jumlahBelum = kuis.length - jumlahDijawab;
    const jumlahRagu = ragu.filter(Boolean).length;

    const pindahKe = (i) => {
        if (i < 0 || i >= kuis.length || i === index) return;
        setIndex(i);
    };

    const handlePilihanJawaban = (i) => {
        if (selesaiRef.current) return;
        suara.klik();
        setJawaban((prev) => prev.map((j, k) => (k === index ? i : j)));
    };

    const toggleRagu = () => {
        suara.pop();
        setRagu((prev) => prev.map((r, k) => (k === index ? !r : r)));
    };

    // Lewati: loncat ke soal berikutnya yang belum dijawab (berputar ke awal bila perlu)
    const lewati = () => {
        for (let step = 1; step < kuis.length; step++) {
            const i = (index + step) % kuis.length;
            if (jawaban[i] === null || jawaban[i] === undefined) {
                setIndex(i);
                return;
            }
        }
        toast("Semua soal sudah dijawab", { icon: "✅" });
    };

    // Hitung hasil dari jawaban terakhir lalu tampilkan halaman hasil
    const selesaikan = (alasan) => {
        if (selesaiRef.current) return;
        selesaiRef.current = true;

        const daftarSoal = kuisRef.current;
        const hasil = daftarSoal.map((q, i) => {
            const pilih = jawabanRef.current[i];
            const sudah = pilih !== null && pilih !== undefined;
            const opsi = sudah ? opsiRef.current[i][pilih] : null;
            return {
                soalIndex: i,
                soal: q.soal,
                jawabanUser: sudah ? opsi.text : null,
                jawabanBenar: q.benar,
                isCorrect: sudah ? opsi.benar : false,
            };
        });
        const benar = hasil.filter((h) => h.isCorrect).length;

        setJawabanUser(hasil);
        setScore(daftarSoal.length ? (benar * 100) / daftarSoal.length : 0);
        if (alasan === 'waktu') setTimeExpired(true); else setQuizCompleted(true);
    };

    const handleSubmit = async () => {
        if (jumlahBelum > 0) return;
        if (jumlahRagu > 0) {
            const r = await Swal.fire({
                title: "Masih ada soal ragu-ragu",
                text: `${jumlahRagu} soal masih ditandai ragu. Kumpulkan sekarang?`,
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Kumpulkan",
                cancelButtonText: "Periksa lagi",
            });
            if (!r.isConfirmed) return;
        }
        selesaikan('submit');
    };

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                const data = await ambilKuis(id);
                const gambar = await ambilGambarKuis(id);
                const pertanyaan = data.pertanyaan;
                setKuis(pertanyaan);
                setOpsiMap(pertanyaan.map((q) => acakArray([
                    { text: q.benar, benar: true },
                    ...q.salah.map((s) => ({ text: s, benar: false })),
                ])));
                setJawaban(pertanyaan.map(() => null));
                setRagu(pertanyaan.map(() => false));
                setGambarMap(gambar);
                setDetik(data.waktu);
                // Hitung mundur berbasis tenggat, jadi tidak terpengaruh render ulang
                deadlineRef.current = Date.now() + data.waktu * 1000;
            } catch (err) {
                toast.error("Gagal mengambil data kuis.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const selesai = quizCompleted || timeExpired;

    // Timer: ketika waktu habis, soal otomatis dikumpulkan (yang kosong dihitung tidak terjawab)
    useEffect(() => {
        if (loading || kuis.length === 0 || selesai || !deadlineRef.current) return;
        const interval = setInterval(() => {
            const sisa = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
            setDetik(sisa);
            if (sisa <= 0) {
                clearInterval(interval);
                selesaikan('waktu');
            }
        }, 250);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loading, kuis.length, selesai]);

    const t = hitungIntensitas(index, kuis.length);
    const terakhir = kuis.length > 0 && index + 1 >= kuis.length;
    const sudahMulai = useRef(false);

    // Suasana: soal baru berbunyi, detak jantung makin cepat di soal akhir
    useEffect(() => {
        if (loading || kuis.length === 0 || selesai) return;
        if (!sudahMulai.current) {
            sudahMulai.current = true;
            suara.mulai();
        } else if (terakhir && kuis.length > 1) {
            suara.final();
        } else {
            suara.soal(t);
        }
        suara.mulaiDenyut(t);
        return () => suara.hentikanDenyut();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [index, loading, kuis.length, selesai]);

    useEffect(() => {
        if (!selesai) return;
        suara.hentikanDenyut();
        suara.fanfare();
    }, [selesai]);

    useEffect(() => {
        if (!selesai && detik > 0 && detik <= 10 && kuis.length > 0) suara.tik(Math.min(detik, 5), t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [detik]);

    const handleBackToHome = () => {
        router.push('/');
    };

    if (loading) return <Loading />;
    if (!kuis || kuis.length === 0) return (
        <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
            <h1 className="text-2xl font-bold">Kuis tidak ditemukan</h1>
            <Button variant="secondary" size="md" className="mt-6" onClick={handleBackToHome}>Kembali ke beranda</Button>
        </div>
    );

    const ResultComponent = () => {
        const correctAnswers = jawabanUser.filter(jawaban => jawaban.isCorrect).length;
        const incorrectAnswers = jawabanUser.filter(jawaban => jawaban.jawabanUser && !jawaban.isCorrect).length;
        const unansweredQuestions = jawabanUser.filter(jawaban => jawaban.jawabanUser === null).length;

        const filteredAnswers = activeTab === 'all'
            ? jawabanUser
            : activeTab === 'correct'
                ? jawabanUser.filter(jawaban => jawaban.isCorrect)
                : activeTab === 'incorrect'
                    ? jawabanUser.filter(jawaban => jawaban.jawabanUser && !jawaban.isCorrect)
                    : jawabanUser.filter(jawaban => jawaban.jawabanUser === null);

        const tab = [
            { id: 'all', label: 'Semua', jumlah: jawabanUser.length },
            { id: 'correct', label: 'Benar', jumlah: correctAnswers },
            { id: 'incorrect', label: 'Salah', jumlah: incorrectAnswers },
            { id: 'unanswered', label: 'Tidak terjawab', jumlah: unansweredQuestions },
        ];

        return (
            <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
                <div className="rounded-3xl border-2 border-tinta bg-white p-6 sm:p-10">
                    <p className="font-semibold text-lembut">{timeExpired ? "Waktu habis" : "Kuis selesai"}</p>

                    <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-4">
                        <div className="flex items-center gap-3">
                            <Trophy size={48} weight="fill" className="text-pensil [filter:drop-shadow(0_2px_0_var(--tinta))]" />
                            <div className="font-display text-7xl font-extrabold leading-none">{Math.round(score)}</div>
                        </div>
                        <div className="pb-1 text-lembut">dari 100 poin</div>
                    </div>

                    <div className="mt-8 grid grid-cols-3 gap-3">
                        <div className="rounded-2xl bg-benar-muda p-4">
                            <CheckCircle size={24} weight="fill" className="text-benar" />
                            <div className="mt-2 text-2xl font-extrabold">{correctAnswers}</div>
                            <div className="text-sm text-lembut">Benar</div>
                        </div>
                        <div className="rounded-2xl bg-salah-muda p-4">
                            <XCircle size={24} weight="fill" className="text-salah" />
                            <div className="mt-2 text-2xl font-extrabold">{incorrectAnswers}</div>
                            <div className="text-sm text-lembut">Salah</div>
                        </div>
                        <div className="rounded-2xl bg-kertas p-4">
                            <Question size={24} weight="fill" className="text-lembut" />
                            <div className="mt-2 text-2xl font-extrabold">{unansweredQuestions}</div>
                            <div className="text-sm text-lembut">Tidak terjawab</div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-start">
                        <Button onClick={handleBackToHome} variant="secondary" size="md">
                            <House size={20} /> Kembali ke beranda
                        </Button>
                    </div>
                </div>

                <section aria-labelledby="judul-pembahasan" className="mt-10">
                    <h2 id="judul-pembahasan" className="text-2xl font-bold">Pembahasan</h2>

                    <div role="tablist" className="mt-4 flex flex-wrap gap-2 border-b-2 border-tinta pb-3">
                        {tab.map((t) => (
                            <button
                                key={t.id}
                                role="tab"
                                aria-selected={activeTab === t.id}
                                onClick={() => setActiveTab(t.id)}
                                className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors ${
                                    activeTab === t.id
                                        ? 'border-tinta bg-tinta text-white'
                                        : 'border-garis bg-white hover:border-tinta'
                                }`}
                            >
                                {t.label} ({t.jumlah})
                            </button>
                        ))}
                    </div>

                    <ol className="mt-6 space-y-4">
                        {[...filteredAnswers].sort((a, b) => a.soalIndex - b.soalIndex).map((jawaban, idx) => {
                            const kosong = jawaban.jawabanUser === null
                            const gaya = jawaban.isCorrect
                                ? 'border-benar bg-benar-muda'
                                : kosong
                                    ? 'border-garis bg-white'
                                    : 'border-salah bg-salah-muda'
                            return (
                                <li key={idx} className={`rounded-2xl border-2 p-5 ${gaya}`}>
                                    <div className="flex items-start gap-3">
                                        <span className="gelembung gelembung-terisi">{jawaban.soalIndex + 1}</span>
                                        <div className="pt-1 font-semibold">{jawaban.soal}</div>
                                    </div>

                                    <div className="ml-12 mt-3 space-y-2 text-sm">
                                        {!kosong && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-lembut">Jawabanmu:</span>
                                                <span className={`font-semibold ${jawaban.isCorrect ? 'text-benar' : 'text-salah'}`}>
                                                    {jawaban.jawabanUser}
                                                </span>
                                                {jawaban.isCorrect
                                                    ? <CheckCircle size={16} weight="fill" className="text-benar" />
                                                    : <XCircle size={16} weight="fill" className="text-salah" />}
                                            </div>
                                        )}
                                        {kosong && <div className="text-lembut">Tidak dijawab</div>}
                                        {(!jawaban.isCorrect || kosong) && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-lembut">Jawaban benar:</span>
                                                <span className="font-semibold text-benar">{jawaban.jawabanBenar}</span>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            )
                        })}
                    </ol>
                </section>
            </div>
        );
    };

    if (quizCompleted || timeExpired) {
        return <ResultComponent />;
    }

    const menitMerah = detik <= 10;
    const tingkat = labelTingkat(t, terakhir && kuis.length > 1);
    const pengumuman = index === 0
        ? { teks: "Mulai!", sub: `${kuis.length} soal` }
        : terakhir
            ? { teks: "Soal final" }
            : tingkat.nama !== labelTingkat(hitungIntensitas(index - 1, kuis.length), false).nama
                ? { teks: `${tingkat.nama}!` }
                : null;

    const opsiSekarang = opsiMap[index] || [];
    const pilihanSekarang = jawaban[index];
    const gayaNav = {
        belum: 'border-garis bg-white hover:border-tinta',
        dijawab: 'border-tinta bg-biru text-white',
        ragu: 'border-tinta bg-pensil text-tinta',
    };

    return (
        <SuasanaKompetisi
            intensitas={t}
            genting={menitMerah && detik > 0 && t >= 0.34}
            umumkan={pengumuman ? { kunci: index, ...pengumuman } : null}
        >
        <div className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-8">
            <div className="lg:order-2">
            {/* Timer menempel di bawah navbar sehingga selalu terlihat saat halaman di-scroll */}
            <div className="sticky top-[4.75rem] z-30 -mx-3 flex items-center justify-between gap-3 rounded-2xl bg-kertas/80 px-3 py-2 backdrop-blur">
                <div
                    role="timer"
                    aria-label="Sisa waktu"
                    className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 font-mono text-lg font-bold ${
                        menitMerah ? 'border-salah bg-salah-muda text-salah' : 'border-tinta bg-white'
                    }`}
                >
                    <Clock size={20} weight="bold" /> {formatWaktu(detik)}
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border-2 border-tinta bg-white px-4 py-2 font-mono text-lg font-bold">
                    <CheckCircle size={20} weight="fill" className="text-biru" /> {jumlahDijawab}/{kuis.length}
                </div>
            </div>

            <div className="arena-kartu mt-4 rounded-3xl border-2 border-tinta bg-white p-6 sm:p-10">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-lembut">
                        Pertanyaan {index + 1} dari {kuis.length}
                        <span className={`rounded-full border-2 border-tinta px-2.5 py-0.5 text-xs font-extrabold uppercase ${tingkat.warna}`}>
                            {tingkat.nama}
                        </span>
                        {ragu[index] && (
                            <span className="inline-flex items-center gap-1 rounded-full border-2 border-tinta bg-pensil px-2.5 py-0.5 text-xs font-extrabold uppercase text-tinta">
                                <Flag size={12} weight="fill" /> Ragu
                            </span>
                        )}
                    </div>
                    <div
                        role="progressbar"
                        aria-label="Soal terjawab"
                        aria-valuemin={0}
                        aria-valuemax={kuis.length}
                        aria-valuenow={jumlahDijawab}
                        className="h-2.5 w-24 shrink-0 overflow-hidden rounded-full bg-biru-muda sm:w-32"
                    >
                        <div
                            className="aksen-bar h-full rounded-full transition-all duration-500 ease-out"
                            style={{ width: `${(jumlahDijawab / kuis.length) * 100}%` }}
                        />
                    </div>
                </div>

                <h1 className="arena-judul mt-6 leading-tight">
                    {kuis[index].soal}
                </h1>

                {kuis[index].gambar && gambarMap[kuis[index].gambar] && (
                    <GambarSoal src={gambarMap[kuis[index].gambar]} className="mt-6" />
                )}

                <div className="mt-8 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
                    {opsiSekarang.map((pilihan, i) => {
                        const dipilih = pilihanSekarang === i;
                        return (
                            <button
                                key={i}
                                role="radio"
                                aria-checked={dipilih}
                                onClick={() => handlePilihanJawaban(i)}
                                className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
                                    dipilih ? 'border-tinta bg-biru-muda' : 'border-garis bg-white hover:border-tinta hover:bg-kertas'
                                }`}
                            >
                                <span className={`gelembung ${dipilih ? 'gelembung-terisi' : ''}`}>
                                    {String.fromCharCode(65 + i)}
                                </span>
                                <span className="flex-1 text-lg">{pilihan.text}</span>
                                {dipilih && <CheckCircle size={26} weight="fill" className="text-biru" aria-label="Jawabanmu" />}
                            </button>
                        );
                    })}
                </div>

                <p className="mt-5 text-sm text-lembut">Jawaban bisa diganti kapan saja sebelum dikumpulkan. Pembahasan muncul setelah selesai.</p>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-garis pt-6">
                    <Button variant="primary" size="sm" onClick={() => pindahKe(index - 1)} disabled={index === 0}>
                        <CaretLeft size={18} weight="bold" /> Sebelumnya
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => pindahKe(index + 1)} disabled={terakhir}>
                        Berikutnya <CaretRight size={18} weight="bold" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={lewati}>
                        <SkipForward size={18} weight="bold" /> Lewati
                    </Button>
                    <Button
                        variant={ragu[index] ? 'success' : 'primary'}
                        size="sm"
                        className="sm:ml-auto"
                        onClick={toggleRagu}
                    >
                        <Flag size={18} weight={ragu[index] ? 'fill' : 'bold'} /> {ragu[index] ? 'Batal ragu' : 'Ragu-ragu'}
                    </Button>
                </div>
            </div>
            </div>

            <aside className="mt-6 lg:order-1 lg:sticky lg:top-24 lg:mt-0">
            <section aria-labelledby="judul-navigasi" className="rounded-3xl border-2 border-tinta bg-white p-5 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
                <h2 id="judul-navigasi" className="text-lg font-bold">Navigasi soal</h2>

                <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-5">
                    {kuis.map((_q, i) => {
                        const status = statusSoal(i);
                        const label = { belum: 'belum dijawab', dijawab: 'sudah dijawab', ragu: 'ragu-ragu' }[status];
                        return (
                            <button
                                key={i}
                                onClick={() => pindahKe(i)}
                                aria-label={`Soal ${i + 1}, ${label}`}
                                aria-current={i === index ? 'step' : undefined}
                                className={`relative flex h-11 cursor-pointer items-center justify-center rounded-xl border-2 font-display text-sm font-bold transition-colors ${gayaNav[status]} ${
                                    i === index ? 'outline outline-[3px] outline-offset-2 outline-biru' : ''
                                }`}
                            >
                                {i + 1}
                                {status === 'ragu' && (
                                    <Flag size={12} weight="fill" className="absolute -right-1 -top-1 rounded-full bg-white text-salah" />
                                )}
                                {status === 'ragu' && jawaban[i] !== null && jawaban[i] !== undefined && (
                                    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-tinta bg-biru" aria-hidden="true" />
                                )}
                            </button>
                        );
                    })}
                </div>

                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-lembut lg:flex-col lg:gap-y-1.5">
                    <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-tinta bg-biru" /> Sudah dijawab</li>
                    <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-garis bg-white" /> Belum dijawab</li>
                    <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-tinta bg-pensil" /> Ragu-ragu (titik biru = sudah ada jawaban)</li>
                </ul>

                <div className="mt-5 flex flex-col gap-3 border-t-2 border-garis pt-5">
                    <p className="text-sm text-lembut" aria-live="polite">
                        {jumlahBelum > 0
                            ? `${jumlahBelum} soal belum dijawab. Jawab semua soal untuk mengumpulkan.`
                            : jumlahRagu > 0
                                ? `Semua soal terjawab, ${jumlahRagu} masih ragu-ragu.`
                                : 'Semua soal sudah dijawab.'}
                    </p>
                    <Button variant="secondary" size="md" className="w-full" onClick={handleSubmit} disabled={jumlahBelum > 0}>
                        <PaperPlaneTilt size={20} weight="fill" /> Kumpulkan
                    </Button>
                </div>
            </section>
            </aside>
        </div>
        </SuasanaKompetisi>
    );
}
