import api from './api'

export const listar = () => api.get('/api/clientes').then((r) => r.data)
export const criar = (dados) => api.post('/api/clientes', dados).then((r) => r.data)
export const atualizar = (id, dados) => api.put(`/api/clientes/${id}`, dados).then((r) => r.data)
export const excluir = (id) => api.delete(`/api/clientes/${id}`)
