import Link from "next/link"
import Profile from "./Profile"
import Logo from "./Logo"

const tautan = [
  { href: "/riwayat", label: "Riwayat", hover: "hover:bg-biru-muda" },
  { href: "/buat-kuis", label: "Buat kuis", hover: "hover:bg-pensil" },
]

const Navbar = () => (
  <header className="sticky top-0 z-50 bg-kertas/95 backdrop-blur">
    <div className="pita-warna" />
    <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between border-b-2 border-tinta px-4 sm:px-6">
      <Link href="/" aria-label="EduTest, ke beranda" className="group">
        <Logo />
      </Link>
      <div className="flex items-center gap-1 sm:gap-3">
        {tautan.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-lg px-3 py-2 text-sm font-bold text-tinta transition-colors ${t.hover}`}
          >
            {t.label}
          </Link>
        ))}
        <Profile />
      </div>
    </nav>
  </header>
)

export default Navbar
