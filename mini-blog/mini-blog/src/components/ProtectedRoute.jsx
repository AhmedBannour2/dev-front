import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    // Redirige vers /login en gardant la page demandée en mémoire
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
