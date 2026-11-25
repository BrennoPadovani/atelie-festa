import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="font-display text-6xl font-bold text-rose-400">404</p>
        <h1 className="mt-2 text-2xl font-bold">Página não encontrada</h1>
        <p className="mt-1 text-stone-600">O endereço que você tentou acessar não existe.</p>
        <Link to="/" className="btn btn-primary mt-5">Ir para a agenda</Link>
      </div>
    </div>
  )
}
