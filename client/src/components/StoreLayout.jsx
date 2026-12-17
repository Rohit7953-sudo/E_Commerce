import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

function StoreLayout({ cartCount, user, notice, onLogout }) {
  return (
    <>
      <Navbar cartCount={cartCount} user={user} onLogout={onLogout} />
      {notice && <div className="app-notice" role="status">{notice}</div>}
      <Outlet />
      <Footer />
    </>
  );
}

export default StoreLayout;
