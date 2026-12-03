import { Route, Routes } from 'react-router'
import Header from './components/Header.tsx'
import ProductList from './pages/ProductList.tsx'
import ProductPage from './pages/ProductPage.tsx'
import Cart from './pages/Cart.tsx'
import Checkout from './pages/Checkout.tsx'
import OrderPlaced from './pages/OrderPlaced.tsx'

// App = the frame of every page: the header on top, and below it
// the one page that matches the address in the browser.
function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-placed/:id" element={<OrderPlaced />} />
      </Routes>
    </>
  )
}

export default App