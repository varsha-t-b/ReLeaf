import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchMe } from './redux/userSlice'

import HomePage        from './pages/HomePage'
import ShopPage        from './pages/ShopPage'
import ProductPage     from './pages/ProductPage'
import CartPage        from './pages/CartPage'
import CheckoutPage    from './pages/CheckoutPage'
import OrdersPage      from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import ProfilePage     from './pages/ProfilePage'
import LoginPage       from './pages/LoginPage'
import WishlistPage    from './pages/WishlistPage'
import AdminDashboard  from './pages/admin/AdminDashboard'
import AdminProducts   from './pages/admin/AdminProducts'
import AdminOrders     from './pages/admin/AdminOrders'
import AdminUsers      from './pages/admin/AdminUsers'
import ProtectedRoute  from './components/ProtectedRoute'
import AdminRoute      from './components/AdminRoute'

export default function App() {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(fetchMe()) }, [])

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { background:'#0a4a2f', color:'white', fontFamily:"'DM Sans',sans-serif", borderRadius:10, fontSize:14 },
        success: { iconTheme: { primary:'#22c372', secondary:'white' } },
      }} />
      <Routes>
        {/* Public */}
        <Route path="/"            element={<HomePage />} />
        <Route path="/shop"        element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/login"       element={<LoginPage />} />

        {/* Protected */}
        <Route path="/cart"       element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/checkout"   element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders"     element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/profile"    element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/wishlist"   element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin"          element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
        <Route path="/admin/orders"   element={<AdminRoute><AdminOrders /></AdminRoute>} />
        <Route path="/admin/users"    element={<AdminRoute><AdminUsers /></AdminRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
