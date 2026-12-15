import React, { useEffect, useState, useRef } from 'react'
import {
  LayoutDashboard, DoorOpen, CalendarDays, Sparkles, RefreshCw,
  AlertCircle, CheckCircle2, X, User, LogOut, Building2,
  FileBarChart2, ShieldCheck
} from 'lucide-react'
import { api } from './services/api'
import { useAuth } from './context/AuthContext'
import { Dashboard } from './pages/Dashboard'
import { Salas } from './pages/Salas'
import { Reservas } from './pages/Reservas'
import { AlocacaoInteligente } from './pages/AlocacaoInteligente'
import { Relatorios } from './pages/Relatorios'
import { Login } from './pages/Login'
import { Perfil } from './pages/Perfil'

function App() {
  const { user, logout } = useAuth()
  const [pagina, setPagina] = useState('Dashboard')
  const [salas, setSalas] = useState([])
  const [reservas, setReservas] = useState([])
  const [resumo, setResumo] = useState(null)
  const [online, setOnline] = useState(true)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [preSelecaoReserva, setPreSelecaoReserva] = useState(null)

  const avisoTimeout = useRef(null)

  useEffect(() => {
    return () => {
      if (avisoTimeout.current) clearTimeout(avisoTimeout.current)
    }
  }, [])

  async function carregar() {
    setLoading(true)
    setErro('')
    try {
      const [s, r, dash] = await Promise.all([
        api.getSalas(),
        api.getReservas(),
        api.getDashboardResumo()
      ])
      setSalas(s)
      setReservas(r)
      setResumo(dash)
      setOnline(true)
    } catch (e) {
      setOnline(false)
      setErro(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) carregar()
  }, [user])

  if (!user) return <Login />

  const nav = [
    { nome: 'Dashboard', icon: LayoutDashboard },
    { nome: 'Alocação inteligente', icon: Sparkles, tag: 'IA' },
    { nome: 'Reservas', icon: CalendarDays },
    ...(user.role === 'ADMIN' ? [{ nome: 'Salas', icon: DoorOpen }] : []),
    { nome: 'Relatórios', icon: FileBarChart2 }
  ]

  function aviso(msg, tipo = 'ok') {
    if (avisoTimeout.current) clearTimeout(avisoTimeout.current)
    if (tipo === 'erro') {
      setErro(msg)
      setSucesso('')
    } else {
      setSucesso(msg)
      setErro('')
    }
    avisoTimeout.current = setTimeout(() => {
      setSucesso('')
      setErro('')
    }, 4500)
  }

  async function handleSalvarSala(form, id) {
    try {
      await api.salvarSala({ ...form, id }, !!id)
      await carregar()
      aviso('Ambiente salvo com sucesso.')
      return true
    } catch (e) {
      aviso(e.message, 'erro')
      return false
    }
  }

  async function handleSalvarReserva(dados) {
      try {
        await api.criarReserva(dados)
        setMsg({ tipo: 'success', texto: 'Reserva confirmada com sucesso!' })
        await carregarDados()
        return { ok: true }
      } catch (err) {
        const mensagem = err.message || 'Conflito de horário detectado para este ambiente.'
        return { ok: false, erro: mensagem }
      }
    }

    async function handleExcluirSala(sala) {
    try {
      await api.salvarSala({ ...sala, ativa: false }, true)
      setMsg({ tipo: 'success', texto: `Ambiente "${sala.nome}" excluído com sucesso.` })
      await carregarDados()
    } catch (err) {
      setMsg({ tipo: 'error', texto: err.message || 'Erro ao excluir ambiente.' })
    }
  }

  async function handleCancelarReserva(id) {
    if (!confirm('Deseja cancelar esta reserva?')) return
    try {
      await api.cancelarReserva(id)
      await carregar()
      aviso('Reserva cancelada.')
    } catch (e) {
      aviso(e.message, 'erro')
    }
  }

  function handleReservarDaRecomendacao(salaId, formRec) {
    setPreSelecaoReserva({
      salaId: String(salaId),
      data: formRec.data,
      inicio: formRec.inicio,
      fim: formRec.fim,
      participantes: formRec.participantes,
      turno: formRec.turno,
      tipoAtividade: formRec.tipoAtividade,
      recursos: formRec.recursos
        .split(',')
        .map(x => x.trim())
        .filter(Boolean),
      responsavel: user.nome || ''
    })
    setPagina('Reservas')
    aviso('Sala recomendada selecionada! Informe o título da atividade para confirmar.')
  }

  

  const agora = new Date()
  const hojeStr = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`
  const reservasHoje = reservas.filter(
    r => r.data === hojeStr && r.status === 'CONFIRMADA'
  )

  return (
    <div className="app-shell">
      {/* BARRA LATERAL FIXA (OBSIDIAN & FLAME ORANGE) */}
      <aside className="sidebar no-print">
        <div className="brand">
          <div className="brand-mark">
            <Building2 size={21} strokeWidth={2.3} />
          </div>
          <div>
            <b>SIRA</b>
            <small>SENAI · INFORMÁTICA</small>
          </div>
        </div>

        <div className="unit">
          <span className="unit-dot" />
          Unidade 1.32 · Gestão Física
        </div>

        <nav aria-label="Menu principal">
          <span className="nav-label">NAVEGAÇÃO</span>
          {nav.map(item => (
            <button
              key={item.nome}
              className={`nav-item ${pagina === item.nome ? 'active' : ''}`}
              onClick={() => setPagina(item.nome)}
            >
              <item.icon size={18} />
              <span>{item.nome}</span>
              {item.tag && <span className="new-tag">{item.tag}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-blueprint-card">
            <small>MOTOR DE OTIMIZAÇÃO</small>
            <p>Alocação sem conflitos com justificativa multidimensional.</p>
          </div>

          <div
            className="profile"
            onClick={() => setPagina('Perfil')}
            style={{ cursor: 'pointer' }}
          >
            <div className="avatar">
              {user.nome?.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <b
                style={{
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}
              >
                {user.nome}
              </b>
              <small>
                {user.role === 'ADMIN' ? 'Administrador' : 'Docente / Usuário'}
              </small>
            </div>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                logout()
              }}
              title="Sair da conta"
              style={{
                marginLeft: 'auto',
                background: 'none',
                border: 0,
                color: '#a1a1aa'
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <div className="main">
        <header className="topbar no-print">
          <div className="crumb">
            SIRA <span>/</span> {pagina}
          </div>

          <div className="top-actions">
            <div
              className="system-status"
              style={
                !online
                  ? {
                      background: '#fff1f2',
                      borderColor: '#fecdd3',
                      color: '#be123c'
                    }
                  : {}
              }
            >
              <span
                style={
                  !online
                    ? { background: '#e11d48', boxShadow: '0 0 8px #e11d48' }
                    : {}
                }
              />
              {online ? 'API Conectada' : 'Servidor Offline'}
            </div>

            <button
              className="icon-button"
              title="Sincronizar dados"
              onClick={carregar}
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>

            <button
              className="icon-button"
              title="Meu Perfil"
              onClick={() => setPagina('Perfil')}
            >
              <User size={16} />
            </button>
          </div>
        </header>

        <main className="content animate-fade-in" key={pagina}>
          {erro && (
            <div className="alert error no-print">
              <AlertCircle size={17} />
              <span>{erro}</span>
              <button onClick={() => setErro('')}>
                <X size={15} />
              </button>
            </div>
          )}
          {sucesso && (
            <div className="alert success no-print">
              <CheckCircle2 size={17} />
              <span>{sucesso}</span>
            </div>
          )}

          {pagina === 'Dashboard' && (
            <Dashboard
              salas={salas.filter(s => s.ativa)}
              reservas={reservas}
              reservasHoje={reservasHoje}
              ocupadasHoje={resumo?.salasOcupadasHoje ?? 0}
              disponiveis={resumo?.salasDisponiveis ?? 0}
              taxaGlobal={resumo?.taxaOcupacao}
              totalSalasAtivas={resumo?.salasAtivas}
              totalReservasHoje={resumo?.reservasHoje}
              podeGerenciarSalas={user.role === 'ADMIN'}
              onNova={() => setPagina('Reservas')}
              onNavigate={setPagina}
              onReservarSala={sala => {
                setPreSelecaoReserva({ salaId: String(sala.id) })
                setPagina('Reservas')
              }}
              onExcluirSala={handleExcluirSala}
            />
          )}

         {pagina === 'Salas' && (
            <Salas
              salas={salas.filter(s => s.ativa !== false)}
              onSalvarSala={handleSalvarSala}
              onExcluirSala={handleExcluirSala}
            />
          )}

          {pagina === 'Reservas' && (
            <Reservas
              reservas={reservas}
              salas={salas}
              onSalvarReserva={handleSalvarReserva}
              onCancelar={handleCancelarReserva}
              preSelecao={preSelecaoReserva}
              onLimparPreSelecao={() => setPreSelecaoReserva(null)}
              onIrParaRecomendacao={() => setPagina('Alocação inteligente')}
            />
          )}

          {pagina === 'Alocação inteligente' && (
            <AlocacaoInteligente onReservar={handleReservarDaRecomendacao} />
          )}

          {pagina === 'Relatórios' && (
            <Relatorios reservas={reservas} salas={salas} />
          )}

          {pagina === 'Perfil' && <Perfil />}
        </main>

        <footer className="no-print">
          <div>
            <b>SIRA</b> · Centralização e Otimização Inteligente de Espaços Físicos
          </div>
          <span>
            <ShieldCheck size={13} style={{ verticalAlign: 'middle' }} /> Escola SENAI de Informática
          </span>
        </footer>
      </div>
    </div>
  )
}

export default App