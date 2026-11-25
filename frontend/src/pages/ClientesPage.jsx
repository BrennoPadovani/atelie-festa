import { useCallback, useState } from 'react'
import ClienteFormModal from '../components/ClienteFormModal'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import Toast from '../components/Toast'
import { useClientes } from '../hooks/useClientes'
import * as clienteService from '../services/clienteService'
import { errorInfo } from '../utils/format'

export default function ClientesPage() {
  const { dados, loading, error, reload } = useClientes()
  const [editando, setEditando] = useState(undefined) // undefined = fechado, null = novo, objeto = editar
  const [excluindo, setExcluindo] = useState(null)
  const [apagando, setApagando] = useState(false)
  const [toast, setToast] = useState(null)
  const fecharToast = useCallback(() => setToast(null), [])

  const salvo = () => {
    setToast({ type: 'success', message: editando ? 'Cliente atualizada.' : 'Cliente cadastrada.' })
    setEditando(undefined)
    reload()
  }

  const confirmarExclusao = async () => {
    setApagando(true)
    try {
      await clienteService.excluir(excluindo.id)
      setToast({ type: 'success', message: 'Cliente excluída.' })
      reload()
    } catch (e) {
      // 409: cliente com festas — a mensagem da API explica o motivo
      setToast({ type: 'error', message: errorInfo(e).message })
    } finally {
      setApagando(false)
      setExcluindo(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Clientes</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditando(null)}>
          + Nova cliente
        </button>
      </div>

      <ErrorAlert message={error} onRetry={reload} />

      {loading ? (
        <LoadingSpinner label="Carregando clientes…" />
      ) : !error && dados.length === 0 ? (
        <div className="card py-10 text-center text-stone-600">
          <p className="text-lg font-bold">Nenhuma cliente cadastrada</p>
        </div>
      ) : (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-rose-50 text-xs uppercase tracking-wide text-stone-600">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Telefone</th>
                <th className="hidden px-4 py-3 md:table-cell">E-mail</th>
                <th className="hidden px-4 py-3 lg:table-cell">Observações</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50">
              {dados.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-bold">{c.nome}</td>
                  <td className="px-4 py-3">{c.telefone}</td>
                  <td className="hidden px-4 py-3 md:table-cell">{c.email || '—'}</td>
                  <td className="hidden max-w-xs truncate px-4 py-3 lg:table-cell">{c.observacoes || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" className="btn btn-ghost !py-1" onClick={() => setEditando(c)}>Editar</button>
                      <button type="button" className="btn btn-danger !py-1" onClick={() => setExcluindo(c)}>Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editando !== undefined && (
        <ClienteFormModal cliente={editando} onClose={() => setEditando(undefined)} onSaved={salvo} />
      )}
      <ConfirmDialog
        open={!!excluindo}
        title="Excluir cliente?"
        message={excluindo ? `"${excluindo.nome}" será removida. Clientes com agendamentos não podem ser excluídas.` : ''}
        loading={apagando}
        onConfirm={confirmarExclusao}
        onCancel={() => setExcluindo(null)}
      />
      <Toast toast={toast} onClose={fecharToast} />
    </div>
  )
}
