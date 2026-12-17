import { Link, NavLink } from 'react-router-dom';
import { LogOut, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { useState } from 'react';

function Navbar({ cartCount, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="nav-main">
        <Link className="logo" to="/" onClick={() => setMenuOpen(false)}>
          <span>Shop</span>Ease
        </Link>

        <form className="nav-search" action="/products" method="get">
          <Search size={19} />
          <input name="search" type="search" placeholder="Search for products..." />
        </form>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-icon" title="Account"><User size={21} /><span>{user.name}</span></span>
              <button className="nav-icon nav-logout" type="button" onClick={onLogout} title="Logout">
                <LogOut size={19} /><span>Logout</span>
              </button>
            </>
          ) : (
            <Link className="nav-icon" to="/login" title="Account">
              <User size={21} />
              <span>Login</span>
            </Link>
          )}
          <Link className="nav-icon cart-link" to="/cart" title="Cart">
            <ShoppingCart size={22} />
            {cartCount > 0 && <b>{cartCount}</b>}
            <span>Cart</span>
          </Link>
          <button className="menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <NavLink to="/products" onClick={() => setMenuOpen(false)}>Products</NavLink>
        <NavLink to="/orders" onClick={() => setMenuOpen(false)}>My Orders</NavLink>
        <NavLink to={user && user.role === 'admin' ? '/admin' : '/admin/login'} onClick={() => setMenuOpen(false)}>Admin</NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
