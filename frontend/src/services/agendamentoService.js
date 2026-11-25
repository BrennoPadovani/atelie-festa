import api from './api'

/** Envia somente filtros preenchidos (busca, status, dataInicio, dataFim). */
export const listar = (filtros = {}) => {
  const params = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v !== '' && v != null))
  return api.get('/api/agendamentos', { params }).then((r) => r.data)
}
export const buscar = (id) => api.get(`/api/agendamentos/${id}`).then((r) => r.data)
export const criar = (dados) => api.post('/api/agendamentos', dados).then((r) => r.data)
export const atualizar = (id, dados) => api.put(`/api/agendamentos/${id}`, dados).then((r) => r.data)
export const atualizarStatus = (id, status) =>
  api.patch(`/api/agendamentos/${id}/status`, { status }).then((r) => r.data)
export const excluir = (id) => api.delete(`/api/agendamentos/${id}`)
