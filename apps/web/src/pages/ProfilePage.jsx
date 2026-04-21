import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, ShieldAlert, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { userApi } from '../services/occurrenceApi'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import styles from './ProfilePage.module.css'

const STATUS_LABEL = {
  PENDING: { label: 'Pendente', color: '#f97316', Icon: Clock },
  ACTIVE: { label: 'Ativo', color: '#22c55e', Icon: CheckCircle },
  EXPIRED: { label: 'Expirado', color: '#94a3b8', Icon: AlertCircle },
  REJECTED: { label: 'Rejeitado', color: '#ef4444', Icon: XCircle },
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const hours = Math.floor(diff / 3_600_000)
  if (hours < 1) return 'menos de 1h'
  if (hours < 24) return `${hours}h atrás`
  return `${Math.floor(hours / 24)}d atrás`
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user, setAuth } = useAuthStore()

  const [radius, setRadius] = useState(user?.notifyRadius ?? 2000)
  const [saved, setSaved] = useState(false)

  const { data: occurrences = [], isLoading } = useQuery({
    queryKey: ['my-occurrences'],
    queryFn: userApi.myOccurrences,
  })

  const updateMutation = useMutation({
    mutationFn: (data) => api.patch('/users/me', data).then(r => r.data),
    onSuccess: (updated) => {
      setAuth(updated, useAuthStore.getState().accessToken)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      qc.invalidateQueries({ queryKey: ['my-occurrences'] })
    },
  })

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>
          <ArrowLeft size={18} />
        </button>
        <h1 className={styles.title}>Perfil</h1>
      </header>


      <section className={styles.section}>
        <div className={styles.avatar}>
          <ShieldAlert size={28} color="var(--color-primary)" />
        </div>
        <div>
          <p className={styles.name}>{user?.name}</p>
          <p className={styles.email}>{user?.email}</p>
          {user?.city && <p className={styles.city}>{user.city}</p>}
        </div>
      </section>


      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>Raio de notificação</h2>
        <div className={styles.radiusRow}>
          <input
            type="range"
            min={500}
            max={10000}
            step={500}
            value={radius}
            onChange={e => setRadius(Number(e.target.value))}
            className={styles.slider}
          />
          <span className={styles.radiusValue}>{(radius / 1000).toFixed(1)} km</span>
        </div>
        <p className={styles.hint}>
          Você receberá alertas de ocorrências dentro deste raio da sua posição atual.
        </p>
        <button
          className="btn btn-primary"
          style={{ marginTop: '.5rem' }}
          disabled={updateMutation.isPending}
          onClick={() => updateMutation.mutate({ notifyRadius: radius })}
        >
          {saved ? '✓ Salvo!' : updateMutation.isPending ? 'Salvando…' : 'Salvar configurações'}
        </button>
      </section>


      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>
          Minhas ocorrências
          <span className={styles.count}>{occurrences.length}</span>
        </h2>

        {isLoading && <p className={styles.loading}>Carregando…</p>}

        {!isLoading && occurrences.length === 0 && (
          <p className={styles.empty}>
            Você ainda não registrou nenhuma ocorrência.{' '}
            <Link to="/" className={styles.link}>Ir para o mapa</Link>
          </p>
        )}

        <div className={styles.list}>
          {occurrences.map(occ => {
            const st = STATUS_LABEL[occ.status] || STATUS_LABEL.PENDING
            const Icon = st.Icon
            return (
              <div key={occ.id} className={styles.item}>
                <span
                  className={styles.catDot}
                  style={{ background: occ.category?.color || '#94a3b8' }}
                />
                <div className={styles.itemContent}>
                  <div className={styles.itemTop}>
                    <span className={styles.itemTitle}>{occ.title}</span>
                    <span
                      className={styles.statusBadge}
                      style={{ color: st.color, background: st.color + '18' }}
                    >
                      <Icon size={11} />
                      {st.label}
                    </span>
                  </div>
                  <p className={styles.itemDesc}>{occ.description?.slice(0, 80)}…</p>
                  <div className={styles.itemMeta}>
                    <span>{occ.category?.label}</span>
                    <span>·</span>
                    <span>{timeAgo(occ.createdAt)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
