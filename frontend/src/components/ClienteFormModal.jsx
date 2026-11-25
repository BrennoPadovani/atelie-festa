import { useState } from 'react'
import Field from './Field'
import ErrorAlert from './ErrorAlert'
import * as clienteService from '../services/clienteService'
import { errorInfo } from '../utils/format'

/** Cria (cliente = null) ou edita uma cliente. Usado em Clientes e no cadastro rápido do agendamento. */
export default function ClienteFormModal({ cliente, onClose, onSaved }) {
  const [form, setForm] = useState({
    nome: cliente?.nome ?? '',
    telefone: cliente?.telefone ?? '',
    email: cliente?.email ?? '',
    observacoes: cliente?.observacoes ?? '',
  })
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  const validar = () => {
    const e = {}
    if (!form.nome.trim()) e.nome = 'Campo obrigatório'
    if (!form.telefone.trim()) e.telefone = 'Campo obrigatório'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'E-mail inválido'
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    ev.stopPropagation() // não submeter o formulário de agendamento que está por trás
    const e = validar()
    setErros(e)
    setErroGeral('')
    if (Object.keys(e).length) return
    setSalvando(true)
    try {
      const salvo = cliente
        ? await clienteService.atualizar(cliente.id, form)
        : await clienteService.criar(form)
      onSaved(salvo)
    } catch (err) {
      const info = errorInfo(err)
      setErros(info.fieldErrors)
      setErroGeral(info.message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-stone-900/40 p-4">
      <form onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="cliente-modal-title" className="card w-full max-w-lg space-y-4">
        <h2 id="cliente-modal-title" className="text-xl font-bold">
          {cliente ? 'Editar cliente' : 'Nova cliente'}
        </h2>
        <ErrorAlert message={erroGeral} />
        <Field label="Nome *" error={erros.nome}>
          <input className={`input ${erros.nome ? 'input-error' : ''}`} value={form.nome} onChange={set('nome')} autoFocus />
        </Field>
        <Field label="Telefone / WhatsApp *" error={erros.telefone}>
          <input className={`input ${erros.telefone ? 'input-error' : ''}`} value={form.telefone} onChange={set('telefone')} placeholder="(35) 99999-0000" />
        </Field>
        <Field label="E-mail" error={erros.email}>
          <input type="email" className={`input ${erros.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Observações" error={erros.observacoes}>
          <textarea className="input" rows={3} value={form.observacoes} onChange={set('observacoes')} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={salvando}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  )
}
