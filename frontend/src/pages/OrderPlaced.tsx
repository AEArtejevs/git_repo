// ORDER PLACED PAGE (address: /order-placed/:id)
// Opens right after "Place order" on the checkout page.
// It loads the new order from the backend (GET /orders/:id) and shows
// a thank-you message with the order number, status, products and total.

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getOrder } from '../api/orders.ts'
import type { Order } from '../types/order.ts'
import { formatPrice } from '../utils/formatPrice.ts'
import './OrderPlaced.css'

function OrderPlaced() {
  // The order id from the address, e.g. /order-placed/3 -> "3"
  const { id } = useParams()

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load the order when the page opens (and again if the id changes)
  useEffect(() => {
    getOrder(Number(id))
      .then((data) => setOrder(data))
      .catch(() => setError('Could not load the order. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <main className="container page"><p>Loading order…</p></main>
  }

  if (error) {
    return <main className="container page"><p role="alert" className="error">{error}</p></main>
  }

  // Wrong id in the address, or the order was deleted
  if (!order) {
    return (
      <main className="container page empty-cart">
        <h1 className="page-title">This order does not exist</h1>
        <Link to="/">Back to the shop</Link>
      </main>
    )
  }

  // Turn the backend's date text into a readable date and time, e.g. "29 Nov 2026, 14:05"
  const placedAt = new Date(order.createdAt).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <main className="container page order-placed">
      <div className="order-placed-top">
        {/* Green tick picture. aria-hidden: screen readers skip it, the heading says it all */}
        <div className="order-placed-icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h1 className="page-title">Thank you, {order.user.name}!</h1>
        <p>Your order <strong>#{order.id}</strong> has been placed.</p>
      </div>

      <section className="checkout-box">
        <div className="order-placed-head">
          <div>
            <p className="muted">Order #{order.id} · {placedAt}</p>
            <p>{order.user.email}</p>
          </div>
          {/* New orders are always Pending (the backend sets this) */}
          <span className="status-pending">{order.status === 'PENDING' ? 'Pending' : order.status}</span>
        </div>

        <ul className="checkout-items">
          {order.items.map((item) => (
            <li key={item.id}>
              <span>
                {item.product.name} <span className="muted">× {item.quantity}</span>
              </span>
              {/* item.price = price of one piece at the moment of ordering */}
              <span>{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="cart-summary-row cart-summary-total">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </section>

      <Link to="/" className="cart-main-button">Continue shopping</Link>
    </main>
  )
}

export default OrderPlaced
