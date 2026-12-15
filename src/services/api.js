const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

function getAuthHeaders() {
  try {
    const savedUser = localStorage.getItem('sira_user')
    const user = savedUser ? JSON.parse(savedUser) : null
    return user?.token ? { Authorization: `Bearer ${user.token}` } : {}
  } catch {
    return {}
  }
}

// Função central: evita repetição de código e trata sessão expirada
async function request(endpoint, options = {}) {
  let res
  try {
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...getAuthHeaders(),
        ...options.headers
      }
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se o Spring Boot e o MySQL estão ativos.')
  }

  // Se o token JWT expirou (401), limpa a sessão e volta para o Login
  if (res.status === 401) {
    localStorage.removeItem('sira_user')
    window.location.reload()
    throw new Error('Sua sessão expirou. Faça login novamente.')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.erro || 'Erro inesperado ao processar a solicitação.')
  }
  return data
}

export const api = {
  getDashboardResumo: () => request('/dashboard/resumo'),
  getSalas: () => request('/salas'),
  getReservas: () => request('/reservas'),
  salvarSala: (sala, isEdit) =>
    request(isEdit ? `/salas/${sala.id}` : '/salas', {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify(sala)
    }),
  salvarReserva: (reserva) =>
    request('/reservas', {
      method: 'POST',
      body: JSON.stringify(reserva)
    }),
  criarReserva: (reserva) =>
    request('/reservas', {
      method: 'POST',
      body: JSON.stringify(reserva)
    }),
  cancelarReserva: (id) =>
    request(`/reservas/${id}/cancelar`, { method: 'PATCH' }),
  buscarRecomendacoes: (dados) =>
    request('/recomendacoes', {
      method: 'POST',
      body: JSON.stringify(dados)
    }),
  recomendarSalas: (dados) =>
    request('/recomendacoes', {
      method: 'POST',
      body: JSON.stringify(dados)
    })
}