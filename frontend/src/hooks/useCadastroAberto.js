import { useEffect, useState } from 'react'
import * as authService from '../services/authService'

/**
 * Pergunta ao backend se o cadastro público está aberto (REGISTRATION_ENABLED).
 * Enquanto não responde (ou se falhar), `aberto` é false: o link "Cadastre-se" só aparece com confirmação.
 */
export function useCadastroAberto() {
  const [estado, setEstado] = useState({ aberto: false, carregado: false })

  useEffect(() => {
    let cancelado = false
    authService
      .config()
      .then((c) => !cancelado && setEstado({ aberto: !!c.cadastroAberto, carregado: true }))
      .catch(() => !cancelado && setEstado({ aberto: false, carregado: true }))
    return () => {
      cancelado = true
    }
  }, [])

  return estado
}
