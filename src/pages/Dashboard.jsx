import React, { useState } from 'react'
import {
  Plus, Sparkles, Users, MapPin, Clock, ArrowRight,
  Monitor, Presentation, Mic2, LayoutGrid, CalendarCheck2, Settings, CheckCircle2
} from 'lucide-react'
import { Empty, Modal } from '../components/UI'

export function Dashboard({
  salas,
  reservas,
  reservasHoje,
  ocupadasHoje,
  disponiveis,
  taxaGlobal,
  totalSalasAtivas,
  totalReservasHoje,
  onNova,
  onReservarSala,
  onNavigate,
  podeGerenciarSalas
}) {
  const [salaSelecionada, setSalaSelecionada] = useState(null)

  const proximas = reservas
    .filter(r => r.status === 'CONFIRMADA' && r.data)
    .sort((a, b) => `${a.data} ${a.inicio || ''}`.localeCompare(`${b.data} ${b.inicio || ''}`))
    .slice(0, 5)

  const qtdSalas = totalSalasAtivas ?? salas.length
  const qtdReservasHoje = totalReservasHoje ?? reservasHoje.length
  const taxa = taxaGlobal ?? (qtdSalas ? Math.round((ocupadasHoje / qtdSalas) * 100) : 0)
  const idsOcupadosHoje = new Set(reservasHoje.map(r => r.sala?.id))

  function iconeSala(tipo) {
    if (tipo === 'LABORATORIO') return <Monitor size={18} />
    if (tipo === 'EVENTO') return <Mic2 size={18} />
    if (tipo === 'MULTIUSO') return <LayoutGrid size={18} />
    return <Presentation size={18} />
  }

  const reservasDaSalaSelecionada = salaSelecionada
    ? reservasHoje
        .filter(r => r.sala?.id === salaSelecionada.id && r.status === 'CONFIRMADA')
        .sort((a, b) => (a.inicio || '').localeCompare(b.inicio || ''))
    : []

  function iniciarReservaDireta(sala) {
    setSalaSelecionada(null)
    if (onReservarSala) {
      onReservarSala(sala)
    } else {
      onNova()
    }
  }

  return (
    <section className="spatial-dash">
      {/* Faixa Superior Compacta com Anel de Ocupação */}
      <div className="spatial-hero">
        <div className="spatial-hero-info">
          <span className="eyebrow">MAPA OPERACIONAL DA UNIDADE</span>
          <h1>Planta de Ocupação dos Ambientes</h1>
          <p>Clique em qualquer ambiente da planta para inspecionar horários ou reservar.</p>

          <div className="spatial-hero-btns">
            <button className="primary-btn" onClick={onNova}>
              <Plus size={16} /> Agendar espaço
            </button>
            <button className="outline-btn" onClick={() => onNavigate('Alocação inteligente')}>
              <Sparkles size={16} /> Alocação Inteligente
            </button>
          </div>
        </div>

        {/* Medidor Circular (Donut) + Números-Chave */}
        <div className="spatial-gauge-box">
          <div
            className="donut-ring"
            style={{
              background: `conic-gradient(#f97316 ${taxa * 3.6}deg, #292524 0deg)`
            }}
          >
            <div className="donut-center">
              <strong>{taxa}%</strong>
              <small>USO HOJE</small>
            </div>
          </div>

          <div className="gauge-stats">
            <div>
              <small>AMBIENTES ATIVOS</small>
              <b>{qtdSalas}</b>
            </div>
            <div>
              <small>LIVRES AGORA</small>
              <b style={{ color: '#4ade80' }}>{disponiveis}</b>
            </div>
            <div>
              <small>RESERVAS HOJE</small>
              <b style={{ color: '#fb923c' }}>{qtdReservasHoje}</b>
            </div>
          </div>
        </div>
      </div>

      {/* Área Principal: Planta Baixa (2D Grid) + Coluna Lateral de Agenda */}
      <div className="spatial-workspace">
        <div className="blueprint-board">
          <div className="blueprint-board-head">
            <div>
              <h3>Planta Esquemática · Setores</h3>
              <p>Clique em um ambiente para ver detalhes do dia e reservar</p>
            </div>
            <div className="blueprint-legend">
              <span><i className="dot-free" /> Livre</span>
              <span><i className="dot-busy" /> Reservada hoje</span>
            </div>
          </div>

          {salas.length === 0 ? (
            <Empty text="Nenhum ambiente ativo cadastrado." />
          ) : (
            <div className="floorplan-grid">
              {salas.map(s => {
                const ocupada = idsOcupadosHoje.has(s.id)
                const reservasDaSala = reservasHoje.filter(r => r.sala?.id === s.id)

                return (
                  <div
                    key={s.id}
                    className={`room-pod ${ocupada ? 'is-busy' : 'is-free'}`}
                    onClick={() => setSalaSelecionada(s)}
                  >
                    <div className="room-pod-top">
                      <span className="pod-sector">{s.localizacao || 'SETOR A'}</span>
                      <span className={`pod-badge ${ocupada ? 'busy' : 'free'}`}>
                        {ocupada ? `${reservasDaSala.length} RESERVA(S)` : 'LIVRE'}
                      </span>
                    </div>

                    <div className="room-pod-center">
                      <div className="pod-icon">{iconeSala(s.tipoAtividade)}</div>
                      <h4>{s.nome}</h4>
                      <small>{s.tipoAtividade}</small>
                    </div>

                    <div className="room-pod-footer">
                      <span><Users size={13} /> {s.capacidade} lug.</span>
                      <span>{s.turnosDisponiveis?.split(',').length || 3} turnos</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Coluna Lateral: Agenda Rápida */}
        <aside className="agenda-sidebar">
          <div className="agenda-sidebar-head">
            <h3>Próximas Atividades</h3>
            <button className="link-btn" onClick={() => onNavigate('Reservas')}>
              Ver quadro <ArrowRight size={14} />
            </button>
          </div>

          <div className="agenda-compact-list">
            {proximas.map(r => (
              <div className="compact-event" key={r.id}>
                <div className="compact-event-time">
                  <b>{r.inicio?.slice(0, 5)}</b>
                  <span>
                    {new Date(`${r.data}T12:00:00`).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit'
                    })}
                  </span>
                </div>
                <div className="compact-event-info">
                  <strong>{r.atividade}</strong>
                  <small><MapPin size={11} /> {r.sala?.nome} · {r.responsavel}</small>
                </div>
              </div>
            ))}
            {proximas.length === 0 && <Empty text="Sem reservas futuras." />}
          </div>
        </aside>
      </div>

      {/* Modal Rápido ao Clicar na Sala da Planta Baixa */}
      {salaSelecionada && (
        <Modal title={salaSelecionada.nome} close={() => setSalaSelecionada(null)}>
          <div className="pod-modal-content">
            <div className="pod-modal-meta">
              <span><MapPin size={14} /> {salaSelecionada.localizacao || 'Unidade SENAI'}</span>
              <span><Users size={14} /> {salaSelecionada.capacidade} lugares</span>
              <span className="pod-modal-type">{salaSelecionada.tipoAtividade}</span>
            </div>

            <div className="pod-modal-block">
              <small className="pod-modal-label">RECURSOS DISPONÍVEIS</small>
              <div className="resource-tags">
                {(salaSelecionada.recursos || 'PADRÃO').split(',').map(r => (
                  <span key={r}>{r.trim()}</span>
                ))}
              </div>
            </div>

            <div className="pod-modal-block">
              <small className="pod-modal-label">
                AGENDA DE HOJE ({reservasDaSalaSelecionada.length})
              </small>

              {reservasDaSalaSelecionada.length === 0 ? (
                <div className="pod-free-alert">
                  <CheckCircle2 size={16} />
                  <span>Ambiente 100% livre hoje em todos os turnos ({salaSelecionada.turnosDisponiveis}).</span>
                </div>
              ) : (
                <div className="pod-schedule-list">
                  {reservasDaSalaSelecionada.map(r => (
                    <div className="pod-schedule-item" key={r.id}>
                      <div>
                        <b>{r.atividade}</b>
                        <small>Prof. {r.responsavel} · {r.turno}</small>
                      </div>
                      <span className="pod-schedule-time">
                        <Clock size={12} /> {r.inicio?.slice(0, 5)} – {r.fim?.slice(0, 5)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-actions">
              {podeGerenciarSalas && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    setSalaSelecionada(null)
                    onNavigate('Salas')
                  }}
                >
                  <Settings size={14} /> Gerenciar sala
                </button>
              )}
              <button
                type="button"
                className="primary-btn"
                onClick={() => iniciarReservaDireta(salaSelecionada)}
              >
                <CalendarCheck2 size={15} /> Reservar este espaço
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}