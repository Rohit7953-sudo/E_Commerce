import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Users, Store, LogOut } from 'lucide-react';

function AdminLayout({ user, onLogout }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-logo" to="/"><span>Shop</span>Ease</Link>
        <nav>
          <NavLink to="/admin" end><LayoutDashboard /> Dashboard</NavLink>
          <NavLink to="/admin/products"><Package /> Products</NavLink>
          <NavLink to="/admin/orders"><ShoppingBag /> Orders</NavLink>
          <NavLink to="/admin/customers"><Users /> Customers</NavLink>
        </nav>
        <Link className="back-store" to="/"><Store /> Back to Store</Link>
        <button className="admin-logout" type="button" onClick={onLogout}><LogOut /> Logout</button>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div><h1>Admin Panel</h1><p>ShopEase Management</p></div>
          <div className="admin-avatar">{user.name.charAt(0).toUpperCase()}</div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
