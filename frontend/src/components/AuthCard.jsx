export default function AuthCard({ titulo, subtitulo, children }) {
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-rose-100 via-violet-50 to-amber-50 p-4">
      <div className="card w-full max-w-md">
        <p className="font-display text-2xl font-bold text-rose-600">🎉 AteliêFesta</p>
        <h1 className="mt-4 text-2xl font-bold">{titulo}</h1>
        <p className="mb-5 text-sm text-stone-600">{subtitulo}</p>
        {children}
      </div>
    </div>
  )
}
