// CHECKOUT PAGE (address: /checkout)
// The last step before buying:
//   1. choose who is ordering (there is no login yet, so we pick a customer from a list)
//   2. check the products and the total
//   3. click "Place order" -> the order is sent to the backend (POST /orders)
// After a successful order the cart is emptied and the "order placed" page opens.

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCart } from '../context/CartContext.ts'
import { getUsers } from '../api/users.ts'
import { createOrder } from '../api/orders.ts'
import type { User } from '../types/user.ts'
import { formatPrice } from '../utils/formatPrice.ts'
import './Checkout.css'

function Checkout() {
  const { items, count, total, clear } = useCart()

  // navigate('/some/address') opens another page from code (not by clicking a link)
  const navigate = useNavigate()

  const [users, setUsers] = useState<User[]>([]) // all customers, for the dropdown
  const [userId, setUserId] = useState('') // the chosen customer's id (as text, like the dropdown gives it)
  const [placing, setPlacing] = useState(false) // true while the order is being sent
  const [error, setError] = useState('') // message shown when something goes wrong

  // When the page opens: load the customers and pre-select the first one
  useEffect(() => {
    getUsers()
      .then((data) => {
        setUsers(data)
        if (data.length > 0) {
          setUserId(String(data[0].id))
        }
      })
      .catch(() => setError('Could not load customers. Is the backend running?'))
  }, [])

  // Runs when "Place order" is clicked
  async function placeOrder() {
    setPlacing(true)
    setError('')
    try {
      // Turn the cart into what POST /orders expects (see types/order.ts -> NewOrder)
      const order = await createOrder({
        userId: Number(userId),
        total,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
        })),
      })
      // Success: open the "order placed" page for the new order, then empty the cart
      navigate(`/order-placed/${order.id}`)
      clear()
    } catch {
      setError('Could not place the order. Please try again.')
    } finally {
      // finally runs in both cases (success or error): the button works again
      setPlacing(false)
    }
  }

  // Nothing to buy: send the customer back to the shop
  if (items.length === 0) {
    return (
      <main className="container page empty-cart">
        <h1 className="page-title">Your cart is empty</h1>
        <p>Add a product before you go to checkout.</p>
        <Link to="/" className="cart-main-button">Browse products</Link>
      </main>
    )
  }

  return (
    <main className="container page">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/cart">Cart</Link> / <span aria-current="page">Checkout</span>
      </nav>
      <h1 className="page-title">Checkout</h1>

      <div className="cart-layout">
        <div className="checkout-steps">
          {/* Step 1: choose the customer */}
          <section className="checkout-box">
            <h2>1. Who is ordering?</h2>
            <label htmlFor="customer">Customer</label>
            <select
              id="customer"
              value={userId}
              // event.target.value = the id of the customer that was picked
              onChange={(event) => setUserId(event.target.value)}
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </section>

          {/* Step 2: check what is being bought */}
          <section className="checkout-box">
            <h2>2. Check your order</h2>
            <ul className="checkout-items">
              {items.map((item) => (
                <li key={item.product.id}>
                  <span>
                    {item.product.name} <span className="muted">× {item.quantity}</span>
                  </span>
                  <span>{formatPrice(item.product.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <Link to="/cart">Change cart</Link>
          </section>

          <p className="checkout-note">
            Your order starts as <strong>Pending</strong>. It changes to <strong>Paid</strong> once
            the payment is confirmed.
          </p>
        </div>

        {/* Right side: the total and the button that places the order */}
        <aside className="cart-summary" aria-label="Order total">
          <h2>Total</h2>
          <div className="cart-summary-row">
            <span>Products ({count})</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="cart-summary-row">
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>To pay</span>
            <span>{formatPrice(total)}</span>
          </div>

          {/* role="alert" makes screen readers read the error out loud */}
          {error && <p role="alert" className="error">{error}</p>}

          {/* Disabled while sending (so it can't be clicked twice) or when no customer is chosen */}
          <button
            type="button"
            className="place-order-button"
            onClick={placeOrder}
            disabled={placing || userId === ''}
          >
            {placing ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </div>
    </main>
  )
}

export default Checkout
