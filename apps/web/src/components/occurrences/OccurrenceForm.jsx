import { useState } from 'react'
import { X, MapPin } from 'lucide-react'
import { useCreateOccurrence, useCategories } from '../../hooks/useOccurrences'
import styles from './OccurrenceForm.module.css'

export default function OccurrenceForm({ position, onClose }) {
  const { data: categories = [] } = useCategories()
  const createMutation = useCreateOccurrence()

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    lat: position?.lat ?? 0,
    lng: position?.lng ?? 0,
  })
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.categoryId) return setError('Selecione uma categoria.')
    if (form.description.length < 20) return setError('Descrição deve ter pelo menos 20 caracteres.')

    try {
      await createMutation.mutateAsync({
        ...form,
        lat: Number(form.lat),
        lng: Number(form.lng),
      })
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao registrar ocorrência.')
    }
  }

  return (
    <div className={styles.sheet}>
      <div className={styles.header}>
        <h2 className={styles.title}>Registrar ocorrência</h2>
        <button className="btn btn-ghost" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        
        <div className={styles.field}>
          <label className={styles.label}>Categoria *</label>
          <div className={styles.categoryGrid}>
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                className={`${styles.catBtn} ${form.categoryId === cat.id ? styles.catSelected : ''}`}
                style={form.categoryId === cat.id
                  ? { borderColor: cat.color, background: cat.color + '22' }
                  : {}}
                onClick={() => setForm(f => ({ ...f, categoryId: cat.id }))}
              >
                <span
                  className={styles.catDot}
                  style={{ background: cat.color }}
                />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        
        <div className={styles.field}>
          <label className={styles.label}>Título *</label>
          <input
            name="title"
            className="input"
            placeholder="Ex: Assalto na esquina"
            value={form.title}
            onChange={handleChange}
            required
            minLength={3}
            maxLength={100}
          />
        </div>

        
        <div className={styles.field}>
          <label className={styles.label}>
            Descrição * <span className={styles.hint}>({form.description.length}/1000, mín. 20)</span>
          </label>
          <textarea
            name="description"
            className={`input ${styles.textarea}`}
            placeholder="Descreva o que aconteceu com o máximo de detalhes possível..."
            value={form.description}
            onChange={handleChange}
            required
            minLength={20}
            maxLength={1000}
            rows={4}
          />
        </div>

        
        <div className={styles.locInfo}>
          <MapPin size={14} />
          <span>
            {form.lat.toFixed(5)}, {form.lng.toFixed(5)}
            {' '}— posição atual (ajustável no mapa)
          </span>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={createMutation.isPending}
          style={{ width: '100%', justifyContent: 'center', padding: '.7rem' }}
        >
          {createMutation.isPending ? 'Enviando…' : 'Registrar ocorrência'}
        </button>
      </form>
    </div>
  )
}
