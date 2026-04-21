import { useCategories } from '../../hooks/useOccurrences'
import styles from './CategoryFilter.module.css'

export default function CategoryFilter({ selected, onChange }) {
  const { data: categories = [] } = useCategories()

  return (
    <div className={styles.wrapper}>
      <button
        className={`${styles.chip} ${!selected ? styles.active : ''}`}
        style={!selected ? { borderColor: '#2563eb', background: '#eff6ff' } : {}}
        onClick={() => onChange(null)}
      >
        Todos
      </button>

      {categories.map(cat => (
        <button
          key={cat.id}
          className={`${styles.chip} ${selected === cat.slug ? styles.active : ''}`}
          style={selected === cat.slug
            ? { borderColor: cat.color, background: cat.color + '22', color: cat.color }
            : {}}
          onClick={() => onChange(cat.slug)}
        >
          {cat.label}
        </button>
      ))}
    </div>
  )
}
