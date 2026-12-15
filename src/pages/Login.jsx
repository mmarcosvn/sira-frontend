import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  GraduationCap,
  ArrowRight,
  Building2,
  CalendarCheck2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import './Login.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export function Login() {
  const [modo, setModo] = useState('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [manterConectado, setManterConectado] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(false)
  // Estados do CAPTCHA
  const [captcha, setCaptcha] = useState({
  id: '',
  imagem: ''
  })
  const [captchaResposta, setCaptchaResposta] = useState('')
  const [carregandoCaptcha, setCarregandoCaptcha] = useState(false)

  const { login } = useAuth()

  async function carregarCaptcha() {
  setCarregandoCaptcha(true)
  setCaptchaResposta('')
  setCaptcha({ id: '', imagem: '' })

  try {
    const res = await fetch(
      `${API_URL}/auth/captcha`
    )

    const data = await res.json()

    if (!res.ok) {
      throw new Error('Não foi possível gerar o CAPTCHA.')
    }

    // O desafio retorna apenas o ID e a imagem; a resposta fica no backend.
    setCaptcha({
      id: data.id,
      imagem: data.imagem
    })

  } catch (err) {
    setErro(err.message)
  } finally {
    setCarregandoCaptcha(false)
  }
}

  // Gerar CAPTCHA quando a tela abrir
  useEffect(() => {
    carregarCaptcha()
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setErro('')
    setMensagem('')
    setCarregando(true)

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          senha,
          captchaId: captcha.id,
          captchaResposta
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.erro || 'Não foi possível realizar o login.')
      }

      if (!data.token) {
        throw new Error('O servidor não retornou o token de acesso.')
      }

      login(data)
    } catch (err) {
      setErro(err.message)
      carregarCaptcha()
    } finally {
      setCarregando(false)
    }
  }

  async function handleCadastro(e) {
    e.preventDefault()
    setErro('')
    setMensagem('')

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.')
      return
    }

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    setCarregando(true)

    try {
      const res = await fetch(`${API_URL}/usuarios/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          email,
          senha,
          confirmarSenha,
          captchaId: captcha.id,
          captchaResposta
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.erro || 'Não foi possível realizar o cadastro.')
      }

      setMensagem(data.mensagem || 'Conta criada com sucesso! Agora você já pode entrar.')
      setSenha('')
      setConfirmarSenha('')
      setModo('login')
      carregarCaptcha()
    } catch (err) {
      setErro(err.message)
      carregarCaptcha()
    } finally {
      setCarregando(false)
    }
  }

  function mudarModo(novoModo) {
    setModo(novoModo)
    setErro('')
    setMensagem('')
    setSenha('')
    setConfirmarSenha('')
    carregarCaptcha()
  }

  return (
    <main className="login-page">
      {/* LAYER 1: DYNAMIC BLACK & ORANGE OCEAN WAVES */}
      <div className="login-waves-layer">
        <svg viewBox="0 0 1000 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="oceanWave1" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#050504" />
              <stop offset="58%" stopColor="#17120e" />
              <stop offset="100%" stopColor="#9a3412" />
            </linearGradient>
            <linearGradient id="oceanWave2" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#0f0c09" stopOpacity="0.92" />
              <stop offset="65%" stopColor="#f97316" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id="oceanWave3" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#1c1510" stopOpacity="0.38" />
              <stop offset="78%" stopColor="#ea580c" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#fdba74" stopOpacity="0.48" />
            </linearGradient>
            <linearGradient id="waveRim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fdba74" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#f97316" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          <path
            className="wave-slow"
            fill="url(#oceanWave3)"
            d="M0,0 L895,0 C975,135 805,245 925,385 C1030,515 985,655 875,775 C795,850 895,882 935,900 L0,900 Z"
          />
          <path
            className="wave-medium"
            fill="url(#oceanWave2)"
            d="M0,0 L850,0 C915,155 770,285 880,435 C985,580 925,720 825,825 C775,875 845,890 875,900 L0,900 Z"
          />
          <path
            className="wave-fast"
            fill="url(#oceanWave1)"
            d="M0,0 L815,0 C875,150 740,295 840,450 C940,605 875,740 785,840 C755,880 800,892 825,900 L0,900 Z"
          />
          <path
            className="wave-fast"
            fill="none"
            stroke="url(#waveRim)"
            strokeWidth="2.5"
            d="M815,0 C875,150 740,295 840,450 C940,605 875,740 785,840 C755,880 800,892 825,900"
          />
        </svg>
      </div>

      {/* LEFT PANEL: BRANDING, ARCHITECTURAL FLOOR PLAN & FEATURES */}
      <aside className="login-presentation">
        <div className="login-orb-top" />
        <div className="login-orb-bottom" />

        {/* Architectural Floor Plan (Planta Baixa) */}
        <div className="login-blueprint-wrap">
          <svg className="login-blueprint-svg" viewBox="0 0 820 420" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="planGlow" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#f97316" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#fed7aa" stopOpacity="0.88" />
              </linearGradient>
              <pattern id="archGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#fdba74" strokeWidth="0.4" strokeOpacity="0.22" />
              </pattern>
            </defs>

            <rect x="20" y="20" width="780" height="380" rx="18" fill="url(#archGrid)" />

            <g stroke="#fed7aa" strokeWidth="0.8" strokeOpacity="0.65" fontFamily="monospace" fontSize="9" fill="#fed7aa">
              <line x1="60" y1="42" x2="740" y2="42" />
              <line x1="60" y1="36" x2="60" y2="48" />
              <line x1="740" y1="36" x2="740" y2="48" />
              <text x="400" y="37" textAnchor="middle" letterSpacing="2.5">38.40m • PLANTA BAIXA ARQUITETÔNICA</text>
            </g>

            <g className="blueprint-solid" stroke="url(#planGlow)">
              <path d="M60 65 H520 V105 H740 V315 H610 V365 H210 V320 H60 Z" strokeWidth="3" fill="rgba(249, 115, 22, 0.06)" />
              <path d="M67 72 H513 V112 H733 V308 H603 V358 H217 V313 H67 Z" strokeWidth="1" strokeOpacity="0.75" />
            </g>

            <g stroke="#ffedd5" strokeWidth="2" strokeOpacity="0.8">
              <line x1="67" y1="195" x2="245" y2="195" />
              <path d="M245 195 A 32 32 0 0 1 277 227" strokeWidth="1" strokeDasharray="3 3" fill="none" />
              <line x1="245" y1="195" x2="277" y2="195" strokeWidth="1.5" />

              <line x1="285" y1="72" x2="285" y2="175" />
              <line x1="285" y1="235" x2="285" y2="358" />
              <line x1="513" y1="112" x2="513" y2="308" />

              <line x1="513" y1="210" x2="733" y2="210" />
              <path d="M565 210 A 30 30 0 0 0 595 180" strokeWidth="1" strokeDasharray="3 3" fill="none" />
              <line x1="565" y1="210" x2="565" y2="180" strokeWidth="1.5" />
            </g>

            <g stroke="#fff7ed" strokeWidth="1.1" strokeOpacity="0.6" fill="rgba(249, 115, 22, 0.12)">
              <rect x="105" y="102" width="135" height="46" rx="10" />
              <rect x="122" y="91" width="22" height="6" rx="3" />
              <rect x="160" y="91" width="22" height="6" rx="3" />
              <rect x="198" y="91" width="22" height="6" rx="3" />
              <rect x="122" y="153" width="22" height="6" rx="3" />
              <rect x="160" y="153" width="22" height="6" rx="3" />
              <rect x="198" y="153" width="22" height="6" rx="3" />

              <circle cx="398" cy="212" r="42" />
              <circle cx="398" cy="212" r="12" />
              <line x1="398" y1="170" x2="398" y2="200" />
              <line x1="440" y1="212" x2="410" y2="212" />
              <line x1="398" y1="254" x2="398" y2="224" />
              <line x1="356" y1="212" x2="386" y2="212" />

              <rect x="550" y="132" width="145" height="42" rx="6" />
              <line x1="598" y1="132" x2="598" y2="174" />
              <line x1="646" y1="132" x2="646" y2="174" />

              <path d="M610 315 Q 690 322 680 362 L 610 362 Z" className="blueprint-line" fill="rgba(251, 146, 60, 0.16)" />
            </g>

            {/* Live Room Badges */}
            <g>
              <circle cx="172" cy="125" r="12" fill="#fb923c" fillOpacity="0.45" className="marker-ping" />
              <circle cx="172" cy="125" r="5" fill="#fff" stroke="#ea580c" strokeWidth="2.5" />
              <rect x="132" y="166" width="80" height="17" rx="8.5" fill="#17120e" stroke="#fdba74" strokeWidth="1" />
              <text x="172" y="177.5" textAnchor="middle" fill="#ffedd5" fontSize="8" fontWeight="600">SALA A1 • LIVRE</text>

              <circle cx="622" cy="153" r="11" fill="#f97316" fillOpacity="0.4" className="marker-ping" />
              <circle cx="622" cy="153" r="5" fill="#fff" stroke="#c2410c" strokeWidth="2.5" />
              <rect x="577" y="232" width="90" height="17" rx="8.5" fill="#1c1510" stroke="#fb923c" strokeWidth="1" />
              <text x="622" y="243.5" textAnchor="middle" fill="#fed7aa" fontSize="8" fontWeight="600">LAB B2 • ATIVO</text>
            </g>
          </svg>
        </div>

        {/* Top Logo */}
        <header className="sira-brand">
          <div className="sira-logo">
            <Building2 size={22} strokeWidth={2.2} />
          </div>
          <div className="sira-brand-text">
            <strong>SIRA</strong>
            <span>SISTEMA INTELIGENTE DE RESERVAS</span>
          </div>
        </header>

        {/* Middle Title & Features */}
        <div className="presentation-content">
          <span className="presentation-tag">ORGANIZAÇÃO E INTELIGÊNCIA</span>

          <h1>
            Ambientes
            <br />
            organizados.
            <br />
            <span>Reservas inteligentes.</span>
          </h1>

          <p>
            Simplifique o gerenciamento de espaços, encontre ambientes ideais e organize suas reservas em um único lugar.
          </p>

          <div className="presentation-features">
            <div className="presentation-feature">
              <div className="feature-icon">
                <CalendarCheck2 size={17} />
              </div>
              <div>
                <strong>Gestão de reservas</strong>
                <span>Organização de horários e ambientes</span>
              </div>
            </div>

            <div className="presentation-feature">
              <div className="feature-icon">
                <GraduationCap size={17} />
              </div>
              <div>
                <strong>Ambientes acadêmicos</strong>
                <span>Espaços organizados para cada atividade</span>
              </div>
            </div>

            <div className="presentation-feature">
              <div className="feature-icon">
                <ShieldCheck size={17} />
              </div>
              <div>
                <strong>Acesso seguro</strong>
                <span>Controle e gerenciamento de usuários</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="presentation-footer">
          SIRA • Gestão inteligente de ambientes
        </footer>
      </aside>

      {/* RIGHT PANEL: GLASSMORPHISM FORM */}
      <section className="login-form-section">
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <div className="sira-logo">
              <Building2 size={22} />
            </div>
            <strong>SIRA</strong>
          </div>

          <div className="login-heading">
            <span className="login-welcome">
              {modo === 'login' ? 'BEM-VINDO DE VOLTA' : 'CRIE SUA CONTA'}
            </span>
            <h2>
              {modo === 'login' ? 'Acesse sua conta' : 'Crie sua conta'}
            </h2>
            <p>
              {modo === 'login'
                ? 'Entre com seus dados para continuar.'
                : 'Preencha seus dados institucionais.'}
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div className="login-tabs" role="tablist">
            <div
              className="tab-indicator"
              style={{ transform: modo === 'login' ? 'translateX(0%)' : 'translateX(100%)' }}
            />
            <button
              type="button"
              className={modo === 'login' ? 'active' : ''}
              onClick={() => mudarModo('login')}
            >
              Entrar
            </button>
            <button
              type="button"
              className={modo === 'cadastro' ? 'active' : ''}
              onClick={() => mudarModo('cadastro')}
            >
              Criar conta
            </button>
          </div>

          {erro && (
            <div className="login-message login-error">
              <AlertCircle size={15} />
              <span>{erro}</span>
            </div>
          )}

          {mensagem && (
            <div className="login-message login-success">
              <CheckCircle2 size={15} />
              <span>{mensagem}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {modo === 'login' && (
            <form onSubmit={handleLogin} className="login-form">
              <label className="login-field">
                <span>E-mail</span>
                <div className="login-input-wrapper">
                  <Mail size={15} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="seu.email@gmail.com"
                  />
                </div>
              </label>

              <label className="login-field">
                <span>Senha</span>
                <div className="login-input-wrapper">
                  <LockKeyhole size={15} />
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    required
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    placeholder="Digite sua senha"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                  >
                    {mostrarSenha ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>


              {/* CAPTCHA */}
              <div className="login-field">
                <span>Verificação de segurança</span>

                <div className="captcha-image-container" aria-live="polite">
                  {carregandoCaptcha || !captcha.imagem ? (
                    <span>Gerando imagem de verificação...</span>
                  ) : (
                    <img
                      className="captcha-image"
                      src={`data:image/png;base64,${captcha.imagem}`}
                      alt="Código CAPTCHA com seis letras e números"
                    />
                  )}
                  <ShieldCheck size={18} />
                </div>

                <div className="login-input-wrapper">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    value={captchaResposta}
                    onChange={e => setCaptchaResposta(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    placeholder="Digite as letras e números da imagem"
                  />
                </div>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={carregarCaptcha}
                  disabled={carregando || carregandoCaptcha}
                >
                  Atualizar imagem
                </button>
              </div>


              <div className="login-options">
                <label className="remember-option">
                  <input
                    type="checkbox"
                    checked={manterConectado}
                    onChange={e => setManterConectado(e.target.checked)}
                  />
                  <span>Manter conectado</span>
                </label>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={() => setMensagem('Informe seu e-mail para solicitar a redefinição junto ao gestor.')}
                >
                  Esqueci minha senha
                </button>
              </div>

              <button type="submit" className="login-submit" disabled={carregando}>
                <span>{carregando ? 'Autenticando...' : 'Entrar no sistema'}</span>
                {!carregando && <ArrowRight size={15} color="#fdba74" />}
              </button>
            </form>
          )}

          {/* REGISTER FORM */}
          {modo === 'cadastro' && (
            <form onSubmit={handleCadastro} className="login-form">
              <label className="login-field">
                <span>Nome completo</span>
                <div className="login-input-wrapper">
                  <UserRound size={15} />
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    placeholder="Digite seu nome completo"
                  />
                </div>
              </label>

              <label className="login-field">
                <span>E-mail</span>
                <div className="login-input-wrapper">
                  <Mail size={15} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="seu.email@gmail.com"
                  />
                </div>
              </label>

              <label className="login-field">
                <span>Senha</span>
                <div className="login-input-wrapper">
                  <LockKeyhole size={15} />
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    required
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    placeholder="Crie uma senha (mín. 6 caracteres)"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                  >
                    {mostrarSenha ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              <label className="login-field">
                <span>Confirmar senha</span>
                <div className="login-input-wrapper">
                  <LockKeyhole size={15} />
                  <input
                    type="password"
                    required
                    value={confirmarSenha}
                    onChange={e => setConfirmarSenha(e.target.value)}
                    placeholder="Digite sua senha novamente"
                  />
                </div>
              </label>


              {/* CAPTCHA DO CADASTRO */}
              <div className="login-field">
                <span>Verificação de segurança</span>

                <div className="captcha-image-container" aria-live="polite">
                  {carregandoCaptcha || !captcha.imagem ? (
                    <span>Gerando imagem de verificação...</span>
                  ) : (
                    <img
                      className="captcha-image"
                      src={`data:image/png;base64,${captcha.imagem}`}
                      alt="Código CAPTCHA com seis letras e números"
                    />
                  )}
                  <ShieldCheck size={18} />
                </div>

                <div className="login-input-wrapper">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    value={captchaResposta}
                    onChange={e => setCaptchaResposta(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    placeholder="Digite as letras e números da imagem"
                  />
                </div>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={carregarCaptcha}
                  disabled={carregando || carregandoCaptcha}
                >
                  Atualizar imagem
                </button>

                </div>

              <button type="submit" className="login-submit" disabled={carregando}>
                <span>{carregando ? 'Criando conta...' : 'Cadastrar no sistema'}</span>
                {!carregando && <ArrowRight size={15} color="#fdba74" />}
              </button>
            </form>
          )}

          <div className="login-bottom">
            <span>
              Ao acessar, você utiliza a plataforma de gestão de ambientes SIRA.
            </span>
          </div>
        </div>
      </section>
    </main>
  )
}
