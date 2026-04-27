import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

export default function AdminRoute({ children }) {
  const user = useSelector(s => s.user.currentUser)
  return user?.isAdmin ? children : <Navigate to="/" replace />
}