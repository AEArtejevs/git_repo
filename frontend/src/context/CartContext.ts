// CART CONTEXT
// A "context" is shared memory for the whole app.
// Normal state (useState) lives inside ONE component. The cart is needed by
// many components at once (header count, product pages, cart page), so it
// lives here instead, and any component can read it with useCart().
//
// This file only DESCRIBES the cart (its shape) and gives the useCart() helper.
// The real cart data and logic live in CartProvider.tsx.

import { createContext, useContext } from 'react'
import type { Product } from '../types/product.ts'

// One line in the cart: which product, and how many pieces of it
export type CartItem = {
  product: Product
  quantity: number
}

// Everything a component can read or do with the cart
export type Cart = {
  items: CartItem[] // all lines in the cart
  count: number // how many pieces in total (shown on the Cart button)
  total: number // full price of the cart, in cents
  add: (product: Product, quantity: number) => void // put a product in the cart
  remove: (productId: number) => void // take a product out completely
  setQuantity: (productId: number, quantity: number) => void // change how many pieces
  clear: () => void // empty the cart (after an order is placed)
}

// The shared memory itself. It starts as null; CartProvider fills it.
export const CartContext = createContext<Cart | null>(null)

// Use this in any component to get the cart, for example:
//   const { count, add } = useCart()
export function useCart(): Cart {
  const cart = useContext(CartContext)

  // null means the component is not inside <CartProvider> (see main.tsx),
  // so we stop with a clear message instead of a confusing crash later
  if (!cart) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return cart
}
