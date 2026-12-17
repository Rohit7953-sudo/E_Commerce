import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones, Shirt, House, Laptop } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import api, { getApiErrorMessage } from '../api/api';

function Home({ onAdd }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/products')
      .then((response) => {
        if (active) setProducts(response.data.products);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load products.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = [
    { name: 'Electronics', icon: Laptop, color: 'blue' },
    { name: 'Fashion', icon: Shirt, color: 'purple' },
    { name: 'Home', icon: House, color: 'orange' },
  ];

  return (
    <main>
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-label">NEW SEASON COLLECTION</span>
          <h1>Discover products you'll <span>love</span></h1>
          <p>Upgrade your everyday with quality products at friendly prices.</p>
          <div className="hero-buttons">
            <Link className="primary-button" to="/products">Shop Now <ArrowRight size={18} /></Link>
            <Link className="outline-button" to="/products?category=Electronics">Explore Deals</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-circle"></div>
          <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900" alt="Modern ShopEase store" />
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div><span>TOP PICKS</span><h2>Popular Categories</h2></div>
          <Link to="/products">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="category-grid">
          {categories.map(({ name, icon: Icon, color }) => (
            <Link to={`/products?category=${name}`} className="category-card" key={name}>
              <div className={`category-icon ${color}`}><Icon /></div>
              <div><h3>{name}</h3><p>Explore collection</p></div>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div><span>FEATURED</span><h2>Trending Products</h2></div>
        </div>
        <div className="product-grid">
          {loading && <p>Loading products...</p>}
          {!loading && error && <p className="inline-error">{error}</p>}
          {!loading && !error && products.length === 0 && <p>No products are available yet.</p>}
          {!loading && !error && products.slice(0, 4).map((product) => (
            <ProductCard product={product} onAdd={onAdd} key={product._id} />
          ))}
        </div>
      </section>

      <section className="container promo-banner">
        <div><span>LIMITED OFFER</span><h2>Save 20% on smart gadgets</h2><p>Upgrade technology with our special student offer.</p></div>
        <Headphones size={82} />
        <Link to="/products?category=Electronics">Shop Gadgets</Link>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div><span>JUST ARRIVED</span><h2>Latest Products</h2></div>
        </div>
        <div className="product-grid">
          {!loading && !error && products.slice(4, 8).map((product) => (
            <ProductCard product={product} onAdd={onAdd} key={product._id} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
