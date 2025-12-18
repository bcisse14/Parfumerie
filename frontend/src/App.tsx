import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { ShippingProvider } from './context/ShippingContext'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { LoginPage } from './pages/LoginPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminPerfumesPage } from './pages/admin/AdminPerfumesPage'
import { AdminShippingPage } from './pages/admin/AdminShippingPage'

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <ShippingProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="product/:id" element={<ProductPage />} />
              <Route path="cart" element={<CartPage />} />
            </Route>

            <Route path="login" element={<LoginPage />} />

            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="perfumes" element={<AdminPerfumesPage />} />
              <Route path="shipping" element={<AdminShippingPage />} />
              <Route path="categories" element={<div className="text-gray-600">Catégories (à implémenter)</div>} />
              <Route path="orders" element={<div className="text-gray-600">Commandes (à implémenter)</div>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ShippingProvider>
      </CartProvider>
    </BrowserRouter>
  )
}

export default App
