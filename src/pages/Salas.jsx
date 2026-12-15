import React, { useState } from 'react'
import { Plus, Users, MapPin, Pencil, Trash2, Monitor, Presentation, Mic2, LayoutGrid } from 'lucide-react'
import { Empty, Modal } from '../components/UI'

const SALA_VAZIA = {
  nome: '',
  capacidade: 30,
  tipoAtividade: 'AULA',
  recursos: 'PROJETOR, AR_CONDICIONADO, WI_FI',
  turnosDisponiveis: 'MANHA,TARDE,NOITE',
  localizacao: '',
  ativa: true
}

export function Salas({ salas, onSalvarSala, onExcluirSala }) {
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(SALA_VAZIA)

  function abrirNova() {
    setEditando(null)
    setForm(SALA_VAZIA)
    setModalAberto(true)
  }

  function abrirEdicao(sala) {
    setEditando(sala)
    setForm({
      ...sala,
      localizacao: sala.localizacao || '',
      recursos: sala.recursos || '',
      turnosDisponiveis: sala.turnosDisponiveis || 'MANHA,TARDE,NOITE'
    })
    setModalAberto(true)
  }

  function confirmarExclusao(sala) {
    if (window.confirm(`Deseja realmente excluir o ambiente "${sala.nome}"? Ele não aparecerá mais para novas reservas.`)) {
      onExcluirSala(sala)
    }
  }

  async function submit(e) {
    e.preventDefault()
    const ok = await onSalvarSala(
      { ...form, capacidade: Number(form.capacidade) },
      Boolean(editando)
    )
    if (ok !== false) {
      setModalAberto(false)
    }
  }

  function iconeSala(tipo) {
    if (tipo === 'LABORATORIO') return <Monitor size={18} />
    if (tipo === 'EVENTO') return <Mic2 size={18} />
    if (tipo === 'MULTIUSO') return <LayoutGrid size={18} />
    return <Presentation size={18} />
  }

  return (
    <section className="page-section">
      <div className="page-head">
        <div>
          <span className="eyebrow">INFRAESTRUTURA DA UNIDADE</span>
          <h1>Ambientes &amp; Laboratórios</h1>
          <p>Gerencie salas de aula, laboratórios técnicos, capacidades e equipamentos.</p>
        </div>

        <button className="primary-btn" onClick={abrirNova}>
          <Plus size={16} /> Novo ambiente
        </button>
      </div>

      {salas.length === 0 ? (
        <Empty text="Nenhum ambiente ativo cadastrado." />
      ) : (
        <div className="salas-grid">
          {salas.map(s => (
            <article className="sala-card" key={s.id}>
              <div className="sala-card-top">
                <span className="sala-sector">{s.localizacao || 'SETOR GERAL'}</span>
                <span className="sala-type-badge">{s.tipoAtividade}</span>
              </div>

              <div className="sala-card-title">
                <div className="sala-icon">{iconeSala(s.tipoAtividade)}</div>
                <div>
                  <h3>{s.nome}</h3>
                  <small><Users size={13} /> Capacidade: {s.capacidade} pessoas</small>
                </div>
              </div>

              <div className="resource-tags">
                {(s.recursos || 'PADRÃO').split(',').map(r => (
                  <span key={r}>{r.trim()}</span>
                ))}
              </div>

              <div className="sala-card-footer">
                <span className="sala-turnos">
                  Turnos: <b>{s.turnosDisponiveis}</b>
                </span>

                <div className="sala-actions">
                  <button
                    type="button"
                    className="outline-btn"
                    onClick={() => abrirEdicao(s)}
                  >
                    <Pencil size={14} /> Editar
                  </button>

                  {onExcluirSala && (
                    <button
                      type="button"
                      className="danger-btn"
                      onClick={() => confirmarExclusao(s)}
                    >
                      <Trash2 size={14} /> Excluir
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalAberto && (
        <Modal
          title={editando ? `Editar ${editando.nome}` : 'Cadastrar novo ambiente'}
          close={() => setModalAberto(false)}
        >
          <form className="modal-form" onSubmit={submit}>
            <label>
              Nome do ambiente
              <input
                required
                placeholder="Ex: Laboratório de Informática 03"
                value={form.nome}
                onChange={e => setForm({ ...form, nome: e.target.value })}
              />
            </label>

            <div className="form-row">
              <label>
                Capacidade (lugares)
                <input
                  type="number"
                  min="1"
                  required
                  value={form.capacidade}
                  onChange={e => setForm({ ...form, capacidade: e.target.value })}
                />
              </label>

              <label>
                Tipo de ambiente
                <select
                  value={form.tipoAtividade}
                  onChange={e => setForm({ ...form, tipoAtividade: e.target.value })}
                >
                  <option value="AULA">Sala de Aula</option>
                  <option value="LABORATORIO">Laboratório</option>
                  <option value="EVENTO">Auditório / Evento</option>
                  <option value="MULTIUSO">Sala Multiuso</option>
                </select>
              </label>
            </div>

            <label>
              Localização / Bloco
              <input
                placeholder="Ex: Bloco B - 2º Andar"
                value={form.localizacao}
                onChange={e => setForm({ ...form, localizacao: e.target.value })}
              />
            </label>

            <label>
              Recursos disponíveis (separados por vírgula)
              <input
                placeholder="PROJETOR, COMPUTADORES, AR_CONDICIONADO"
                value={form.recursos}
                onChange={e => setForm({ ...form, recursos: e.target.value })}
              />
            </label>

            <label>
              Turnos disponíveis
              <input
                placeholder="MANHA,TARDE,NOITE"
                value={form.turnosDisponiveis}
                onChange={e => setForm({ ...form, turnosDisponiveis: e.target.value })}
              />
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary-btn" onClick={() => setModalAberto(false)}>
                Cancelar
              </button>
              <button type="submit" className="primary-btn">
                {editando ? 'Salvar alterações' : 'Cadastrar ambiente'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}