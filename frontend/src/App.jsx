import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import AgendamentoDetalhes from './pages/AgendamentoDetalhes'
import AgendamentoForm from './pages/AgendamentoForm'
import ClientesPage from './pages/ClientesPage'
import DashboardAgenda from './pages/DashboardAgenda'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Register from './pages/Register'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardAgenda />} />
          <Route path="/agendamentos/novo" element={<AgendamentoForm />} />
          <Route path="/agendamentos/:id" element={<AgendamentoDetalhes />} />
          <Route path="/agendamentos/:id/editar" element={<AgendamentoForm />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
