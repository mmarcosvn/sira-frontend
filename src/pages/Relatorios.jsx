import React, { useState, useMemo } from 'react'
import { FileSpreadsheet, Printer, Filter, Calendar, Clock, Award, XCircle } from 'lucide-react'
import { Field, Empty } from '../components/UI'

export function Relatorios({ reservas, salas }) {
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [salaFiltro, setSalaFiltro] = useState('')
  const [statusFiltro, setStatusFiltro] = useState('TODAS')

  // Filtra as reservas conforme os critérios escolhidos
  const filtradas = useMemo(() => {
    return reservas.filter(r => {
      if (dataInicio && r.data < dataInicio) return false
      if (dataFim && r.data > dataFim) return false
      if (salaFiltro && String(r.sala?.id) !== salaFiltro) return false
      if (statusFiltro !== 'TODAS' && r.status !== statusFiltro) return false
      return true
    })
  }, [reservas, dataInicio, dataFim, salaFiltro, statusFiltro])

  // Calcula indicadores gerenciais do relatório
  const metricas = useMemo(() => {
    const confirmadas = filtradas.filter(r => r.status === 'CONFIRMADA')
    const canceladas = filtradas.filter(r => r.status === 'CANCELADA')

    // Soma total de horas alocadas
    const totalMinutos = confirmadas.reduce((acc, r) => {
      if (!r.inicio || !r.fim) return acc
      const [h1, m1] = r.inicio.split(':').map(Number)
      const [h2, m2] = r.fim.split(':').map(Number)
      return acc + Math.max(0, (h2 * 60 + m2) - (h1 * 60 + m1))
    }, 0)

    // Descobre a sala mais requisitada
    const contagemSalas = {}
    confirmadas.forEach(r => {
      const nome = r.sala?.nome || 'Não identificada'
      contagemSalas[nome] = (contagemSalas[nome] || 0) + 1
    })
    const salaTop = Object.entries(contagemSalas).sort((a, b) => b[1] - a[1])[0]

    return {
      total: filtradas.length,
      confirmadas: confirmadas.length,
      horasTotais: (totalMinutos / 60).toFixed(1),
      taxaCancelamento: filtradas.length
        ? Math.round((canceladas.length / filtradas.length) * 100)
        : 0,
      salaMaisUsada: salaTop ? `${salaTop[0]} (${salaTop[1]}x)` : '—'
    }
  }, [filtradas])

  // Exporta os dados filtrados para CSV compatível com Excel (UTF-8 com BOM)
  function exportarCSV() {
    if (filtradas.length === 0) return

    const cabecalho = [
      'Data',
      'Início',
      'Fim',
      'Turno',
      'Sala',
      'Atividade',
      'Responsável',
      'Participantes',
      'Status'
    ]

    const linhas = filtradas.map(r => [
      r.data,
      r.inicio?.slice(0, 5),
      r.fim?.slice(0, 5),
      r.turno || '',
      `"${(r.sala?.nome || '').replace(/"/g, '""')}"`,
      `"${(r.atividade || '').replace(/"/g, '""')}"`,
      `"${(r.responsavel || '').replace(/"/g, '""')}"`,
      r.participantes || 0,
      r.status
    ])

    const conteudo = '\uFEFF' + [cabecalho.join(';'), ...linhas.map(l => l.join(';'))].join('\n')
    const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `relatorio-reservas-sira-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="report-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">INTELIGÊNCIA E AUDITORIA</span>
          <h1>Relatório de ocupação e reservas</h1>
          <p>Analise o histórico de uso dos espaços e exporte dados para planejamento acadêmico.</p>
        </div>

        <div className="report-actions no-print">
          <button type="button" className="outline-btn" onClick={() => window.print()}>
            <Printer size={16} /> Imprimir / PDF
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={exportarCSV}
            disabled={filtradas.length === 0}
          >
            <FileSpreadsheet size={16} /> Exportar Excel (CSV)
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="panel filter-panel no-print">
        <div className="filter-title">
          <Filter size={15} />
          <strong>Filtros do relatório</strong>
        </div>
        <div className="report-filters">
          <Field label="Data inicial">
            <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)} />
          </Field>
          <Field label="Data final">
            <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)} />
          </Field>
          <Field label="Ambiente">
            <select value={salaFiltro} onChange={e => setSalaFiltro(e.target.value)}>
              <option value="">Todas as salas</option>
              {salas.map(s => (
                <option key={s.id} value={s.id}>{s.nome}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select value={statusFiltro} onChange={e => setStatusFiltro(e.target.value)}>
              <option value="TODAS">Todas</option>
              <option value="CONFIRMADA">Confirmadas</option>
              <option value="CANCELADA">Canceladas</option>
            </select>
          </Field>
        </div>
      </div>

      {/* Resumo Executivo (KPIs) */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Calendar size={18} /></div>
          <span>Reservas no período</span>
          <strong>{metricas.total}</strong>
          <small>{metricas.confirmadas} confirmadas</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><Clock size={18} /></div>
          <span>Carga horária alocada</span>
          <strong>{metricas.horasTotais}h</strong>
          <small>Horas de uso efetivo</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><Award size={18} /></div>
          <span>Ambiente mais demandado</span>
          <strong style={{ fontSize: '18px' }}>{metricas.salaMaisUsada}</strong>
          <small>Maior frequência no filtro</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><XCircle size={18} /></div>
          <span>Taxa de cancelamento</span>
          <strong>{metricas.taxaCancelamento}%</strong>
          <small>Reservas canceladas no período</small>
        </div>
      </div>

      {/* Tabela Analítica */}
      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Detalhamento das alocações</h3>
            <p>Registros ordenados cronologicamente conforme os filtros aplicados.</p>
          </div>
          <span className="count-pill">{filtradas.length} registros</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>DATA</th>
                <th>HORÁRIO / TURNO</th>
                <th>AMBIENTE</th>
                <th>ATIVIDADE</th>
                <th>RESPONSÁVEL</th>
                <th>LOT.</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map(r => (
                <tr key={r.id}>
                  <td>
                    <b>{r.data ? new Date(`${r.data}T12:00:00`).toLocaleDateString('pt-BR') : '—'}</b>
                  </td>
                  <td>
                    {r.inicio?.slice(0, 5)} – {r.fim?.slice(0, 5)}
                    <small>{r.turno}</small>
                  </td>
                  <td>{r.sala?.nome}</td>
                  <td><b>{r.atividade}</b></td>
                  <td>{r.responsavel}</td>
                  <td>{r.participantes}/{r.sala?.capacidade || '?'}</td>
                  <td>
                    <span className={`status ${r.status === 'CONFIRMADA' ? 'confirmed' : 'cancelled'}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtradas.length === 0 && (
            <Empty text="Nenhuma reserva encontrada para os filtros selecionados." />
          )}
        </div>
      </div>
    </section>
  )
}