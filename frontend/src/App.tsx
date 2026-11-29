import { Route, Routes } from 'react-router'
import Header from './components/Header.tsx'
import ProductList from './pages/ProductList.tsx'

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<ProductList />} />
      </Routes>
    </>
  )
}

export default App