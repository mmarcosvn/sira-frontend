import React, { useState, useEffect } from 'react'
import { Plus, Calendar, Clock, Users, MapPin, XCircle, CheckCircle2, History } from 'lucide-react'
import { Empty, Modal } from '../components/UI'

function hojeLocalISO() {
  const agora = new Date()
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`
}

function reservaJaPassou(reserva) {
  if (!reserva?.data) return false
  const agora = new Date()
  const hojeStr = hojeLocalISO()
  const horaAtual = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`

  if (reserva.data < hojeStr) return true
  if (reserva.data === hojeStr && reserva.fim && reserva.fim.slice(0, 5) <= horaAtual) {
    return true
  }
  return false
}

export function Reservas({
  reservas,
  salas,
  onSalvarReserva,
  onCancelar,
  preSelecao,
  onLimparPreSelecao,
  onIrParaRecomendacao
}) {
  const [aba, setAba] = useState('ativas')
  const [modalReserva, setModalReserva] = useState(false)
  const [erroConflito, setErroConflito] = useState('')
  const [formReserva, setFormReserva] = useState({
    salaId: salas[0]?.id || '',
    atividade: '',
    tipoAtividade: 'AULA',
    data: hojeLocalISO(),
    turno: 'MANHA',
    inicio: '08:00',
    fim: '10:00',
    participantes: 25,
    observacoes: ''
  })

  useEffect(() => {
    if (preSelecao) {
      setFormReserva(prev => ({
        ...prev,
        salaId: preSelecao.salaId || prev.salaId || salas[0]?.id || '',
        data: preSelecao.data || prev.data,
        turno: preSelecao.turno || prev.turno,
        inicio: preSelecao.inicio || prev.inicio,
        fim: preSelecao.fim || prev.fim,
        participantes: preSelecao.participantes || prev.participantes,
        tipoAtividade: preSelecao.tipoAtividade || prev.tipoAtividade
      }))
      setErroConflito('')
      setModalReserva(true)
      if (onLimparPreSelecao) onLimparPreSelecao()
    }
  }, [preSelecao, salas, onLimparPreSelecao])

  function abrirNovaReserva() {
    setErroConflito('')
    setFormReserva(prev => ({
      ...prev,
      salaId: prev.salaId || salas[0]?.id || '',
      data: hojeLocalISO()
    }))
    setModalReserva(true)
  }

  async function submit(e) {
    e.preventDefault()
    setErroConflito('')
    if (formReserva.fim <= formReserva.inicio) {
      setErroConflito('O horário de término deve ser posterior ao horário de início.')
      return
    }

    const resultado = await onSalvarReserva({
      ...formReserva,
      salaId: Number(formReserva.salaId),
      participantes: Number(formReserva.participantes)
    })

    if (resultado === true || resultado?.ok) {
      setErroConflito('')
      setModalReserva(false)
      setAba('ativas')
    } else {
      setErroConflito(
        resultado?.erro ||
        'Conflito de horário: este ambiente já possui uma reserva confirmada neste período.'
      )
    }
  }

  const reservasAtivas = reservas
    .filter(r => r.status === 'CONFIRMADA' && !reservaJaPassou(r))
    .sort((a, b) => `${a.data} ${a.inicio || ''}`.localeCompare(`${b.data} ${b.inicio || ''}`))

  const reservasHistorico = reservas
    .filter(r => reservaJaPassou(r) || r.status === 'CANCELADA')
    .sort((a, b) => `${b.data} ${b.inicio || ''}`.localeCompare(`${a.data} ${a.inicio || ''}`))

  const turnos = [
    { chave: 'MANHA', titulo: 'Turno Manhã', horario: '07:30 – 12:00' },
    { chave: 'TARDE', titulo: 'Turno Tarde', horario: '13:00 – 17:30' },
    { chave: 'NOITE', titulo: 'Turno Noite', horario: '18:30 – 22:30' }
  ]

  return (
    <section className="page-section">
      <div className="page-head">
        <div>
          <span className="eyebrow">CONTROLE DE AGENDA</span>
          <h1>Reservas de Ambientes</h1>
          <p>Horários encerrados são movidos automaticamente para o histórico.</p>
        </div>

        <button className="primary-btn" onClick={abrirNovaReserva}>
          <Plus size={16} /> Nova reserva
        </button>
      </div>

      {/* Seletor de Abas: Agenda Ativa vs Histórico */}
      <div className="reservas-tabs">
        <button
          type="button"
          className={`tab-pill ${aba === 'ativas' ? 'active' : ''}`}
          onClick={() => setAba('ativas')}
        >
          Agenda Ativa ({reservasAtivas.length})
        </button>
        <button
          type="button"
          className={`tab-pill ${aba === 'historico' ? 'active' : ''}`}
          onClick={() => setAba('historico')}
        >
          Histórico ({reservasHistorico.length})
        </button>
      </div>

      {aba === 'ativas' ? (
        reservasAtivas.length === 0 ? (
          <Empty text="Nenhuma reserva ativa pendente. Todos os horários estão livres!" />
        ) : (
          <div className="turnos-board">
            {turnos.map(t => {
              const itens = reservasAtivas.filter(r => r.turno === t.chave)
              return (
                <div className="turno-col" key={t.chave}>
                  <div className="turno-col-head">
                    <div>
                      <h3>{t.titulo}</h3>
                      <small>{t.horario}</small>
                    </div>
                    <span className="turno-count">{itens.length}</span>
                  </div>

                  <div className="turno-cards">
                    {itens.length === 0 ? (
                      <p className="turno-empty">Sem reservas ativas neste turno.</p>
                    ) : (
                      itens.map(r => (
                        <div className="reserva-card" key={r.id}>
                          <div className="reserva-card-top">
                            <span className="reserva-date">
                              <Calendar size={12} />{' '}
                              {new Date(`${r.data}T12:00:00`).toLocaleDateString('pt-BR')}
                            </span>
                            <span className="reserva-time">
                              <Clock size={12} /> {r.inicio?.slice(0, 5)} – {r.fim?.slice(0, 5)}
                            </span>
                          </div>

                          <h4>{r.atividade}</h4>
                          <p className="reserva-sala">
                            <MapPin size={13} /> {r.sala?.nome}
                          </p>

                          <div className="reserva-card-foot">
                            <small>
                              <Users size={12} /> {r.participantes} · Prof. {r.responsavel}
                            </small>
                            <button
                              type="button"
                              className="cancel-link"
                              onClick={() => onCancelar(r.id)}
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : (
        /* Aba de Histórico (Concluídas / Passadas / Canceladas) */
        reservasHistorico.length === 0 ? (
          <Empty text="Nenhum registro no histórico ainda." />
        ) : (
          <div className="historico-list">
            {reservasHistorico.map(r => {
              const cancelada = r.status === 'CANCELADA'
              return (
                <div className={`historico-item ${cancelada ? 'is-canceled' : ''}`} key={r.id}>
                  <div className="historico-main">
                    <span className={`hist-badge ${cancelada ? 'canceled' : 'done'}`}>
                      {cancelada ? (
                        <><XCircle size={12} /> CANCELADA</>
                      ) : (
                        <><CheckCircle2 size={12} /> CONCLUÍDA</>
                      )}
                    </span>
                    <div>
                      <strong>{r.atividade}</strong>
                      <small>
                        <MapPin size={12} /> {r.sala?.nome} · Prof. {r.responsavel} ({r.participantes} participantes)
                      </small>
                    </div>
                  </div>

                  <div className="historico-when">
                    <b>{new Date(`${r.data}T12:00:00`).toLocaleDateString('pt-BR')}</b>
                    <span>{r.inicio?.slice(0, 5)} – {r.fim?.slice(0, 5)} ({r.turno})</span>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      {/* Modal de Nova Reserva com Bloqueio de Overbooking */}
      {modalReserva && (
        <Modal
          title="Nova reserva"
          close={() => {
            setErroConflito('')
            setModalReserva(false)
          }}
        >
          <form className="modal-form" onSubmit={submit}>
            {erroConflito && (
              <div className="overbooking-alert">
                <div className="overbooking-head">
                  <strong>Bloqueio de Overbooking Detectado</strong>
                </div>
                <p>{erroConflito}</p>
                {onIrParaRecomendacao && (
                  <button
                    type="button"
                    className="outline-btn"
                    style={{ marginTop: '8px', width: '100%' }}
                    onClick={() => {
                      setErroConflito('')
                      setModalReserva(false)
                      onIrParaRecomendacao()
                    }}
                  >
                    Encontrar sala alternativa na Alocação Inteligente
                  </button>
                )}
              </div>
            )}

            <label>
              Ambiente
              <select
                required
                value={formReserva.salaId}
                onChange={e => setFormReserva({ ...formReserva, salaId: e.target.value })}
              >
                <option value="">Selecione um ambiente...</option>
                {salas.filter(s => s.ativa !== false).map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nome} ({s.capacidade} lug.)
                  </option>
                ))}
              </select>
            </label>

            <label>
              Atividade / Turma
              <input
                required
                placeholder="Ex: Aula Prática de Banco de Dados - Turma DS3"
                value={formReserva.atividade}
                onChange={e => setFormReserva({ ...formReserva, atividade: e.target.value })}
              />
            </label>

            <div className="form-row">
              <label>
                Data
                <input
                  type="date"
                  required
                  value={formReserva.data}
                  onChange={e => setFormReserva({ ...formReserva, data: e.target.value })}
                />
              </label>

              <label>
                Turno
                <select
                  value={formReserva.turno}
                  onChange={e => setFormReserva({ ...formReserva, turno: e.target.value })}
                >
                  <option value="MANHA">Manhã</option>
                  <option value="TARDE">Tarde</option>
                  <option value="NOITE">Noite</option>
                </select>
              </label>
            </div>

            <div className="form-row">
              <label>
                Início
                <input
                  type="time"
                  required
                  value={formReserva.inicio}
                  onChange={e => setFormReserva({ ...formReserva, inicio: e.target.value })}
                />
              </label>

              <label>
                Término
                <input
                  type="time"
                  required
                  value={formReserva.fim}
                  onChange={e => setFormReserva({ ...formReserva, fim: e.target.value })}
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Participantes
                <input
                  type="number"
                  min="1"
                  required
                  value={formReserva.participantes}
                  onChange={e => setFormReserva({ ...formReserva, participantes: e.target.value })}
                />
              </label>

              <label>
                Tipo de atividade
                <select
                  value={formReserva.tipoAtividade}
                  onChange={e => setFormReserva({ ...formReserva, tipoAtividade: e.target.value })}
                >
                  <option value="AULA">Aula Teórica</option>
                  <option value="LABORATORIO">Prática em Laboratório</option>
                  <option value="EVENTO">Palestra / Evento</option>
                  <option value="MULTIUSO">Reunião / Oficina</option>
                </select>
              </label>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setErroConflito('')
                  setModalReserva(false)
                }}
              >
                Cancelar
              </button>
              <button type="submit" className="primary-btn">
                Confirmar reserva
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}