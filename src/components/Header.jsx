import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { cartCount, wishlistCount, showToast } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const isShopActive = location.pathname.startsWith('/shop');
  const firstName = user?.full_name ? user.full_name.split(' ')[0] : '';

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    showToast('Logged out successfully');
  }

  return (
    <header>
      <div className="logo-container">
        <Link to="/" onClick={() => setMenuOpen(false)}>
          <img className="logo" src="/images/logo.jpg" alt="Crochet Corner Logo" />
        </Link>
        <Link to="/" className="logoname" onClick={() => setMenuOpen(false)}>
          Crochet Corner
        </Link>
      </div>

      <button
        type="button"
        className="mobile-menu-btn"
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <i className={menuOpen ? 'fas fa-times' : 'fas fa-bars'} />
      </button>

      <nav className={`navigation${menuOpen ? ' open' : ''}`}>
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setMenuOpen(false)}
        >
          Home
        </NavLink>
        <NavLink
          to="/shop"
          className={() => (isShopActive ? 'active' : '')}
          onClick={() => setMenuOpen(false)}
        >
          Shop
        </NavLink>
        <NavLink
          to="/about"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setMenuOpen(false)}
        >
          About
        </NavLink>
        <NavLink
          to="/contact"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setMenuOpen(false)}
        >
          Contact
        </NavLink>
      </nav>

      <div className="icons">
        <NavLink
          to="/cart"
          className={({ isActive }) => `tooltip${isActive ? ' active' : ''}`}
          aria-label="Shopping Cart"
        >
          <i className="fas fa-shopping-cart" />
          <span className="badge" id="cart-count">
            {cartCount > 0 ? cartCount : ''}
          </span>
          <span className="tooltiptext">Shopping Cart</span>
        </NavLink>

        <NavLink
          to="/wishlist"
          className={({ isActive }) => `tooltip${isActive ? ' active' : ''}`}
          aria-label="Wishlist"
        >
          <i className="fas fa-heart" />
          <span className="badge" id="wishlist-count">
            {wishlistCount > 0 ? wishlistCount : ''}
          </span>
          <span className="tooltiptext">Wishlist</span>
        </NavLink>

        {user ? (
          <div className="auth-status">
            <span className="user-greeting" title={user.email}>
              Hi, {firstName}
            </span>
            <button
              type="button"
              className="auth-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) => `tooltip${isActive ? ' active' : ''}`}
            aria-label="Login"
          >
            <i className="fas fa-user" />
            <span className="tooltiptext">Login</span>
          </NavLink>
        )}
      </div>
    </header>
  );
}
