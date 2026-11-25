import axios from 'axios'

export const TOKEN_KEY = 'ateliefesta.auth'
export const LOGOUT_EVENT = 'ateliefesta:logout'

// timeout alto: o plano gratuito do Render "dorme" e a 1ª requisição pode levar ~1 min
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  try {
    const sessao = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null')
    if (sessao?.token) config.headers.Authorization = `Bearer ${sessao.token}`
  } catch {
    // localStorage indisponível/corrompido: segue sem token
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || ''
    // 401 fora de /auth/*: sessão expirada. (No login, 401 = senha errada e deve ser exibido na tela.)
    if (error.response?.status === 401 && !url.startsWith('/auth/')) {
      window.dispatchEvent(new Event(LOGOUT_EVENT))
    }
    return Promise.reject(error)
  },
)

export default api
