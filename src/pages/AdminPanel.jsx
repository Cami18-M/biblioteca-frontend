import { useCallback, useEffect, useMemo, useState } from 'react'
import axiosClient from '../api/axiosClient'
import Navbar from '../components/Navbar'
import ConfirmDialog from '../components/ConfirmDialog'
import useAuth from '../store/useAuth'
import {
  BookIcon,
  CalendarIcon,
  CloseIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
} from '../components/icons'

const CURRENT_YEAR = new Date().getFullYear()

const EMPTY_BOOK = { title: '', author: '', isbn: '', category: '', publishedYear: '', stock: '1' }
const EMPTY_USER = { name: '', email: '', password: '', role: 'client' }

function toList(data, key) {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data[key])) return data[key]
  if (data && Array.isArray(data.data)) return data.data
  return []
}

function errMsg(err, fallback) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error?.message ||
    err?.response?.data?.error ||
    fallback
  )
}

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

function stockInfo(stock) {
  const value = Number(stock)
  if (value > 3) return { label: 'Disponible', className: 'badge-available' }
  if (value >= 1) return { label: 'Últimos ejemplares', className: 'badge-low' }
  return { label: 'Agotado', className: 'badge-out' }
}

function txStatus(status) {
  if (status === 'returned') return { label: 'Devuelto', className: 'badge-available' }
  if (status === 'overdue') return { label: 'Vencido', className: 'badge-out' }
  return { label: 'Activo', className: 'badge-loan' }
}

const TABS = [
  { key: 'libros', label: 'Libros' },
  { key: 'usuarios', label: 'Usuarios' },
  { key: 'prestamos', label: 'Préstamos' },
]

