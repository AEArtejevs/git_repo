import './Header.css'

function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <a href="/" className="logo">
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          Online Shop
        </a>

        <nav aria-label="Main" className="nav">
          <a href="/" className="nav-link nav-link-active">Shop</a>
        </nav>

        <a href="/cart" className="cart-button" aria-label="Cart, 0 items">
          Cart
          <span className="cart-count">0</span>
        </a>
      </div>
    </header>
  )
}

export default Header