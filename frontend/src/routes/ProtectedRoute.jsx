import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import LoadingScreen from '../components/common/LoadingScreen'

export default function ProtectedRoute() {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <LoadingScreen label="Verifying your Nutrify session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Keep admin experience cleanly separated from user experience
  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Outlet />
}
