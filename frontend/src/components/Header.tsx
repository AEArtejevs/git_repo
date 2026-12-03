import { Link, NavLink } from 'react-router'
import { useCart } from '../context/CartContext.ts'
import './Header.css'

function Header() {
  // count = how many pieces are in the cart. It comes from the shared cart memory,
  // so the number updates by itself whenever a product is added anywhere.
  const { count } = useCart()

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          Online Shop
        </Link>

        <nav aria-label="Main" className="nav">
          <NavLink to="/" className="nav-link nav-link-active">
            Shop
          </NavLink>
        </nav>

        {/* aria-label is what screen readers say, e.g. "Cart, 3 items" */}
        <Link to="/cart" className="cart-button" aria-label={`Cart, ${count} items`}>
          Cart
          <span className="cart-count">{count}</span>
        </Link>
      </div>
    </header>
  )
}

export default Header