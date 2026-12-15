import React from 'react'
import { useAuth } from '../context/AuthContext'
import { LogOut, ShieldCheck, Mail } from 'lucide-react'

export function Perfil() {
  const { user, logout } = useAuth()

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">CONTA INSTITUCIONAL</span>
          <h1>Meu Perfil</h1>
          <p>Gerencie suas informações de acesso na plataforma SIRA.</p>
        </div>
      </div>

      <div className="panel" style={{ maxWidth: '620px' }}>
        <div
          style={{
            display: 'flex',
            gap: '20px',
            alignItems: 'center',
            marginBottom: '28px',
            paddingBottom: '22px',
            borderBottom: '1px solid #f4f4f5'
          }}
        >
          <div
            style={{
              width: '76px',
              height: '76px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #18181b 0%, #ea580c 100%)',
              border: '1px solid rgba(251, 146, 60, 0.45)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '30px',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              boxShadow: '0 12px 24px -6px rgba(234, 88, 12, 0.38)'
            }}
          >
            {user?.nome?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '20px', color: '#09090b' }}>
              {user?.nome}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '7px' }}>
              <span className="status confirmed">{user?.role}</span>
              <span style={{ fontSize: '11px', color: '#71717a', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={14} color="#ea580c" /> Acesso verificado
              </span>
            </div>
          </div>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>E-mail institucional</span>
            <input disabled value={user?.email || ''} />
          </label>
          <label className="field">
            <span>Senha</span>
            <input disabled type="password" value="••••••••••••" />
          </label>
        </div>

        <button
          className="secondary-btn"
          onClick={logout}
          style={{ marginTop: '14px', color: '#e11d48', borderColor: '#fecdd3' }}
        >
          <LogOut size={16} /> Sair da conta
        </button>
      </div>
    </section>
  )
}
