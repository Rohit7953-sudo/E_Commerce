import { Link as LinkIcon, MessageCircle, Mail, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h3><span>Shop</span>Ease</h3>
          <p>Your simple and trusted destination for everyday shopping.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/products">All Products</Link>
          <Link to="/products?category=Electronics">Electronics</Link>
          <Link to="/products?category=Fashion">Fashion</Link>
        </div>
        <div>
          <h4>Customer Care</h4>
          <Link to="/orders">My Orders</Link>
          <Link to="/cart">My Cart</Link>
          <a href="mailto:support@shopease.example">Contact Support</a>
        </div>
        <div>
          <h4>Connect</h4>
          <div className="social-links">
            <a href="#facebook" aria-label="Facebook"><LinkIcon /></a>
            <a href="#instagram" aria-label="Instagram"><MessageCircle /></a>
            <a href="#twitter" aria-label="Twitter"><Send /></a>
            <a href="mailto:support@shopease.example" aria-label="Email"><Mail /></a>
          </div>
        </div>
      </div>
      <p className="copyright">© 2026 ShopEase. College project demonstration.</p>
    </footer>
  );
}

export default Footer;
