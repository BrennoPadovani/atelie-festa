import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ClienteFormModal from '../components/ClienteFormModal'
import ErrorAlert from '../components/ErrorAlert'
import Field from '../components/Field'
import LoadingSpinner from '../components/LoadingSpinner'
import { useClientes } from '../hooks/useClientes'
import * as agendamentoService from '../services/agendamentoService'
import { MODALIDADES, STATUS, STATUS_OPCOES, errorInfo, formatarHora } from '../utils/format'

const INICIAL = {
  clienteId: '', tituloEvento: '', dataFesta: '', horarioFesta: '', modalidade: 'KIT_FESTA_MONTADA',
  tema: '', nomeAniversariante: '', idadeAniversariante: '', itensPersonalizados: '', observacoesArte: '',
  valorTotal: '', valorSinal: '0', status: 'AGENDADO',
}

const num = (v) => (v === '' || v == null ? NaN : Number(String(v).replace(',', '.')))

export default function AgendamentoForm() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const clientes = useClientes()

  const [form, setForm] = useState(INICIAL)
  const [carregando, setCarregando] = useState(editando)
  const [erroCarga, setErroCarga] = useState('')
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [novaCliente, setNovaCliente] = useState(false)

  useEffect(() => {
    if (!editando) return undefined
    let cancelado = false
    agendamentoService
      .buscar(id)
      .then((a) => {
        if (cancelado) return
        setForm({
          clienteId: String(a.cliente.id), tituloEvento: a.tituloEvento, dataFesta: a.dataFesta,
          horarioFesta: formatarHora(a.horarioFesta), modalidade: a.modalidade, tema: a.tema,
          nomeAniversariante: a.nomeAniversariante, idadeAniversariante: a.idadeAniversariante ?? '',
          itensPersonalizados: a.itensPersonalizados ?? '', observacoesArte: a.observacoesArte ?? '',
          valorTotal: String(a.valorTotal), valorSinal: String(a.valorSinal), status: a.status,
        })
        setCarregando(false)
      })
      .catch((e) => {
        if (cancelado) return
        setErroCarga(errorInfo(e).status === 404 ? 'Agendamento não encontrado.' : errorInfo(e).message)
        setCarregando(false)
      })
    return () => {
      cancelado = true
    }
  }, [id, editando])

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const cls = (campo) => `input ${erros[campo] ? 'input-error' : ''}`

  const validar = () => {
    const e = {}
    const obrig = ['clienteId', 'tituloEvento', 'dataFesta', 'horarioFesta', 'tema', 'nomeAniversariante']
    obrig.forEach((c) => !String(form[c]).trim() && (e[c] = 'Campo obrigatório'))
    const total = num(form.valorTotal)
    const sinal = form.valorSinal === '' ? 0 : num(form.valorSinal)
    if (Number.isNaN(total) || total < 0) e.valorTotal = 'Informe um valor válido'
    if (Number.isNaN(sinal) || sinal < 0) e.valorSinal = 'Informe um valor válido'
    else if (!Number.isNaN(total) && sinal > total) e.valorSinal = 'O sinal não pode ser maior que o valor total'
    if (form.idadeAniversariante !== '' && !(Number(form.idadeAniversariante) >= 0 && Number(form.idadeAniversariante) <= 120)) {
      e.idadeAniversariante = 'Idade inválida'
    }
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const e = validar()
    setErros(e)
    setErroGeral('')
    if (Object.keys(e).length) {
      setErroGeral('Corrija os campos destacados.')
      return
    }
    const payload = {
      ...form,
      clienteId: Number(form.clienteId),
      idadeAniversariante: form.idadeAniversariante === '' ? null : Number(form.idadeAniversariante),
      valorTotal: num(form.valorTotal),
      valorSinal: form.valorSinal === '' ? 0 : num(form.valorSinal),
    }
    setSalvando(true)
    try {
      const salvo = editando
        ? await agendamentoService.atualizar(id, payload)
        : await agendamentoService.criar(payload)
      navigate(`/agendamentos/${salvo.id}`, { replace: true })
    } catch (err) {
      const info = errorInfo(err)
      setErros(info.fieldErrors)
      setErroGeral(info.message)
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) return <LoadingSpinner label="Carregando agendamento…" />
  if (erroCarga) {
    return (
      <div className="space-y-4">
        <ErrorAlert message={erroCarga} />
        <Link to="/" className="btn btn-ghost">Voltar à agenda</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold">{editando ? 'Editar agendamento' : 'Novo agendamento'}</h1>

      <form onSubmit={submit} noValidate className="space-y-6">
        <ErrorAlert message={erroGeral} />

        <fieldset className="card grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Agenda</legend>
          <h2 className="text-lg font-bold sm:col-span-2">Agenda</h2>
          <Field label="Cliente *" error={erros.clienteId} className="sm:col-span-2">
            <div className="flex gap-2">
              <select className={cls('clienteId')} value={form.clienteId} onChange={set('clienteId')} disabled={clientes.loading}>
                <option value="">{clientes.loading ? 'Carregando…' : 'Selecione a cliente'}</option>
                {clientes.dados.map((c) => <option key={c.id} value={c.id}>{c.nome} — {c.telefone}</option>)}
              </select>
              <button type="button" className="btn btn-secondary whitespace-nowrap" onClick={() => setNovaCliente(true)}>
                + Nova
              </button>
            </div>
          </Field>
          {clientes.error && <div className="sm:col-span-2"><ErrorAlert message={clientes.error} onRetry={clientes.reload} /></div>}
          <Field label="Título do evento *" error={erros.tituloEvento} className="sm:col-span-2">
            <input className={cls('tituloEvento')} value={form.tituloEvento} onChange={set('tituloEvento')} placeholder="Aniversário 5 anos Sofia" />
          </Field>
          <Field label="Data da festa *" error={erros.dataFesta}>
            <input type="date" className={cls('dataFesta')} value={form.dataFesta} onChange={set('dataFesta')} />
          </Field>
          <Field label="Horário *" error={erros.horarioFesta}>
            <input type="time" className={cls('horarioFesta')} value={form.horarioFesta} onChange={set('horarioFesta')} />
          </Field>
          <Field label="Modalidade *" error={erros.modalidade} className="sm:col-span-2">
            <select className={cls('modalidade')} value={form.modalidade} onChange={set('modalidade')}>
              {Object.entries(MODALIDADES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
        </fieldset>

        <fieldset className="card grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Personalização</legend>
          <h2 className="text-lg font-bold sm:col-span-2">Personalização</h2>
          <Field label="Tema *" error={erros.tema}>
            <input className={cls('tema')} value={form.tema} onChange={set('tema')} placeholder="Safari Baby" />
          </Field>
          <Field label="Nome do aniversariante *" error={erros.nomeAniversariante} hint="Confira a grafia com a cliente">
            <input className={cls('nomeAniversariante')} value={form.nomeAniversariante} onChange={set('nomeAniversariante')} />
          </Field>
          <Field label="Idade" error={erros.idadeAniversariante}>
            <input type="number" min="0" max="120" className={cls('idadeAniversariante')} value={form.idadeAniversariante} onChange={set('idadeAniversariante')} />
          </Field>
          <Field label="Itens personalizados / kit" error={erros.itensPersonalizados} className="sm:col-span-2">
            <textarea rows={3} maxLength={1000} className={cls('itensPersonalizados')} value={form.itensPersonalizados} onChange={set('itensPersonalizados')} placeholder="1 Topo de Bolo, 20 Caixas Milk, 15 Adesivos" />
          </Field>
          <Field label="Observações de arte" error={erros.observacoesArte} className="sm:col-span-2">
            <textarea rows={3} maxLength={1000} className={cls('observacoesArte')} value={form.observacoesArte} onChange={set('observacoesArte')} placeholder="Cores, detalhes de aprovação…" />
          </Field>
        </fieldset>

        <fieldset className="card grid gap-4 sm:grid-cols-3">
          <legend className="sr-only">Financeiro</legend>
          <h2 className="text-lg font-bold sm:col-span-3">Financeiro e status</h2>
          <Field label="Valor total (R$) *" error={erros.valorTotal}>
            <input type="number" step="0.01" min="0" className={cls('valorTotal')} value={form.valorTotal} onChange={set('valorTotal')} />
          </Field>
          <Field label="Valor do sinal (R$)" error={erros.valorSinal}>
            <input type="number" step="0.01" min="0" className={cls('valorSinal')} value={form.valorSinal} onChange={set('valorSinal')} />
          </Field>
          <Field label="Status" error={erros.status}>
            <select className={cls('status')} value={form.status} onChange={set('status')}>
              {STATUS_OPCOES.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
            </select>
          </Field>
        </fieldset>

        <div className="flex justify-end gap-2">
          <Link to={editando ? `/agendamentos/${id}` : '/'} className="btn btn-ghost">Cancelar</Link>
          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar agendamento'}
          </button>
        </div>
      </form>

      {/* Fora do <form>: evita formulários aninhados e preserva o que já foi preenchido */}
      {novaCliente && (
        <ClienteFormModal
          cliente={null}
          onClose={() => setNovaCliente(false)}
          onSaved={(c) => {
            setNovaCliente(false)
            setForm((f) => ({ ...f, clienteId: String(c.id) }))
            clientes.reload()
          }}
        />
      )}
    </div>
  )
}
