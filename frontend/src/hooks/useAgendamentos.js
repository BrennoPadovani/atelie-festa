import { useCallback, useEffect, useState } from 'react'
import * as agendamentoService from '../services/agendamentoService'
import { errorInfo } from '../utils/format'

/**
 * Carrega a agenda (ordenada pela API) refazendo a busca quando os filtros mudam.
 * `loading` é derivado: a resposta guardada pertence a outra "chave" (filtros + versão) até chegar a nova.
 */
export function useAgendamentos(filtros) {
  const [versao, setVersao] = useState(0)
  const [resposta, setResposta] = useState({ ref: null, dados: [], error: null })
  const chave = JSON.stringify(filtros)
  const ref = `${chave}|${versao}`

  useEffect(() => {
    let cancelado = false
    agendamentoService
      .listar(JSON.parse(chave))
      .then((dados) => !cancelado && setResposta({ ref, dados, error: null }))
      .catch((e) => !cancelado && setResposta({ ref, dados: [], error: errorInfo(e).message }))
    return () => {
      cancelado = true
    }
  }, [chave, ref])

  const reload = useCallback(() => setVersao((v) => v + 1), [])
  const loading = resposta.ref !== ref
  return { dados: resposta.dados, loading, error: loading ? null : resposta.error, reload }
}
