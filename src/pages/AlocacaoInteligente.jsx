import React, { useState } from 'react'
import {
  Sparkles, Search, CheckCircle2, Info, CalendarCheck2,
  Trophy, Users, MapPin, Monitor, Presentation, Volume2, Mic, Wind, Tv
} from 'lucide-react'
import { api } from '../services/api'
import { Field } from '../components/UI'

function obterDataLocal() {
  const agora = new Date()
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`
}

const hoje = obterDataLocal()

const RECURSOS_RAPIDOS = [
  { id: 'PROJETOR', label: 'Projetor', icon: Presentation },
  { id: 'COMPUTADORES', label: 'Computadores', icon: Monitor },
  { id: 'AR_CONDICIONADO', label: 'Ar-condicionado', icon: Wind },
  { id: 'QUADRO', label: 'Quadro', icon: Tv },
  { id: 'SOM', label: 'Som', icon: Volume2 },
  { id: 'MICROFONE', label: 'Microfone', icon: Mic }
]

export function AlocacaoInteligente({ onReservar }) {
  const [formRec, setFormRec] = useState({
    data: hoje,
    inicio: '08:00',
    fim: '10:00',
    participantes: 20,
    turno: 'MANHÃ',
    tipoAtividade: 'AULA'
  })
  const [recursosSelecionados, setRecursosSelecionados] = useState(['PROJETOR'])
  const [recomendacoes, setRecomendacoes] = useState([])
  const [loading, setLoading] = useState(false)
  const [buscou, setBuscou] = useState(false)

  function toggleRecurso(id) {
    setRecursosSelecionados(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  async function submit(e) {
    e.preventDefault()
    if (formRec.fim <= formRec.inicio) {
      alert('O horário de término deve ser posterior ao horário de início.')
      return
    }
    setLoading(true)
    try {
      const lista = await api.recomendarSalas({
        ...formRec,
        participantes: Number(formRec.participantes),
        recursos: recursosSelecionados,
        recursosDesejados: recursosSelecionados
      })
      
      setRecomendacoes(lista || [])
      setBuscou(true)
    } catch (err) {
      alert(err.message || 'Erro ao buscar recomendações.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rec-studio">
      <div className="page-heading">
        <div>
          <span className="eyebrow">MOTOR DE COMPATIBILIDADE</span>
          <h1>Alocação Inteligente de Espaços</h1>
          <p>Defina os requisitos da atividade e compare os melhores ambientes disponíveis.</p>
        </div>
        <div className="ai-chip">
          <Sparkles size={15} /> Análise de conflitos e capacidade ativa
        </div>
      </div>

      {/* Painel Superior de Configuração Horizontal */}
      <form className="panel rec-top-bar" onSubmit={submit}>
        <div className="rec-inputs-row">
          <Field label="Data da atividade">
            <input
              type="date"
              required
              min={hoje}
              value={formRec.data}
              onChange={e => setFormRec({ ...formRec, data: e.target.value })}
            />
          </Field>

          <Field label="Início">
            <input
              type="time"
              required
              value={formRec.inicio}
              onChange={e => setFormRec({ ...formRec, inicio: e.target.value })}
            />
          </Field>

          <Field label="Término">
            <input
              type="time"
              required
              value={formRec.fim}
              onChange={e => setFormRec({ ...formRec, fim: e.target.value })}
            />
          </Field>

          <Field label="Participantes">
            <input
              type="number"
              min="1"
              required
              value={formRec.participantes}
              onChange={e => setFormRec({ ...formRec, participantes: e.target.value })}
            />
          </Field>

          <Field label="Turno">
            <select
              value={formRec.turno}
              onChange={e => setFormRec({ ...formRec, turno: e.target.value })}
            >
              <option>MANHÃ</option>
              <option>TARDE</option>
              <option>NOITE</option>
            </select>
          </Field>

          <Field label="Tipo de atividade">
            <select
              value={formRec.tipoAtividade}
              onChange={e => setFormRec({ ...formRec, tipoAtividade: e.target.value })}
            >
              <option>AULA</option>
              <option>LABORATORIO</option>
              <option>EVENTO</option>
              <option>MULTIUSO</option>
            </select>
          </Field>
        </div>

        {/* Seleção Visual de Recursos por Botões */}
        <div className="rec-resources-bar">
          <div className="rec-resources-group">
            <span className="rec-resources-label">Equipamentos necessários:</span>
            <div className="resource-chips">
              {RECURSOS_RAPIDOS.map(rec => {
                const ativo = recursosSelecionados.includes(rec.id)
                return (
                  <button
                    key={rec.id}
                    type="button"
                    className={`res-chip ${ativo ? 'active' : ''}`}
                    onClick={() => toggleRecurso(rec.id)}
                  >
                    <rec.icon size={14} /> {rec.label}
                  </button>
                )
              })}
            </div>
          </div>

          <button className="primary-btn rec-submit-btn" disabled={loading}>
            <Search size={16} />
            {loading ? 'Analisando salas...' : 'Encontrar melhores salas'}
          </button>
        </div>
      </form>

      {/* Área de Resultados em Pódio (Colunas Lado a Lado) */}
      {!buscou ? (
        <div className="empty-state">
          <div className="empty-icon"><Sparkles size={24} /></div>
          <h3>Pronto para recomendar</h3>
          <p>Ajuste o horário, número de alunos e equipamentos acima para gerar o ranking de salas disponíveis.</p>
        </div>
      ) : recomendacoes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Info size={24} /></div>
          <h3>Nenhum ambiente livre nesse horário</h3>
          <p>Todas as salas compatíveis já possuem reserva confirmada ou não atendem à lotação mínima.</p>
        </div>
      ) : (
        <div className="podium-section animate-fade-in">
          <div className="results-head">
            <div>
              <span className="eyebrow">RANKING DE COMPATIBILIDADE</span>
              <h2>Ambientes recomendados para {formRec.participantes} pessoas</h2>
            </div>
            <span className="count-pill">{recomendacoes.length} opções livres</span>
          </div>

          <div className="podium-grid">
            {recomendacoes.map((item, idx) => {
              const sala = item.sala || item
              const pontuacao = Math.min(100, Math.round(item.pontuacao || 0))
              const motivos = item.motivos || []
              const melhor = idx === 0

              return (
                <article className={`podium-card ${melhor ? 'is-winner' : ''}`} key={sala.id || idx}>
                  <div className="podium-card-head">
                    <span className={`rank-badge ${melhor ? 'gold' : ''}`}>
                      {melhor ? <><Trophy size={13} /> 1ª Escolha · Ideal</> : `#${idx + 1} Alternativa`}
                    </span>
                    <div className="match-pill">{pontuacao}% compatível</div>
                  </div>

                  <div className="podium-room-title">
                    <h3>{sala.nome}</h3>
                    <p>
                      <MapPin size={13} /> {sala.localizacao || 'Unidade'} · <Users size={13} /> {sala.capacidade} lugares
                    </p>
                  </div>

                  <div className="match-line">
                    <span style={{ width: `${pontuacao}%` }} />
                  </div>

                  <div className="recommend-status">
                    <CheckCircle2 size={14} /> Livre de {formRec.inicio} às {formRec.fim}
                  </div>

                  <ul className="reasons">
                    {motivos.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>

                  {onReservar && (
                    <button
                      type="button"
                      className={melhor ? 'primary-btn full-btn' : 'outline-btn full-btn'}
                      style={{ marginTop: 'auto', paddingTop: '11px' }}
                      onClick={() =>
                        onReservar(sala.id, {
                          ...formRec,
                          recursos: recursosSelecionados.join(',')
                        })
                      }
                    >
                      <CalendarCheck2 size={15} /> Reservar {sala.nome}
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}