import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const link = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-bold transition ${isActive ? 'bg-rose-100 text-rose-700' : 'text-stone-600 hover:bg-rose-50'}`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const sair = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-4">
          <span className="font-display text-xl font-bold text-rose-600">🎉 AteliêFesta</span>
          <div className="flex gap-1">
            <NavLink to="/" end className={link}>
              Agenda
            </NavLink>
            <NavLink to="/clientes" className={link}>
              Clientes
            </NavLink>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-stone-600 sm:inline">
            Olá, <strong>{user?.nome}</strong>
          </span>
          <button type="button" onClick={sair} className="btn btn-ghost !py-1">
            Sair
          </button>
        </div>
      </nav>
    </header>
  )
}
