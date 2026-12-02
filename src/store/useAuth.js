import { create } from 'zustand'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}


function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null
  } catch {
    return null
  }
}

const initialUser = readUser()
const initialToken = readToken()

const useAuth = create((set, get) => ({
  user: initialUser,
  token: initialToken,
  isAuthenticated: Boolean(initialToken),

  login: (userData, token) => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userData))
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
    }
    set({ user: userData, token, isAuthenticated: Boolean(token) })
  },

  logout: () => {
    try {
      localStorage.removeItem(USER_KEY)
      localStorage.removeItem(TOKEN_KEY)
    } catch {
    }
    set({ user: null, token: null, isAuthenticated: false })
  },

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