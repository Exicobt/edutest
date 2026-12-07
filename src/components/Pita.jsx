const KATA = ["Kuis seru", "Multiplayer", "Adu cepat", "Jadi juara", "Papan skor", "Naik podium", "Streak beruntun"]

const Bintang = () => (
  <svg viewBox="0 0 24 24" className="mx-5 h-5 w-5 shrink-0" aria-hidden>
    <path
      d="M12 2l2.9 6.9L22 10l-5.5 4.9L18 22l-6-3.6L6 22l1.5-7.1L2 10l7.1-1.1z"
      fill="#1b2030"
    />
  </svg>
)

// Pita berjalan: isi digandakan agar putarannya mulus (animasi menggeser -50%)
const Pita = () => {
  const baris = KATA.flatMap((k) => [
    <span key={k} className="whitespace-nowrap font-display text-xl font-extrabold uppercase sm:text-2xl">
      {k}
    </span>,
    <Bintang key={`${k}-b`} />,
  ])

  return (
    <div className="pita -mx-4 my-14 overflow-hidden sm:-mx-6" aria-hidden>
      <div className="-rotate-1 border-y-[3px] border-tinta bg-pensil py-3">
        <div className="pita-jalan">
          <div className="flex items-center">{baris}</div>
          <div className="flex items-center">{baris}</div>
        </div>
      </div>
    </div>
  )
}

export default Pita
