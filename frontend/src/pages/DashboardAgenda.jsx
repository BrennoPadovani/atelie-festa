import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import Toast from '../components/Toast'
import { useAgendamentos } from '../hooks/useAgendamentos'
import * as agendamentoService from '../services/agendamentoService'
import {
  MODALIDADES, STATUS, STATUS_OPCOES, errorInfo, formatarData, formatarHora, formatarMoeda, proximoStatus,
} from '../utils/format'

const VAZIO = { busca: '', status: '', dataInicio: '', dataFim: '' }

function Resumo({ titulo, valor, destaque }) {
  return (
    <div className={`card ${destaque ?? ''}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{titulo}</p>
      <p className="mt-1 font-display text-2xl font-bold">{valor}</p>
    </div>
  )
}

export default function DashboardAgenda() {
  const [filtros, setFiltros] = useState(VAZIO)
  const [busca, setBusca] = useState('')
  const [toast, setToast] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const [apagando, setApagando] = useState(false)
  const [avancando, setAvancando] = useState(null)

  // busca com debounce: evita uma requisição por tecla
  useEffect(() => {
    const t = setTimeout(() => setFiltros((f) => (f.busca === busca ? f : { ...f, busca })), 400)
    return () => clearTimeout(t)
  }, [busca])

  const lista = useAgendamentos(filtros)
  // Cards sempre sobre a agenda completa (não mudam ao filtrar a lista)
  const todos = useAgendamentos(VAZIO)
  const fecharToast = useCallback(() => setToast(null), [])

  const resumo = useMemo(() => {
    const itens = todos.dados
    const conta = (...s) => itens.filter((a) => s.includes(a.status)).length
    const saldo = itens.filter((a) => a.status !== 'CANCELADO').reduce((t, a) => t + Number(a.saldo), 0)
    return {
      agendadas: conta('AGENDADO', 'AGUARDANDO_APROVACAO_ARTE'),
      producao: conta('EM_PRODUCAO'),
      prontas: conta('PRONTO'),
      saldo,
    }
  }, [todos.dados])

  const recarregar = () => {
    lista.reload()
    todos.reload()
  }

  const avancar = async (a) => {
    const proximo = proximoStatus(a.status)
    setAvancando(a.id)
    try {
      await agendamentoService.atualizarStatus(a.id, proximo)
      setToast({ type: 'success', message: `Status alterado para "${STATUS[proximo].label}".` })
      recarregar()
    } catch (e) {
      setToast({ type: 'error', message: errorInfo(e).message })
    } finally {
      setAvancando(null)
    }
  }

  const confirmarExclusao = async () => {
    setApagando(true)
    try {
      await agendamentoService.excluir(excluindo.id)
      setToast({ type: 'success', message: 'Agendamento excluído.' })
      setExcluindo(null)
      recarregar()
    } catch (e) {
      setToast({ type: 'error', message: errorInfo(e).message })
      setExcluindo(null)
    } finally {
      setApagando(false)
    }
  }

  const temFiltro = Object.values(filtros).some(Boolean) || busca
  const limpar = () => {
    setBusca('')
    setFiltros(VAZIO)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Agenda de festas</h1>
        <Link to="/agendamentos/novo" className="btn btn-primary">
          + Novo agendamento
        </Link>
      </div>

      <section aria-label="Resumo" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Resumo titulo="Festas agendadas" valor={todos.loading ? '…' : resumo.agendadas} />
        <Resumo titulo="Em produção" valor={todos.loading ? '…' : resumo.producao} />
        <Resumo titulo="Prontas p/ entrega ou retirada" valor={todos.loading ? '…' : resumo.prontas} />
        <Resumo titulo="Saldo a receber" valor={todos.loading ? '…' : formatarMoeda(resumo.saldo)} destaque="bg-amber-50 !ring-amber-200" />
      </section>

      <section aria-label="Filtros" className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input aria-label="Buscar por tema, aniversariante ou título" className="input lg:col-span-2" placeholder="Buscar tema, aniversariante ou título…"
          value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select aria-label="Filtrar por status" className="input" value={filtros.status} onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}>
          <option value="">Todos os status</option>
          {STATUS_OPCOES.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
        </select>
        <input aria-label="Data inicial" type="date" className="input" value={filtros.dataInicio} onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })} />
        <input aria-label="Data final" type="date" className="input" value={filtros.dataFim} onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })} />
        {temFiltro && (
          <button type="button" className="btn btn-ghost sm:col-span-2 lg:col-span-5" onClick={limpar}>
            Limpar filtros
          </button>
        )}
      </section>

      <ErrorAlert message={lista.error || todos.error} onRetry={recarregar} />

      {lista.loading ? (
        <LoadingSpinner label="Carregando agenda…" />
      ) : !lista.error && lista.dados.length === 0 ? (
        <div className="card py-10 text-center text-stone-600">
          <p className="text-lg font-bold">Nenhuma festa encontrada</p>
          <p className="mt-1 text-sm">{temFiltro ? 'Tente ajustar ou limpar os filtros.' : 'Cadastre o primeiro agendamento.'}</p>
        </div>
      ) : (
        <ul className="space-y-3" aria-label="Agenda cronológica">
          {lista.dados.map((a) => {
            const proximo = proximoStatus(a.status)
            return (
              <li key={a.id} className="card flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex gap-4">
                  <div className="w-24 shrink-0 rounded-xl bg-violet-50 px-2 py-2 text-center">
                    <p className="text-sm font-bold text-violet-800">{formatarData(a.dataFesta)}</p>
                    <p className="text-xs text-violet-700">{formatarHora(a.horarioFesta)}</p>
                  </div>
                  <div>
                    <p className="font-bold">
                      {a.tema} — {a.nomeAniversariante}
                      {a.idadeAniversariante != null && <span className="font-normal text-stone-500"> ({a.idadeAniversariante} anos)</span>}
                    </p>
                    <p className="text-sm text-stone-600">
                      {a.cliente.nome} · {MODALIDADES[a.modalidade]} · Saldo {formatarMoeda(a.saldo)}
                    </p>
                    <div className="mt-1"><StatusBadge status={a.status} /></div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {proximo && (
                    <button type="button" className="btn btn-secondary" disabled={avancando === a.id} onClick={() => avancar(a)}>
                      {avancando === a.id ? 'Aguarde…' : `Avançar: ${STATUS[proximo].label}`}
                    </button>
                  )}
                  <Link to={`/agendamentos/${a.id}`} className="btn btn-ghost">Detalhes</Link>
                  <Link to={`/agendamentos/${a.id}/editar`} className="btn btn-ghost">Editar</Link>
                  <button type="button" className="btn btn-danger" onClick={() => setExcluindo(a)}>Excluir</button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!excluindo}
        title="Excluir agendamento?"
        message={excluindo ? `A festa "${excluindo.tema} — ${excluindo.nomeAniversariante}" será removida definitivamente.` : ''}
        loading={apagando}
        onConfirm={confirmarExclusao}
        onCancel={() => setExcluindo(null)}
      />
      <Toast toast={toast} onClose={fecharToast} />
    </div>
  )
}
