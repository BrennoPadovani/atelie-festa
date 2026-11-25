import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import * as authService from '../services/authService'
import { LOGOUT_EVENT, TOKEN_KEY } from '../services/api'

function lerSessao() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null')
  } catch {
    return null
  }
}

function gravarSessao(sessao) {
  try {
    if (sessao) localStorage.setItem(TOKEN_KEY, JSON.stringify(sessao))
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // sem localStorage: a sessão vale só até recarregar
  }
}

export function AuthProvider({ children }) {
  // Leitura síncrona na inicialização: o PrivateRoute já decide com o valor certo (sem piscar /login).
  const [sessao, setSessao] = useState(lerSessao)

  const entrar = useCallback((dados) => {
    const nova = { token: dados.token, nome: dados.nome, email: dados.email }
    gravarSessao(nova)
    setSessao(nova)
  }, [])

  const login = useCallback(async (email, senha) => entrar(await authService.login(email, senha)), [entrar])
  const register = useCallback(
    async (nome, email, senha) => entrar(await authService.register(nome, email, senha)),
    [entrar],
  )
  const logout = useCallback(() => {
    gravarSessao(null)
    setSessao(null)
  }, [])

  // 401 vindo do interceptor do axios (token expirado) encerra a sessão
  useEffect(() => {
    window.addEventListener(LOGOUT_EVENT, logout)
    return () => window.removeEventListener(LOGOUT_EVENT, logout)
  }, [logout])

  const value = useMemo(() => ({ user: sessao, login, register, logout }), [sessao, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
