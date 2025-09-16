import { Navigate, Outlet } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'

const ProtectedRoute = () => {
  const { user, loading } = useUser()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
