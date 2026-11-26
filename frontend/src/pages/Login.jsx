import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import ErrorAlert from '../components/ErrorAlert'
import Field from '../components/Field'
import { useAuth } from '../hooks/useAuth'
import { useCadastroAberto } from '../hooks/useCadastroAberto'
import { errorInfo } from '../utils/format'

export default function Login() {
  const { user, login } = useAuth()
  const { aberto: cadastroAberto } = useCadastroAberto()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', senha: '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    const v = {}
    if (!form.email.trim()) v.email = 'Informe o e-mail'
    if (!form.senha) v.senha = 'Informe a senha'
    setErros(v)
    setErro('')
    if (Object.keys(v).length) return
    setLoading(true)
    try {
      await login(form.email, form.senha)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setErro(errorInfo(err).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard titulo="Entrar" subtitulo="Acesse a agenda de festas e encomendas.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <ErrorAlert message={erro} />
        <Field label="E-mail" error={erros.email}>
          <input type="email" autoComplete="username" className={`input ${erros.email ? 'input-error' : ''}`} value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} autoFocus />
        </Field>
        <Field label="Senha" error={erros.senha}>
          <input type="password" autoComplete="current-password" className={`input ${erros.senha ? 'input-error' : ''}`} value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })} />
        </Field>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
        {cadastroAberto && (
          <p className="text-center text-sm text-stone-600">
            Ainda não tem conta?{' '}
            <Link to="/register" className="font-bold text-rose-600 hover:underline">
              Cadastre-se
            </Link>
          </p>
        )}
      </form>
    </AuthCard>
  )
}
