import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import AdminPanel from './pages/AdminPanel'
import useAuth from './store/useAuth'

function PrivateRoute({ children }) {
  const isAuthenticated = useAuth((state) => state.isAuthenticated)
  const token = useAuth((state) => state.token)
  return isAuthenticated && token ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const isAuthenticated = useAuth((state) => state.isAuthenticated)
  const token = useAuth((state) => state.token)
  const user = useAuth((state) => state.user)
  const isAdmin = user?.role === 'admin' || user?.rol === 'admin'

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />
  }
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
