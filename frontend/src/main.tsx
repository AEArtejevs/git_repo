// START OF THE APP
// The browser loads index.html, which runs this file.
// It draws the <App /> component into the <div id="root"> of index.html.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import CartProvider from './context/CartProvider.tsx'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  // StrictMode: extra checks while developing (shows warnings in the browser console)
  <StrictMode>
    {/* BrowserRouter: reads the address bar so App.tsx can show the right page */}
    <BrowserRouter>
      {/* CartProvider: gives every page access to the shared cart (useCart) */}
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </StrictMode>,
)
