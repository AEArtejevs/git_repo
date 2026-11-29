import { Route, Routes } from 'react-router'
import Header from './components/Header.tsx'
import ProductList from './pages/ProductList.tsx'
import ProductPage from './pages/ProductPage.tsx'

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/product/:id" element={<ProductPage />} />
      </Routes>
    </>
  )
}

export default App