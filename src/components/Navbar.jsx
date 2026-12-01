import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../store/useAuth'
import { BookIcon, GridIcon, LogoutIcon } from './icons'

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return name.trim().slice(0, 2).toUpperCase()
}

function Navbar() {
  const user = useAuth((state) => state.user)
  const logout = useAuth((state) => state.logout)
  const navigate = useNavigate()

  const displayName = user?.name || user?.email || ''
  const fallback = displayName ? initials(displayName) : '·'
  const isAdmin = user?.role === 'admin' || user?.rol === 'admin'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <span className="navbar-brand">
          <span className="navbar-logo">
            <BookIcon />
          </span>
          <span className="navbar-title">Biblioteca Digital</span>
        </span>

        <div className="navbar-user">
          {isAdmin ? (
            <Link to="/admin" className="nav-admin-link">
              <GridIcon className="btn-icon" />
              Panel de Administración
            </Link>
          ) : null}
          {displayName ? (
            <>
              <span className="navbar-avatar" aria-hidden="true">
                {fallback}
              </span>
              <span className="navbar-name">{displayName}</span>
            </>
          ) : null}
          {isAdmin ? <span className="admin-badge">Admin</span> : null}
          <button
            id="btn-logout"
            type="button"
            className="btn-logout"
            onClick={handleLogout}
          >
            <LogoutIcon className="btn-icon" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
