import { useCallback, useEffect, useState } from 'react'
import * as clienteService from '../services/clienteService'
import { errorInfo } from '../utils/format'

export function useClientes() {
  const [versao, setVersao] = useState(0)
  const [resposta, setResposta] = useState({ versao: null, dados: [], error: null })

  useEffect(() => {
    let cancelado = false
    clienteService
      .listar()
      .then((dados) => !cancelado && setResposta({ versao, dados, error: null }))
      .catch((e) => !cancelado && setResposta({ versao, dados: [], error: errorInfo(e).message }))
    return () => {
      cancelado = true
    }
  }, [versao])

  const reload = useCallback(() => setVersao((v) => v + 1), [])
  const loading = resposta.versao !== versao
  return { dados: resposta.dados, loading, error: loading ? null : resposta.error, reload }
}
