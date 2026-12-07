import Link from "next/link"
import Logo from "./Logo"

const Footer = () => (
  <footer className="relative z-10 mt-16 bg-tinta text-white">
    <div className="pita-warna" />
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
      <div className="max-w-xs">
        <Logo className="!text-white" />
        <p className="mt-3 text-sm text-white/70">
          Kuis online untuk belajar bareng. Main sendiri, adu cepat dengan teman, lalu naik podium.
        </p>
      </div>

      <nav aria-label="Tautan footer" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm font-semibold">
        <Link href="/" className="hover:text-pensil">Beranda</Link>
        <Link href="/buat-kuis" className="hover:text-pensil">Buat kuis</Link>
        <Link href="/riwayat" className="hover:text-pensil">Riwayat</Link>
        <Link href="/profil" className="hover:text-pensil">Profil</Link>
      </nav>
    </div>
    <div className="border-t border-white/15 py-4 text-center text-xs text-white/60">
      &copy; 2026 EduTest. Belajar jadi lebih seru.
    </div>
  </footer>
)

export default Footer
