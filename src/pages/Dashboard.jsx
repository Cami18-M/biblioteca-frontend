import { useCallback, useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import Navbar from '../components/Navbar'
import BookFormModal from '../components/BookFormModal'
import { BookshelfIcon, CalendarIcon, PlusIcon, SearchIcon } from '../components/icons'

function toList(data, key) {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data[key])) return data[key]
  if (data && Array.isArray(data.data)) return data.data
  return []
}

function stockInfo(stock) {
  const value = Number(stock)
  if (value > 3) return { label: 'Disponible', className: 'badge-available' }
  if (value >= 1) return { label: 'Últimos ejemplares', className: 'badge-low' }
  return { label: 'Agotado', className: 'badge-out' }
}

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

function Dashboard() {
  const [books, setBooks] = useState([])
  const [loans, setLoans] = useState([])
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('')
  const [loadingBooks, setLoadingBooks] = useState(true)
  const [loadingLoans, setLoadingLoans] = useState(true)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [borrowingId, setBorrowingId] = useState(null)
  const [returningId, setReturningId] = useState(null)

  const loadBooks = useCallback(async () => {
    try {
      const { data } = await axiosClient.get('/books')
      setBooks(toList(data, 'books'))
    } catch {
      setBooks([])
    } finally {
      setLoadingBooks(false)
    }
  }, [])

  const loadLoans = useCallback(async () => {
    try {
      const { data } = await axiosClient.get('/transactions/me')
      setLoans(toList(data, 'transactions'))
    } catch {
      setLoans([])
    } finally {
      setLoadingLoans(false)
    }
  }, [])

  useEffect(() => {
    loadBooks()
    loadLoans()
  }, [loadBooks, loadLoans])

  async function handleBorrow(book) {
    setStatus('')
    setStatusType('')
    setBorrowingId(book._id)
    try {
      await axiosClient.post('/transactions', { book: book._id })
      await Promise.all([loadBooks(), loadLoans()])
      setStatus(`Préstamo registrado: "${book.title}".`)
      setStatusType('success')
    } catch (err) {
      setStatus(
        err?.response?.data?.message ||
          err?.response?.data?.error?.message ||
          'No se pudo realizar el préstamo.',
      )
      setStatusType('error')
    } finally {
      setBorrowingId(null)
    }
  }

  async function handleReturn(tx) {
    setStatus('')
    setStatusType('')
    setReturningId(tx._id)
    try {
      await axiosClient.patch(`/transactions/${tx._id}/return`)
      await Promise.all([loadBooks(), loadLoans()])
      setStatus('Devolución registrada correctamente.')
      setStatusType('success')
    } catch (err) {
      setStatus(
        err?.response?.data?.message ||
          err?.response?.data?.error?.message ||
          'No se pudo registrar la devolución.',
      )
      setStatusType('error')
    } finally {
      setReturningId(null)
    }
  }

  function handleBookCreated() {
    loadBooks()
    setStatus('Libro registrado correctamente.')
    setStatusType('success')
  }

  function loanBook(tx) {
    const book = tx?.book
    if (book && typeof book === 'object') return book
    const id = typeof book === 'string' ? book : book?._id
    return books.find((b) => b._id === id || b.id === id) || null
  }

  function loanTitle(tx) {
    const book = loanBook(tx)
    return book?.title || 'Libro'
  }

  function loanAuthor(tx) {
    const book = loanBook(tx)
    return book?.author || null
  }

  function loanStatusLabel(tx) {
    return tx?.status === 'overdue' ? 'Vencido' : 'Préstamo activo'
  }

  // Préstamos vigentes (excluye los ya devueltos).
  const activeLoans = loans.filter((tx) => tx.status !== 'returned')

  // Filtros de búsqueda y categoría sobre el catálogo real cargado.
  const normalizedSearch = search.trim().toLowerCase()
  const filteredBooks = books.filter((book) => {
    const matchesCategory = !category || book.category === category
    const matchesSearch =
      !normalizedSearch ||
      [book.title, book.author, book.isbn].some((field) =>
        String(field ?? '')
          .toLowerCase()
          .includes(normalizedSearch),
      )
    return matchesCategory && matchesSearch
  })

  const categories = Array.from(
    new Set(books.map((book) => book.category).filter(Boolean)),
  ).sort()

  return (
    <>
      <Navbar />

      <main className="dashboard">
        <header className="dashboard-header">
          <h1 id="dashboard-title" className="dashboard-title">
            Catálogo de Libros
          </h1>
          <p className="dashboard-subtitle">
            Explora el acervo de la biblioteca, solicita préstamos y lleva el control de tus
            libros activos.
          </p>
        </header>

        <p
          id="status-message"
          className={`status-message ${statusType ? `status-${statusType}` : ''}`}
          role="status"
          aria-live="polite"
        >
          {status}
        </p>

        <div className="toolbar">
          <div className="search-wrap">
            <SearchIcon />
            <input
              className="search-input"
              type="search"
              placeholder="Buscar por título, autor o ISBN…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Buscar libros"
            />
          </div>

          <select
            className="filter-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <span className="toolbar-spacer" />

          <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
            <PlusIcon className="btn-icon" />
            Añadir nuevo libro
          </button>
        </div>

        <section className="catalog-card" aria-label="Catálogo">
          <div className="catalog-card-header">
            <h2 className="catalog-card-title">Catálogo</h2>
            <span className="catalog-count">
              {loadingBooks ? '' : `${filteredBooks.length} libro(s)`}
            </span>
          </div>

          {loadingBooks ? (
            <div role="status" aria-label="Cargando catálogo">
              {[1, 2, 3, 4].map((n) => (
                <div className="skeleton-row" key={n}>
                  <div className="skeleton" style={{ width: '100%' }}>
                    <div className="skeleton-line title" />
                    <div className="skeleton-line sub" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookshelfIcon />
              </div>
              <p className="empty-state-title">No hay libros para mostrar</p>
              <p className="empty-state-text">
                {books.length === 0
                  ? 'El catálogo está vacío por el momento.'
                  : 'Prueba con otra búsqueda o filtro.'}
              </p>
            </div>
          ) : (
            <table className="books-table">
              <thead>
                <tr>
                  <th>Libro</th>
                  <th>Categoría</th>
                  <th>Año</th>
                  <th>Disponibilidad</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => {
                  const stock = stockInfo(book.stock)
                  return (
                    <tr key={book._id || book.id}>
                      <td>
                        <div className="book-cell">
                          <span className="book-title">{book.title}</span>
                          <span className="book-author">{book.author}</span>
                        </div>
                      </td>
                      <td data-label="Categoría">{book.category}</td>
                      <td data-label="Año">{book.publishedYear}</td>
                      <td data-label="Disponibilidad">
                        <span className={`badge ${stock.className}`}>
                          <span className="badge-dot" />
                          {stock.label}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-prestar"
                          disabled={book.stock <= 0 || borrowingId === book._id}
                          onClick={() => handleBorrow(book)}
                        >
                          Prestar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>

        <section className="loans-section" aria-label="Mis préstamos activos">
          <h2 className="section-heading">Mis Préstamos Activos</h2>
          <p className="section-hint">
            Estos son los libros que tienes en préstamo actualmente.
          </p>

          {loadingLoans ? (
            <div role="status" aria-label="Cargando préstamos">
              <div className="skeleton-row">
                <div className="skeleton" style={{ width: '100%' }}>
                  <div className="skeleton-line title" />
                  <div className="skeleton-line sub" />
                </div>
              </div>
            </div>
          ) : activeLoans.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookshelfIcon />
              </div>
              <p className="empty-state-title">No tienes préstamos activos</p>
              <p className="empty-state-text">
                Cuando solicites un libro, aparecerá aquí para que puedas devolverlo.
              </p>
            </div>
          ) : (
            <div className="loans-grid">
              {activeLoans.map((tx) => {
                const dueDate = formatDate(tx.dueDate || tx.due_date)
                const author = loanAuthor(tx)
                return (
                  <article className="loan-card" key={tx._id}>
                    <div className="loan-card-head">
                      <div>
                        <h3 className="loan-title">{loanTitle(tx)}</h3>
                        {author ? <p className="loan-author">{author}</p> : null}
                      </div>
                      <span className="badge badge-loan">
                        <span className="badge-dot" />
                        {loanStatusLabel(tx)}
                      </span>
                    </div>

                    <div className="loan-meta">
                      {dueDate ? (
                        <span className="loan-meta-item">
                          <CalendarIcon />
                          Devolución: {dueDate}
                        </span>
                      ) : null}
                    </div>

                    <div className="loan-card-footer">
                      <button
                        type="button"
                        className="btn-devolver"
                        disabled={returningId === tx._id}
                        onClick={() => handleReturn(tx)}
                      >
                        Devolver
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>

      {showModal ? (
        <BookFormModal onClose={() => setShowModal(false)} onCreated={handleBookCreated} />
      ) : null}
    </>
  )
}

export default Dashboard
