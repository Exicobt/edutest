// Ilustrasi dekoratif: lembar jawaban dengan gelembung terisi + pensil.
const baris = [
  { no: 1, isi: 1 },
  { no: 2, isi: 3 },
  { no: 3, isi: 0 },
  { no: 4, isi: 2 },
  { no: 5, isi: 1 },
]

const LembarJawaban = ({ className = "" }) => (
  <div aria-hidden className={`relative mx-auto w-full max-w-xs ${className}`}>
    <div className="rotate-3 rounded-3xl border-[3px] border-tinta bg-white p-5 shadow-[8px_8px_0_0_var(--tinta)]">
      <div className="flex items-center justify-between border-b-2 border-dashed border-garis pb-3">
        <span className="font-display text-sm font-extrabold uppercase tracking-wide">Lembar jawaban</span>
        <span className="flex gap-1">
          {["bg-salah", "bg-pensil", "bg-benar"].map((w) => (
            <span key={w} className={`h-3 w-3 rounded-full border-2 border-tinta ${w}`} />
          ))}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {baris.map((b, r) => (
          <div key={b.no} className="flex items-center gap-3">
            <span className="w-4 font-display text-sm font-bold text-lembut">{b.no}</span>
            {["A", "B", "C", "D"].map((h, i) => (
              <span
                key={h}
                style={i === b.isi ? { animationDelay: `${0.4 + r * 0.35}s` } : undefined}
                className={`gelembung !h-8 !w-8 !text-xs ${
                  i === b.isi ? "hero-gelembung gelembung-terisi" : ""
                }`}
              >
                {h}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>

    <div className="melayang absolute -right-6 -top-6 flex h-20 w-20 rotate-12 flex-col items-center justify-center rounded-full border-[3px] border-tinta bg-salah text-white shadow-[0_4px_0_0_var(--tinta)]">
      <span className="font-display text-2xl font-extrabold leading-none">100</span>
      <span className="text-[10px] font-extrabold uppercase">nilai</span>
    </div>

    <svg className="pensil-goyang absolute -bottom-8 -left-8 h-28 w-28" viewBox="0 0 100 100">
      <g transform="rotate(-35 50 50)">
        <rect x="42" y="6" width="16" height="64" rx="2" fill="#ffc93c" stroke="#1b2030" strokeWidth="3" />
        <rect x="42" y="6" width="16" height="12" fill="#ff6fb5" stroke="#1b2030" strokeWidth="3" />
        <path d="M42 70h16l-8 22z" fill="#f5deb3" stroke="#1b2030" strokeWidth="3" strokeLinejoin="round" />
        <path d="M46.5 82h7l-3.5 10z" fill="#1b2030" />
      </g>
    </svg>
  </div>
)

export default LembarJawaban
