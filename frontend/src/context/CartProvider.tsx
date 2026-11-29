// CART PROVIDER
// This component holds the real cart: its data and the functions that change it.
// In main.tsx it is wrapped around the whole app, so every page inside it
// can use the cart with useCart() (see CartContext.ts).
//
// The cart is only kept in the browser (localStorage), not in the database.
// It reaches the backend only when the customer places an order.

import { useEffect, useState, type ReactNode } from 'react'
import type { Product } from '../types/product.ts'
import { CartContext, type CartItem } from './CartContext.ts'

// The name the cart is saved under in the browser's storage
const STORAGE_KEY = 'cart'

// Read the saved cart when the app starts, so the cart survives a page reload.
// localStorage only stores text, so the text is turned back into a list with JSON.parse.
function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    // Broken or blocked storage: start with an empty cart instead of crashing
    return []
  }
}

// "children" = everything placed inside <CartProvider> ... </CartProvider>
function CartProvider({ children }: { children: ReactNode }) {
  // The list of cart lines. Starts with whatever was saved before.
  const [items, setItems] = useState<CartItem[]>(loadCart)

  // Save the cart to the browser every time it changes ([items] = "when items change")
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // Put a product in the cart.
  // Already in the cart? Raise its quantity. Not yet? Add a new line.
  function add(product: Product, quantity: number) {
    setItems((current) => {
      const inCart = current.find((item) => item.product.id === product.id)
      if (inCart) {
        // map() goes through every line; only the matching line gets the new quantity
        return current.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }
      // [...current, newLine] = a new list with all old lines plus the new one
      return [...current, { product, quantity }]
    })
  }

  // Take a product out of the cart.
  // filter() keeps every line EXCEPT the one with this product id.
  function remove(productId: number) {
    setItems((current) => current.filter((item) => item.product.id !== productId))
  }

  // Set a new quantity for one product (used by the number box on the cart page)
  function setQuantity(productId: number, quantity: number) {
    setItems((current) =>
      current.map((item) => (item.product.id === productId ? { ...item, quantity } : item)),
    )
  }

  // Empty the whole cart
  function clear() {
    setItems([])
  }

  // reduce() adds all lines up into one number, starting from 0
  const count = items.reduce((sum, item) => sum + item.quantity, 0) // pieces in total
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) // cents

  // Share the cart data and functions with every component inside
  return (
    <CartContext.Provider value={{ items, count, total, add, remove, setQuantity, clear }}>
      {children}
    </CartContext.Provider>
  )
}

export default CartProvider
