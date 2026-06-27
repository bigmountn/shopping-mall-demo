import { Route, Routes } from 'react-router-dom'
import AdminOrdersPage from './pages/AdminOrdersPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import AdminProductsPage from './pages/AdminProductsPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyOrdersPage from './pages/MyOrdersPage.jsx'
import OrderCompletePage from './pages/OrderCompletePage.jsx'
import OrderFailedPage from './pages/OrderFailedPage.jsx'
import ProductCreatePage from './pages/ProductCreatePage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import ProductEditPage from './pages/ProductEditPage.jsx'
import SignupPage from './pages/SignupPage.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/checkout/failed" element={<OrderFailedPage />} />
      <Route path="/orders" element={<MyOrdersPage />} />
      <Route path="/orders/:id/success" element={<OrderCompletePage />} />
      <Route path="/orders/:id" element={<OrderCompletePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/admin/orders" element={<AdminOrdersPage />} />
      <Route path="/admin/products" element={<AdminProductsPage />} />
      <Route path="/admin/products/new" element={<ProductCreatePage />} />
      <Route path="/admin/products/:id/edit" element={<ProductEditPage />} />
    </Routes>
  )
}

export default App
