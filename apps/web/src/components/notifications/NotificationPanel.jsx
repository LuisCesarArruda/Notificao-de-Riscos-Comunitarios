import { X, Bell, Clock } from 'lucide-react'
import { useNotificationStore } from '../../store/notificationStore'
import styles from './NotificationPanel.module.css'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `${mins}min atrás`
  return `${Math.floor(mins / 60)}h atrás`
}

export default function NotificationPanel({ onClose }) {
  const { notifications, markAllRead } = useNotificationStore()

  function handleOpen() {
    markAllRead()
  }

  return (
    <div className={styles.panel} onClick={handleOpen}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <Bell size={18} />
          <h2 className={styles.title}>Notificações</h2>
        </div>
        <button className="btn btn-ghost" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className={styles.list}>
        {notifications.length === 0 && (
          <div className={styles.empty}>
            <Bell size={32} opacity={.3} />
            <p>Nenhuma notificação ainda.</p>
            <p className={styles.hint}>Habilite sua localização para receber alertas próximos.</p>
          </div>
        )}

        {notifications.map((n, i) => (
          <div
            key={i}
            className={`${styles.item} ${!n.read ? styles.unread : ''}`}
          >
            <span
              className={styles.dot}
              style={{ background: n.categoryColor || '#ef4444' }}
            />
            <div className={styles.content}>
              <p className={styles.itemTitle}>{n.title}</p>
              <p className={styles.itemDesc}>{n.description?.slice(0, 80)}</p>
              <div className={styles.meta}>
                <Clock size={11} />
                <span>{timeAgo(n.receivedAt)}</span>
                {n.categoryLabel && <span>· {n.categoryLabel}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
