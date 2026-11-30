import { create } from 'zustand'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

// Lectura segura de `user` desde localStorage: si no existe o el JSON está
// corrupto, devolvemos `null` sin lanzar excepciones.
function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// Lectura segura de `token` desde localStorage, devolviendo `null` si no
// existe o si el almacenamiento no está disponible.
function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null
  } catch {
    return null
  }
}

const initialUser = readUser()
const initialToken = readToken()

// Store de autenticación (Zustand).
// Interfaz pública: user, token, isAuthenticated, login(userData, token),
// logout() y syncSession().
const useAuth = create((set, get) => ({
  user: initialUser,
  token: initialToken,
  isAuthenticated: Boolean(initialToken),

  login: (userData, token) => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userData))
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // Si localStorage falla (p. ej. modo privado), continuamos actualizando
      // el estado en memoria para no interrumpir el flujo de la app.
    }
    set({ user: userData, token, isAuthenticated: Boolean(token) })
  },

  logout: () => {
    try {
      localStorage.removeItem(USER_KEY)
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // Ignorar errores de almacenamiento: el estado en memoria siempre se
      // reinicia.
    }
    set({ user: null, token: null, isAuthenticated: false })
  },

  // Verifica la consistencia entre localStorage y el estado de Zustand.
  // Devuelve `true` si están sincronizados; si no, re-sincroniza el estado a
  // partir de localStorage y devuelve `false`.
  syncSession: () => {
    const persistedToken = readToken()
    const persistedUser = readUser()
    const { token, user } = get()

    const consistent =
      token === persistedToken &&
      JSON.stringify(user) === JSON.stringify(persistedUser)

    if (!consistent) {
      set({
        user: persistedUser,
        token: persistedToken,
        isAuthenticated: Boolean(persistedToken),
      })
    }

    return consistent
  },
}))

export default useAuth
