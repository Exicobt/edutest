// Bentuk-bentuk bergaya stiker di belakang halaman. Hanya muncul di layar lebar
// agar tidak mengganggu bacaan di ponsel.
const LatarHias = () => (
  <div aria-hidden className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden opacity-60 lg:block">
    <div className="melayang absolute -left-20 top-40 h-40 w-40 rounded-full border-[3px] border-tinta bg-pensil" />
    <div className="absolute -right-24 bottom-20 h-56 w-56 rounded-full border-[3px] border-tinta bg-biru-muda" />

    <svg className="melayang-lambat absolute right-10 top-36 h-14 w-14" viewBox="0 0 64 64">
      <path
        d="M32 4l7.6 18.4L60 24.6 44.6 38l4.8 20L32 47.4 14.6 58l4.8-20L4 24.6l20.4-2.2z"
        fill="#ff6fb5"
        stroke="#1b2030"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>

    <svg className="melayang absolute bottom-28 left-6 h-12 w-24" viewBox="0 0 96 48">
      <path
        d="M4 24c10-20 20 20 30 0s20 20 30 0 20 20 28 0"
        fill="none"
        stroke="#e5484d"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>

    <svg className="melayang-lambat absolute left-14 top-[62%] h-10 w-10" viewBox="0 0 40 40">
      <path d="M20 4v32M4 20h32" stroke="#2b3fd6" strokeWidth="7" strokeLinecap="round" />
    </svg>

    <svg className="melayang absolute right-24 top-[58%] h-12 w-12" viewBox="0 0 48 48">
      <path d="M24 6l20 34H4z" fill="#1e9e6a" stroke="#1b2030" strokeWidth="3" strokeLinejoin="round" />
    </svg>

    <div className="melayang-lambat absolute -left-6 bottom-6 h-16 w-16 rounded-full border-[3px] border-tinta bg-ungu" />
  </div>
)

export default LatarHias
