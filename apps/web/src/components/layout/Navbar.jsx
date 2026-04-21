import { Link, useNavigate } from 'react-router-dom'
import { ShieldAlert, Bell, User, LogOut } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useNotificationStore } from '../../store/notificationStore'
import styles from './Navbar.module.css'

export default function Navbar({ onOpenNotifications }) {
  const { user, logout } = useAuthStore()
  const notifications = useNotificationStore(s => s.notifications)
  const unread = notifications.filter(n => !n.read).length
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.brand}>
        <ShieldAlert size={22} />
        <span>Risco Comunitário</span>
      </Link>

      <div className={styles.actions}>
        <button
          className={styles.iconBtn}
          onClick={onOpenNotifications}
          aria-label="Notificações"
        >
          <Bell size={20} />
          {unread > 0 && <span className={styles.badge}>{unread}</span>}
        </button>

        <Link to="/profile" className={styles.iconBtn} aria-label="Perfil">
          <User size={20} />
        </Link>

        <button className={styles.iconBtn} onClick={handleLogout} aria-label="Sair">
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  )
}
