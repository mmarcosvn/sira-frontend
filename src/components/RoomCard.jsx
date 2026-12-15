import React from 'react'
import { DoorOpen, MapPin, Users, Monitor, ChevronRight } from 'lucide-react'

export function RoomCard({ sala, onEdit }) {

  const tipos = {
  AULA: 'Sala de aula',
  LABORATORIO: 'Laboratório',
  EVENTO: 'Eventos',
  MULTIUSO: 'Multiuso'
}

const tipoFormatado = tipos[sala.tipoAtividade] || sala.tipoAtividade || 'Não informado'

  return (
    <div className="room-card">
      <div className="room-card-top">
        <div className="room-symbol"><DoorOpen size={20}/></div>
        <span className={`status ${sala.ativa ? 'confirmed' : 'cancelled'}`}>{sala.ativa ? 'ATIVA' : 'INATIVA'}</span>
      </div>
      <h3>{sala.nome}</h3>
      <p><MapPin size={14}/>{sala.localizacao || 'Local não informado'}</p>
      <div className="room-meta">
        <span><Users size={15}/>{sala.capacidade} lugares</span>
        <span><Monitor size={15}/>{tipoFormatado}</span>
      </div>
      <div className="resource-tags">
        {(sala.recursos || '')
          .split(',')
          .map(x => x.trim())
          .filter(Boolean)
          .slice(0, 3)
          .map(x => <span key={x}>{x}</span>)
      }
      </div>
      <div className="room-shifts">Turnos: {sala.turnosDisponiveis || 'MANHÃ,TARDE,NOITE'}</div>
      <button
        type="button"
        className="room-edit"
        onClick={onEdit}
        aria-label={`Editar ambiente ${sala.nome}`}
      >
        Editar ambiente <ChevronRight size={15}/>
      </button>
    </div>
  )
}