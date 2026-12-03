// CART PAGE (address: /cart)
// Shows everything the customer put in the cart: one line per product,
// with a quantity box, a remove button, and the total at the side.
// The cart data comes from the shared cart memory (context/CartProvider.tsx),
// not from the backend. The backend only sees the cart when an order is placed.

import { Link } from 'react-router'
import { useCart } from '../context/CartContext.ts'
import { formatPrice } from '../utils/formatPrice.ts'
import './Cart.css'

function Cart() {
  // items = cart lines, count = pieces in total, total = price in cents
  const { items, count, total, remove, setQuantity } = useCart()

  // Empty cart: show a short message and a way back to the shop instead of an empty table
  if (items.length === 0) {
    return (
      <main className="container page empty-cart">
        <h1 className="page-title">Your cart is empty</h1>
        <p>Add a product and it will show up here.</p>
        <Link to="/" className="cart-main-button">Browse products</Link>
      </main>
    )
  }

  return (
    <main className="container page">
      <h1 className="page-title">Your cart</h1>
      <p className="page-subtitle">{count} pieces</p>

      <div className="cart-layout">
        {/* Left side: one line per product in the cart */}
        <ul className="cart-lines">
          {items.map((item) => (
            // key = a unique id, so React can tell the lines apart
            <li key={item.product.id} className="cart-line">
              <div className="cart-line-name">
                <Link to={`/product/${item.product.id}`}>{item.product.name}</Link>
                <span>{formatPrice(item.product.price)} each</span>
              </div>

              <label className="cart-line-quantity">
                Quantity
                <input
                  type="number"
                  min={1}
                  max={item.product.stock}
                  value={item.quantity}
                  // Keep the number between 1 and the stock, even if something else is typed
                  onChange={(event) => {
                    const typed = Number(event.target.value)
                    const allowed = Math.max(1, Math.min(item.product.stock, typed))
                    setQuantity(item.product.id, allowed)
                  }}
                />
              </label>

              {/* Price of this line = price of one piece × how many */}
              <span className="cart-line-sum">
                {formatPrice(item.product.price * item.quantity)}
              </span>

              <button
                type="button"
                className="remove-button"
                aria-label={`Remove ${item.product.name}`}
                onClick={() => remove(item.product.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        {/* Right side: the total and the way to checkout */}
        <aside className="cart-summary" aria-label="Summary">
          <h2>Summary</h2>
          <div className="cart-summary-row">
            <span>Products ({count})</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="cart-summary-row">
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link to="/checkout" className="cart-main-button">Go to checkout</Link>
          <Link to="/">Continue shopping</Link>
        </aside>
      </div>
    </main>
  )
}

export default Cart
