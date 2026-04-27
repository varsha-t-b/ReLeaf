import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children }) {
  const user = useSelector(s => s.user.currentUser)
  const loading = useSelector(s => s.user.loading)

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <div style={{ fontSize:40, animation:'spin 1s linear infinite' }}>🌿</div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  return user ? children : <Navigate to="/login" replace />
}