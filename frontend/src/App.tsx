import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ShippingProvider } from './context/ShippingContext'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { PromotionsPage } from './pages/PromotionsPage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { OrderConfirmationPage } from './pages/OrderConfirmationPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { OAuthCallbackPage } from './pages/OAuthCallbackPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminPerfumesPage } from './pages/admin/AdminPerfumesPage'
import { AdminShippingPage } from './pages/admin/AdminShippingPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ShippingProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="promotions" element={<PromotionsPage />} />
                <Route path="product/:id" element={<ProductPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="order/:id" element={<OrderConfirmationPage />} />
              </Route>

              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="oauth/callback" element={<OAuthCallbackPage />} />

              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="perfumes" element={<AdminPerfumesPage />} />
                <Route path="shipping" element={<AdminShippingPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ShippingProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