function AdminPanel() {
  const currentUser = useAuth((state) => state.user)
  const currentUserId = currentUser?.id ?? currentUser?._id ?? null

  const [books, setBooks] = useState([])
  const [users, setUsers] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('')

  const [tab, setTab] = useState('libros')

  // Búsqueda/filtro de libros
  const [bookSearch, setBookSearch] = useState('')

  // Formulario crear libro
  const [bookForm, setBookForm] = useState(EMPTY_BOOK)
  const [submittingBook, setSubmittingBook] = useState(false)

  // Edición de libro
  const [editBook, setEditBook] = useState(null)
  const [savingBook, setSavingBook] = useState(false)

  // Formulario crear usuario
  const [userForm, setUserForm] = useState(EMPTY_USER)
  const [submittingUser, setSubmittingUser] = useState(false)

  // Edición de usuario
  const [editUser, setEditUser] = useState(null)
  const [savingUser, setSavingUser] = useState(false)

  // Formulario registrar préstamo
  const [loanForm, setLoanForm] = useState({ user: '', book: '' })
  const [submittingLoan, setSubmittingLoan] = useState(false)

  // Diálogo de confirmación
  const [confirm, setConfirm] = useState({
    open: false,
    title: '',
    message: '',
    onConfirm: null,
    busy: false,
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [booksRes, usersRes, txRes] = await Promise.allSettled([
        axiosClient.get('/books'),
        axiosClient.get('/users'),
        axiosClient.get('/transactions'),
      ])

      if (booksRes.status === 'fulfilled') setBooks(toList(booksRes.value.data, 'books'))
      else setBooks([])

      if (usersRes.status === 'fulfilled') setUsers(toList(usersRes.value.data, 'users'))
      else setUsers([])

      if (txRes.status === 'fulfilled') setTransactions(toList(txRes.value.data, 'transactions'))
      else setTransactions([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const notify = useCallback((message, type = 'success') => {
    setStatus(message)
    setStatusType(type)
  }, [])

  // ---------- Métricas ----------
  const metrics = useMemo(() => {
    const availableCopies = books.reduce((sum, b) => sum + (Number(b.stock) || 0), 0)
    const activeLoans = transactions.filter((t) => t.status !== 'returned').length
    return [
      { label: 'Libros registrados', value: books.length, icon: BookIcon },
      { label: 'Ejemplares disponibles', value: availableCopies, icon: BookIcon },
      { label: 'Préstamos activos', value: activeLoans, icon: CalendarIcon },
      { label: 'Usuarios registrados', value: users.length, icon: UsersIcon },
    ]
  }, [books, users, transactions])

  // ---------- Libros ----------
  const filteredBooks = useMemo(() => {
    const term = bookSearch.trim().toLowerCase()
    if (!term) return books
    return books.filter((b) =>
      [b.title, b.author, b.isbn].some((f) => String(f ?? '').toLowerCase().includes(term)),
    )
  }, [books, bookSearch])

  async function handleCreateBook(event) {
    event.preventDefault()
    setSubmittingBook(true)
    try {
      const payload = {
        title: bookForm.title.trim(),
        author: bookForm.author.trim(),
        isbn: bookForm.isbn.trim(),
        category: bookForm.category.trim(),
        publishedYear: Number(bookForm.publishedYear),
      }
      if (bookForm.stock.trim() !== '') payload.stock = Number(bookForm.stock)

      await axiosClient.post('/books', payload)
      setBookForm({ ...EMPTY_BOOK })
      await loadData()
      notify('Libro registrado correctamente.')
    } catch (err) {
      notify(errMsg(err, 'No se pudo registrar el libro.'), 'error')
    } finally {
      setSubmittingBook(false)
    }
  }

  function openEditBook(book) {
    setEditBook({
      _id: book._id || book.id,
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      category: book.category || '',
      publishedYear: book.publishedYear ?? '',
      stock: book.stock ?? '1',
    })
  }

  async function handleSaveBook(event) {
    event.preventDefault()
    setSavingBook(true)
    try {
      const payload = {
        title: editBook.title.trim(),
        author: editBook.author.trim(),
        isbn: editBook.isbn.trim(),
        category: editBook.category.trim(),
        publishedYear: Number(editBook.publishedYear),
        stock: Number(editBook.stock),
      }
      await axiosClient.put(`/books/${editBook._id}`, payload)
      setEditBook(null)
      await loadData()
      notify('Libro actualizado correctamente.')
    } catch (err) {
      notify(errMsg(err, 'No se pudo actualizar el libro.'), 'error')
    } finally {
      setSavingBook(false)
    }
  }

  function requestDeleteBook(book) {
    setConfirm({
      open: true,
      title: 'Eliminar libro',
      message: `¿Seguro que deseas eliminar "${book.title}" del catálogo?`,
      onConfirm: () => deleteBook(book),
      busy: false,
    })
  }

  async function deleteBook(book) {
    setConfirm((c) => ({ ...c, busy: true }))
    try {
      await axiosClient.delete(`/books/${book._id || book.id}`)
      setConfirm((c) => ({ ...c, open: false, busy: false }))
      await loadData()
      notify('Libro eliminado correctamente.')
    } catch (err) {
      setConfirm((c) => ({ ...c, open: false, busy: false }))
      notify(errMsg(err, 'No se pudo eliminar el libro.'), 'error')
    }
  }

  // ---------- Usuarios ----------
  async function handleCreateUser(event) {
    event.preventDefault()
    setSubmittingUser(true)
    try {
      await axiosClient.post('/users', {
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        password: userForm.password,
        role: userForm.role,
      })
      setUserForm({ ...EMPTY_USER })
      await loadData()
      notify('Usuario creado correctamente.')
    } catch (err) {
      notify(errMsg(err, 'No se pudo crear el usuario.'), 'error')
    } finally {
      setSubmittingUser(false)
    }
  }

  function openEditUser(user) {
    setEditUser({
      _id: user._id || user.id,
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'client',
      password: '',
    })
  }

  async function handleSaveUser(event) {
    event.preventDefault()
    setSavingUser(true)
    try {
      const payload = { name: editUser.name.trim(), email: editUser.email.trim(), role: editUser.role }
      if (editUser.password.trim() !== '') payload.password = editUser.password
      await axiosClient.put(`/users/${editUser._id}`, payload)
      setEditUser(null)
      await loadData()
      notify('Usuario actualizado correctamente.')
    } catch (err) {
      notify(errMsg(err, 'No se pudo actualizar el usuario.'), 'error')
    } finally {
      setSavingUser(false)
    }
  }

  function requestDeleteUser(user) {
    setConfirm({
      open: true,
      title: 'Eliminar usuario',
      message: `¿Seguro que deseas eliminar a "${user.name || user.email}"?`,
      onConfirm: () => deleteUser(user),
      busy: false,
    })
  }

  async function deleteUser(user) {
    setConfirm((c) => ({ ...c, busy: true }))
    try {
      await axiosClient.delete(`/users/${user._id || user.id}`)
      setConfirm((c) => ({ ...c, open: false, busy: false }))
      await loadData()
      notify('Usuario eliminado correctamente.')
    } catch (err) {
      setConfirm((c) => ({ ...c, open: false, busy: false }))
      notify(errMsg(err, 'No se pudo eliminar el usuario.'), 'error')
    }
  }

  // ---------- Préstamos ----------
  const availableBooks = books.filter((b) => Number(b.stock) > 0)

  async function handleCreateLoan(event) {
    event.preventDefault()
    setSubmittingLoan(true)
    try {
      await axiosClient.post('/transactions', {
        book: loanForm.book,
        user: loanForm.user || undefined,
      })
      setLoanForm({ user: '', book: '' })
      await loadData()
      notify('Préstamo registrado correctamente.')
    } catch (err) {
      notify(errMsg(err, 'No se pudo registrar el préstamo.'), 'error')
    } finally {
      setSubmittingLoan(false)
    }
  }

  async function handleReturn(tx) {
    try {
      await axiosClient.patch(`/transactions/${tx._id}/return`)
      await loadData()
      notify('Devolución registrada correctamente.')
    } catch (err) {
      notify(errMsg(err, 'No se pudo registrar la devolución.'), 'error')
    }
  }

  function userName(tx) {
    return tx?.user?.name || tx?.user?.email || '—'
  }

  function bookTitle(tx) {
    return tx?.book?.title || '—'
  }

  return (
    <>
      <Navbar />

      <main className="dashboard">
        <header className="dashboard-header">
          <h1 className="dashboard-title">Panel de Administración</h1>
          <p className="dashboard-subtitle">
            Gestiona el catálogo, los usuarios y los préstamos de la biblioteca.
          </p>
        </header>

        <p
          className={`status-message ${statusType ? `status-${statusType}` : ''}`}
          role="status"
          aria-live="polite"
        >
          {status}
        </p>

        {/* Métricas */}
        <section className="metrics-grid" aria-label="Resumen general">
          {metrics.map((m) => (
            <article className="metric-card" key={m.label}>
              <span className="metric-icon">
                <m.icon />
              </span>
              <div>
                <p className="metric-value">{loading ? '…' : m.value}</p>
                <p className="metric-label">{m.label}</p>
              </div>
            </article>
          ))}
        </section>

        {/* Tabs */}
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ---- Libros ---- */}
        {tab === 'libros' ? (
          <section className="admin-section" aria-label="Gestión de libros">
            <div className="admin-section-head">
              <h2 className="catalog-card-title">Gestión de libros</h2>
              <span className="catalog-count">{filteredBooks.length} libro(s)</span>
            </div>

            <div className="admin-panel-inner">
              <form className="admin-form" onSubmit={handleCreateBook} noValidate>
                <div className="form-group">
                  <label htmlFor="ap-book-title">Título</label>
                  <input id="ap-book-title" type="text" value={bookForm.title}
                    onChange={(e) => setBookForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Título del libro" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-book-author">Autor</label>
                  <input id="ap-book-author" type="text" value={bookForm.author}
                    onChange={(e) => setBookForm((p) => ({ ...p, author: e.target.value }))}
                    placeholder="Autor" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-book-isbn">ISBN</label>
                  <input id="ap-book-isbn" type="text" value={bookForm.isbn}
                    onChange={(e) => setBookForm((p) => ({ ...p, isbn: e.target.value }))}
                    placeholder="978-..." />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-book-category">Categoría</label>
                  <input id="ap-book-category" type="text" value={bookForm.category}
                    onChange={(e) => setBookForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Categoría" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-book-year">Año</label>
                  <input id="ap-book-year" type="number" min="1000" max={CURRENT_YEAR}
                    value={bookForm.publishedYear}
                    onChange={(e) => setBookForm((p) => ({ ...p, publishedYear: e.target.value }))}
                    placeholder="1967" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-book-stock">Stock</label>
                  <input id="ap-book-stock" type="number" min="0" step="1" value={bookForm.stock}
                    onChange={(e) => setBookForm((p) => ({ ...p, stock: e.target.value }))}
                    placeholder="1" />
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-primary" disabled={submittingBook}>
                    <PlusIcon className="btn-icon" />
                    {submittingBook ? 'Guardando…' : 'Agregar libro'}
                  </button>
                </div>
              </form>

              <div className="search-wrap">
                <SearchIcon />
                <input className="search-input" type="search" placeholder="Buscar libro…"
                  value={bookSearch} onChange={(e) => setBookSearch(e.target.value)}
                  aria-label="Buscar libros" />
              </div>

              <div className="admin-table-wrap">
                {filteredBooks.length === 0 ? (
                  <div className="empty-state">
                    <p className="empty-state-title">No hay libros</p>
                    <p className="empty-state-text">Registra un libro con el formulario superior.</p>
                  </div>
                ) : (
                  <table className="books-table">
                    <thead>
                      <tr>
                        <th>Libro</th>
                        <th>Categoría</th>
                        <th>Año</th>
                        <th>Stock</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBooks.map((book) => {
                        const s = stockInfo(book.stock)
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
                            <td data-label="Stock">
                              <span className={`badge ${s.className}`}>
                                <span className="badge-dot" />
                                {book.stock} · {s.label}
                              </span>
                            </td>
                            <td>
                              <div className="book-actions">
                                <button type="button" className="btn-stock" onClick={() => openEditBook(book)}>
                                  <PencilIcon className="btn-icon" />
                                  Editar
                                </button>
                                <button type="button" className="btn-delete" onClick={() => requestDeleteBook(book)}>
                                  <TrashIcon className="btn-icon" />
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* ---- Usuarios ---- */}
        {tab === 'usuarios' ? (
          <section className="admin-section" aria-label="Gestión de usuarios">
            <div className="admin-section-head">
              <h2 className="catalog-card-title">Gestión de usuarios</h2>
              <span className="catalog-count">{users.length} usuario(s)</span>
            </div>

            <div className="admin-panel-inner">
              <form className="admin-form" onSubmit={handleCreateUser} noValidate>
                <div className="form-group">
                  <label htmlFor="ap-user-name">Nombre</label>
                  <input id="ap-user-name" type="text" value={userForm.name}
                    onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Nombre completo" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-user-email">Correo</label>
                  <input id="ap-user-email" type="email" value={userForm.email}
                    onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="correo@ejemplo.com" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-user-password">Contraseña</label>
                  <input id="ap-user-password" type="password" value={userForm.password}
                    onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Mínimo 8 caracteres" />
                </div>
                <div className="form-group">
                  <label htmlFor="ap-user-role">Rol</label>
                  <select id="ap-user-role" value={userForm.role}
                    onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}>
                    <option value="client">Cliente</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-primary" disabled={submittingUser}>
                    <PlusIcon className="btn-icon" />
                    {submittingUser ? 'Guardando…' : 'Agregar usuario'}
                  </button>
                </div>
              </form>

              <div className="admin-table-wrap">
                {users.length === 0 ? (
                  <div className="empty-state">
                    <p className="empty-state-title">No hay usuarios</p>
                    <p className="empty-state-text">Crea un usuario con el formulario superior.</p>
                  </div>
                ) : (
                  <table className="books-table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Correo</th>
                        <th>Rol</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => {
                        const isSelf = String(u._id || u.id) === String(currentUserId)
                        return (
                          <tr key={u._id || u.id}>
                            <td>
                              <span className="book-title">{u.name}</span>
                            </td>
                            <td data-label="Correo">{u.email}</td>
                            <td data-label="Rol">
                              <span className={`badge ${u.role === 'admin' ? 'badge-loan' : 'badge-available'}`}>
                                <span className="badge-dot" />
                                {u.role === 'admin' ? 'Admin' : 'Cliente'}
                              </span>
                            </td>
                            <td>
                              <div className="book-actions">
                                <button type="button" className="btn-stock" onClick={() => openEditUser(u)}>
                                  <PencilIcon className="btn-icon" />
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  className="btn-delete"
                                  onClick={() => requestDeleteUser(u)}
                                  disabled={isSelf}
                                  title={isSelf ? 'No puedes eliminar tu propia cuenta' : undefined}
                                >
                                  <TrashIcon className="btn-icon" />
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* ---- Préstamos ---- */}
        {tab === 'prestamos' ? (
          <section className="admin-section" aria-label="Gestión de préstamos">
            <div className="admin-section-head">
              <h2 className="catalog-card-title">Gestión de préstamos</h2>
              <span className="catalog-count">{transactions.length} préstamo(s)</span>
            </div>

            <div className="admin-panel-inner">
              <form className="admin-form" onSubmit={handleCreateLoan} noValidate>
                <div className="form-group">
                  <label htmlFor="ap-loan-user">Usuario</label>
                  <select id="ap-loan-user" value={loanForm.user}
                    onChange={(e) => setLoanForm((p) => ({ ...p, user: e.target.value }))}>
                    <option value="">Seleccionar usuario…</option>
                    {users.map((u) => (
                      <option key={u._id || u.id} value={u._id || u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="ap-loan-book">Libro disponible</label>
                  <select id="ap-loan-book" value={loanForm.book}
                    onChange={(e) => setLoanForm((p) => ({ ...p, book: e.target.value }))}>
                    <option value="">Seleccionar libro…</option>
                    {availableBooks.map((b) => (
                      <option key={b._id || b.id} value={b._id || b.id}>
                        {b.title} ({b.stock})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-primary"
                    disabled={submittingLoan || !loanForm.user || !loanForm.book}>
                    <PlusIcon className="btn-icon" />
                    {submittingLoan ? 'Registrando…' : 'Registrar préstamo'}
                  </button>
                </div>
              </form>

              <div className="admin-table-wrap">
                {transactions.length === 0 ? (
                  <div className="empty-state">
                    <p className="empty-state-title">No hay préstamos</p>
                    <p className="empty-state-text">Los préstamos registrados aparecerán aquí.</p>
                  </div>
                ) : (
                  <table className="books-table">
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Libro</th>
                        <th>Préstamo</th>
                        <th>Estado</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => {
                        const s = txStatus(tx.status)
                        return (
                          <tr key={tx._id}>
                            <td data-label="Usuario">{userName(tx)}</td>
                            <td data-label="Libro">{bookTitle(tx)}</td>
                            <td data-label="Préstamo">{formatDate(tx.borrowDate) || '—'}</td>
                            <td data-label="Estado">
                              <span className={`badge ${s.className}`}>
                                <span className="badge-dot" />
                                {s.label}
                              </span>
                            </td>
                            <td>
                              {tx.status !== 'returned' ? (
                                <button type="button" className="btn-devolver" onClick={() => handleReturn(tx)}>
                                  Devolver
                                </button>
                              ) : (
                                <span className="catalog-count">—</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      {/* Modal editar libro */}
      {editBook ? (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Editar libro">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Editar libro</h2>
              <button type="button" className="btn-close" onClick={() => setEditBook(null)} aria-label="Cerrar">
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleSaveBook} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="eb-title">Título</label>
                  <input id="eb-title" type="text" value={editBook.title}
                    onChange={(e) => setEditBook((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eb-author">Autor</label>
                  <input id="eb-author" type="text" value={editBook.author}
                    onChange={(e) => setEditBook((p) => ({ ...p, author: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eb-isbn">ISBN</label>
                  <input id="eb-isbn" type="text" value={editBook.isbn}
                    onChange={(e) => setEditBook((p) => ({ ...p, isbn: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eb-category">Categoría</label>
                  <input id="eb-category" type="text" value={editBook.category}
                    onChange={(e) => setEditBook((p) => ({ ...p, category: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eb-year">Año</label>
                  <input id="eb-year" type="number" min="1000" max={CURRENT_YEAR} value={editBook.publishedYear}
                    onChange={(e) => setEditBook((p) => ({ ...p, publishedYear: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eb-stock">Stock</label>
                  <input id="eb-stock" type="number" min="0" step="1" value={editBook.stock}
                    onChange={(e) => setEditBook((p) => ({ ...p, stock: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditBook(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={savingBook}>
                  {savingBook ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Modal editar usuario */}
      {editUser ? (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Editar usuario">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Editar usuario</h2>
              <button type="button" className="btn-close" onClick={() => setEditUser(null)} aria-label="Cerrar">
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleSaveUser} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="eu-name">Nombre</label>
                  <input id="eu-name" type="text" value={editUser.name}
                    onChange={(e) => setEditUser((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eu-email">Correo</label>
                  <input id="eu-email" type="email" value={editUser.email}
                    onChange={(e) => setEditUser((p) => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label htmlFor="eu-role">Rol</label>
                  <select id="eu-role" value={editUser.role}
                    onChange={(e) => setEditUser((p) => ({ ...p, role: e.target.value }))}>
                    <option value="client" disabled={String(editUser._id) === String(currentUserId)}>Cliente</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="eu-password">Nueva contraseña (opcional)</label>
                  <input id="eu-password" type="password" value={editUser.password}
                    onChange={(e) => setEditUser((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Dejar vacío para no cambiar" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={savingUser}>
                  {savingUser ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm.open}
        title={confirm.title}
        message={confirm.message}
        busy={confirm.busy}
        onConfirm={confirm.onConfirm}
        onCancel={() => setConfirm((c) => ({ ...c, open: false }))}
      />
    </>
  )
}

export default AdminPanel
