const warna = ["bg-biru", "bg-pensil", "bg-salah"]

const Loading = () => (
  <div role="status" aria-label="Memuat" className="flex min-h-[70vh] w-full items-center justify-center gap-3">
    {warna.map((w, i) => (
      <span key={w} className={`lompat ${w}`} style={{ animationDelay: `${i * 0.12}s` }} />
    ))}
  </div>
)

export default Loading
