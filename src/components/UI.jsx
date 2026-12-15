
import React, { useId } from 'react'
import { X } from 'lucide-react'

export function Modal({ title, close, children }) {
  const tituloId = useId()

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => e.target === e.currentTarget && close()}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
      >
        <div className="modal-head">
          <h2 id={tituloId}>{title}</h2>

          <button
            className="icon-button"
            onClick={close}
            aria-label="Fechar janela"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function Empty({ text }) {
  return (
    <div className="empty-row" role="status">
      {text}
    </div>
  )
}

export function Stat({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} aria-hidden="true" />
      </div>

      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  )
}
