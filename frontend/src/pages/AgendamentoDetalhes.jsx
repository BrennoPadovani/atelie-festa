import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import Toast from '../components/Toast'
import * as agendamentoService from '../services/agendamentoService'
import {
  MODALIDADES, STATUS, copiarTexto, errorInfo, formatarData, formatarHora, formatarMoeda, linkWhatsApp, proximoStatus, resumoWhatsApp,
} from '../utils/format'

function Item({ titulo, children }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">{titulo}</dt>
      <dd className="mt-0.5 whitespace-pre-line">{children || '—'}</dd>
    </div>
  )
}

export default function AgendamentoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()
  // `carga.id` diz a qual agendamento a resposta pertence; enquanto difere do :id da rota, está carregando.
  const [carga, setCarga] = useState({ id: null, ag: null, erro: null })
  const [toast, setToast] = useState(null)
  const [confirmando, setConfirmando] = useState(false)
  const [cancelando, setCancelando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const fecharToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    let cancelado = false
    agendamentoService
      .buscar(id)
      .then((a) => !cancelado && setCarga({ id, ag: a, erro: null }))
      .catch((e) => !cancelado && setCarga({ id, ag: null, erro: errorInfo(e) }))
    return () => {
      cancelado = true
    }
  }, [id])

  const loading = carga.id !== id
  const { ag, erro } = carga
  const setAg = (a) => setCarga((c) => ({ ...c, ag: a }))

  const copiar = async () => {
    const ok = await copiarTexto(resumoWhatsApp(ag))
    setToast(ok ? { type: 'success', message: 'Resumo copiado! Cole no WhatsApp.' } : { type: 'error', message: 'Não foi possível copiar. Selecione o texto manualmente.' })
  }

  const avancar = async () => {
    setOcupado(true)
    try {
      setAg(await agendamentoService.atualizarStatus(ag.id, proximoStatus(ag.status)))
    } catch (e) {
      setToast({ type: 'error', message: errorInfo(e).message })
    } finally {
      setOcupado(false)
    }
  }

  const mudarStatus = async (novo, aoTerminar) => {
    setOcupado(true)
    try {
      setAg(await agendamentoService.atualizarStatus(ag.id, novo))
      aoTerminar?.()
    } catch (e) {
      setToast({ type: 'error', message: errorInfo(e).message })
    } finally {
      setOcupado(false)
    }
  }

  const excluir = async () => {
    setOcupado(true)
    try {
      await agendamentoService.excluir(ag.id)
      navigate('/', { replace: true })
    } catch (e) {
      setToast({ type: 'error', message: errorInfo(e).message })
      setConfirmando(false)
      setOcupado(false)
    }
  }

  if (loading) return <LoadingSpinner label="Carregando ficha…" />
  if (erro) {
    return (
      <div className="space-y-4">
        <ErrorAlert message={erro.status === 404 ? 'Agendamento não encontrado. Ele pode ter sido excluído.' : erro.message} />
        <Link to="/" className="btn btn-ghost">Voltar à agenda</Link>
      </div>
    )
  }

  const proximo = proximoStatus(ag.status)
  const encerrado = ag.status === 'CANCELADO' || ag.status === 'ENTREGUE'
  const whatsapp = linkWhatsApp(ag.cliente.telefone, resumoWhatsApp(ag))
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/" className="text-sm font-bold text-rose-600 hover:underline">← Voltar à agenda</Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{ag.tituloEvento}</h1>
          <div className="mt-2"><StatusBadge status={ag.status} /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={copiar}>📋 Copiar resumo para WhatsApp</button>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              💬 Abrir WhatsApp da cliente
            </a>
          )}
          {proximo && (
            <button type="button" className="btn btn-secondary" disabled={ocupado} onClick={avancar}>
              Avançar: {STATUS[proximo].label}
            </button>
          )}
          <Link to={`/agendamentos/${ag.id}/editar`} className="btn btn-ghost">Editar</Link>
          {ag.status === 'CANCELADO' ? (
            <button type="button" className="btn btn-ghost" disabled={ocupado} onClick={() => mudarStatus('AGENDADO')}>
              Reabrir
            </button>
          ) : (
            !encerrado && (
              <button type="button" className="btn btn-ghost" onClick={() => setCancelando(true)}>Cancelar festa</button>
            )
          )}
          <button type="button" className="btn btn-danger" onClick={() => setConfirmando(true)}>Excluir</button>
        </div>
      </div>

      <section className="card">
        <h2 className="mb-3 text-lg font-bold">Ficha de produção e entrega</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Item titulo="Data e horário">{formatarData(ag.dataFesta)} às {formatarHora(ag.horarioFesta)}</Item>
          <Item titulo="Modalidade">{MODALIDADES[ag.modalidade]}</Item>
          <Item titulo="Tema">{ag.tema}</Item>
          <Item titulo="Aniversariante">{ag.nomeAniversariante}{ag.idadeAniversariante != null ? ` — ${ag.idadeAniversariante} anos` : ''}</Item>
          <div className="sm:col-span-2"><Item titulo="Itens personalizados / kit">{ag.itensPersonalizados}</Item></div>
          <div className="sm:col-span-2"><Item titulo="Observações de arte">{ag.observacoesArte}</Item></div>
        </dl>
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-bold">Cliente</h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Item titulo="Nome">{ag.cliente.nome}</Item>
          <Item titulo="Telefone">{ag.cliente.telefone}</Item>
          <Item titulo="E-mail">{ag.cliente.email}</Item>
        </dl>
      </section>

      <section className="card bg-amber-50 !ring-amber-200">
        <h2 className="mb-3 text-lg font-bold">Pagamento</h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Item titulo="Valor total">{formatarMoeda(ag.valorTotal)}</Item>
          <Item titulo="Sinal pago">{formatarMoeda(ag.valorSinal)}</Item>
          <Item titulo="Falta pagar"><strong className="font-display text-xl">{formatarMoeda(ag.saldo)}</strong></Item>
        </dl>
      </section>

      <ConfirmDialog
        open={confirmando}
        title="Excluir agendamento?"
        message="Esta festa será removida definitivamente."
        loading={ocupado}
        onConfirm={excluir}
        onCancel={() => setConfirmando(false)}
      />
      <ConfirmDialog
        open={cancelando}
        title="Cancelar esta festa?"
        message="A festa continua no histórico com o status Cancelado e deixa de aparecer como pendente. Você pode reabri-la depois."
        confirmLabel="Cancelar festa"
        cancelLabel="Voltar"
        loading={ocupado}
        onConfirm={() => mudarStatus('CANCELADO', () => setCancelando(false))}
        onCancel={() => setCancelando(false)}
      />
      <Toast toast={toast} onClose={fecharToast} />
    </div>
  )
}
