import { ThumbsUp, ThumbsDown, Clock } from 'lucide-react'
import { useVote } from '../../hooks/useOccurrences'
import { useAuthStore } from '../../store/authStore'
import styles from './OccurrencePopup.module.css'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 60) return `${mins}min atrás`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h atrás`
  return `${Math.floor(hours / 24)}d atrás`
}

export default function OccurrencePopup({ occurrence }) {
  const { user } = useAuthStore()
  const vote = useVote()

  return (
    <div className={styles.wrapper}>
      <span
        className={styles.badge}
        style={{ background: occurrence.categoryColor + '22', color: occurrence.categoryColor }}
      >
        {occurrence.categoryLabel}
      </span>

      <h3 className={styles.title}>{occurrence.title}</h3>
      <p className={styles.desc}>{occurrence.description}</p>

      <div className={styles.meta}>
        <Clock size={12} />
        <span>{timeAgo(occurrence.createdAt)}</span>
        {occurrence.distance_meters && (
          <span>· {Math.round(occurrence.distance_meters)}m</span>
        )}
      </div>

      {user && (
        <div className={styles.votes}>
          <button
            className={styles.voteBtn}
            onClick={() => vote.mutate({ id: occurrence.id, vote: 'CONFIRM' })}
          >
            <ThumbsUp size={14} />
            <span>{Number(occurrence.confirmations ?? 0)}</span>
          </button>
          <button
            className={`${styles.voteBtn} ${styles.contest}`}
            onClick={() => vote.mutate({ id: occurrence.id, vote: 'CONTEST' })}
          >
            <ThumbsDown size={14} />
            <span>{Number(occurrence.contests ?? 0)}</span>
          </button>
          <span className={styles.author}>por {occurrence.authorName}</span>
        </div>
      )}
    </div>
  )
}
