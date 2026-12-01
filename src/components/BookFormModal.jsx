import { useState } from 'react'
import axiosClient from '../api/axiosClient'
import { CloseIcon } from './icons'

const CURRENT_YEAR = new Date().getFullYear()

const EMPTY_FORM = {
  title: '',
  author: '',
  isbn: '',
  category: '',
  publishedYear: '',
  stock: '1',
}

/**
 * Modal reutilizable para registrar un nuevo libro en el catálogo.
 * Envía los datos al endpoint real POST /books mediante Axios.
 * El componente se monta/desmonta desde el padre para reiniciar su estado.
 */
function BookFormModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function validate() {
    if (!form.title.trim()) return 'El título del libro es obligatorio.'
    if (!form.author.trim()) return 'El autor del libro es obligatorio.'
    if (!form.isbn.trim()) return 'El ISBN del libro es obligatorio.'
    if (!form.category.trim()) return 'La categoría del libro es obligatoria.'

    const year = Number(form.publishedYear)
    if (!form.publishedYear.trim() || Number.isNaN(year)) {
      return 'El año de publicación debe ser un número.'
    }
    if (!Number.isInteger(year) || year < 1000 || year > CURRENT_YEAR) {
      return `El año debe estar entre 1000 y ${CURRENT_YEAR}.`
    }

    const stock = Number(form.stock)
    if (form.stock.trim() !== '' && (!Number.isInteger(stock) || stock < 0)) {
      return 'El stock debe ser un número entero mayor o igual a 0.'
    }

    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim(),
        category: form.category.trim(),
        publishedYear: Number(form.publishedYear),
      }

      if (form.stock.trim() !== '') {
        payload.stock = Number(form.stock)
      }

      await axiosClient.post('/books', payload)
      onCreated?.()
      onClose()
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        err?.response?.data?.error ||
        'No se pudo registrar el libro.'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Añadir nuevo libro">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Añadir nuevo libro</h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="book-title">Título</label>
              <input
                id="book-title"
                type="text"
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder="Ej. Cien años de soledad"
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-author">Autor</label>
              <input
                id="book-author"
                type="text"
                value={form.author}
                onChange={(event) => updateField('author', event.target.value)}
                placeholder="Ej. Gabriel García Márquez"
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-isbn">ISBN</label>
              <input
                id="book-isbn"
                type="text"
                value={form.isbn}
                onChange={(event) => updateField('isbn', event.target.value)}
                placeholder="Ej. 978-0307474728"
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-category">Categoría</label>
              <input
                id="book-category"
                type="text"
                value={form.category}
                onChange={(event) => updateField('category', event.target.value)}
                placeholder="Ej. Literatura"
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-year">Año de publicación</label>
              <input
                id="book-year"
                type="number"
                min="1000"
                max={CURRENT_YEAR}
                value={form.publishedYear}
                onChange={(event) => updateField('publishedYear', event.target.value)}
                placeholder="Ej. 1967"
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-stock">Stock (ejemplares disponibles)</label>
              <input
                id="book-stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(event) => updateField('stock', event.target.value)}
                placeholder="1"
              />
            </div>

            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" />
                  Guardando…
                </>
              ) : (
                'Guardar libro'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BookFormModal
