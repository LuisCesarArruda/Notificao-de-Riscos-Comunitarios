import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { authApi } from '../services/authApi'
import { useAuthStore } from '../store/authStore'
import styles from './AuthPage.module.css'

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore(s => s.setAuth)
  const [form, setForm] = useState({ name: '', email: '', password: '', city: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.register(form)
      
      const { accessToken, user } = await authApi.login({
        email: form.email,
        password: form.password,
      })
      setAuth(user, accessToken)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar conta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <ShieldAlert size={32} color="var(--color-primary)" />
          <h1 className={styles.title}>Criar conta</h1>
        </div>
        <p className={styles.subtitle}>Junte-se à comunidade e ajude a tornar sua região mais segura.</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Nome completo</label>
            <input name="name" className="input" placeholder="João Silva"
              value={form.name} onChange={handleChange} required minLength={2} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>E-mail</label>
            <input name="email" type="email" className="input" placeholder="seu@email.com"
              value={form.email} onChange={handleChange} required />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Senha</label>
            <input name="password" type="password" className="input" placeholder="Mínimo 6 caracteres"
              value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Cidade (opcional)</label>
            <input name="city" className="input" placeholder="Ex: Juazeiro do Norte"
              value={form.city} onChange={handleChange} />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '.75rem' }}>
            {loading ? 'Criando conta…' : 'Criar conta'}
          </button>
        </form>

        <p className={styles.footer}>
          Já tem conta?{' '}
          <Link to="/login" className={styles.link}>Entrar</Link>
        </p>
      </div>
    </div>
  )
}
