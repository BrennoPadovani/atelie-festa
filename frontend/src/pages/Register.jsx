import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import ErrorAlert from '../components/ErrorAlert'
import Field from '../components/Field'
import { useAuth } from '../hooks/useAuth'
import { useCadastroAberto } from '../hooks/useCadastroAberto'
import { errorInfo } from '../utils/format'

export default function Register() {
  const { user, register } = useAuth()
  const { aberto, carregado } = useCadastroAberto()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmar: '' })
  const [erros, setErros] = useState({})
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />
  if (carregado && !aberto) return <Navigate to="/login" replace />

  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const v = {}
    if (!form.nome.trim()) v.nome = 'Campo obrigatório'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = 'E-mail inválido'
    if (form.senha.length < 6) v.senha = 'A senha deve ter ao menos 6 caracteres'
    if (form.confirmar !== form.senha) v.confirmar = 'As senhas não conferem'
    setErros(v)
    setErro('')
    if (Object.keys(v).length) return
    setLoading(true)
    try {
      await register(form.nome.trim(), form.email, form.senha)
      navigate('/', { replace: true })
    } catch (err) {
      const info = errorInfo(err)
      setErros(info.fieldErrors)
      setErro(info.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard titulo="Criar conta" subtitulo="Cadastre-se para gerenciar suas festas.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <ErrorAlert message={erro} />
        <Field label="Nome" error={erros.nome}>
          <input className={`input ${erros.nome ? 'input-error' : ''}`} value={form.nome} onChange={set('nome')} autoFocus />
        </Field>
        <Field label="E-mail" error={erros.email}>
          <input type="email" autoComplete="username" className={`input ${erros.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Senha" error={erros.senha}>
          <input type="password" autoComplete="new-password" className={`input ${erros.senha ? 'input-error' : ''}`} value={form.senha} onChange={set('senha')} />
        </Field>
        <Field label="Confirmar senha" error={erros.confirmar}>
          <input type="password" autoComplete="new-password" className={`input ${erros.confirmar ? 'input-error' : ''}`} value={form.confirmar} onChange={set('confirmar')} />
        </Field>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Criando conta…' : 'Criar conta'}
        </button>
        <p className="text-center text-sm text-stone-600">
          Já tem conta?{' '}
          <Link to="/login" className="font-bold text-rose-600 hover:underline">
            Entrar
          </Link>
        </p>
      </form>
    </AuthCard>
  )
}
