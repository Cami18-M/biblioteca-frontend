import { useNavigate } from 'react-router-dom'
import useAuth from '../store/useAuth'
import { BookIcon, LogoutIcon } from './icons'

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

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <span className="navbar-brand">📚 Biblioteca Digital</span>
      <div className="navbar-user">
        {displayName ? <span className="navbar-name">Hola, {displayName}</span> : null}
        <button
          type="button"
          id="btn-logout"
          className="btn-logout"
          onClick={handleLogout}
        >
          Cerrar sesión
        </button>
      </div>
    </nav>
  )
}

export default Navbar
