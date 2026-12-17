import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api, { getApiErrorMessage } from '../api/api';

function Products({ onAdd }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const params = {};

    if (search.trim()) params.search = search.trim();
    if (category !== 'All') params.category = category;
    if (minPrice !== '') params.minPrice = minPrice;
    if (maxPrice !== '') params.maxPrice = maxPrice;

    api.get('/products', { params })
      .then((response) => {
        if (active) {
          setProducts(response.data.products);
          setError('');
        }
      })
      .catch((requestError) => {
        if (active) {
          setProducts([]);
          setError(getApiErrorMessage(requestError, 'Could not load products.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, minPrice, maxPrice]);

  function changeSearch(value) {
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) nextParams.set('search', value);
    else nextParams.delete('search');
    setLoading(true);
    setError('');
    setSearchParams(nextParams, { replace: true });
  }

  function chooseCategory(value) {
    const nextParams = {};
    if (search.trim()) nextParams.search = search.trim();
    if (value !== 'All') nextParams.category = value;
    setLoading(true);
    setError('');
    setSearchParams(nextParams);
  }

  return (
    <main className="page container">
      <div className="page-heading"><div><span>SHOP COLLECTION</span><h1>All Products</h1></div></div>
      <div className="shop-layout">
        <aside className="filters">
          <h3>Filters</h3>
          <label>Search
            <input type="search" value={search} onChange={(event) => changeSearch(event.target.value)} placeholder="Product name" />
          </label>
          <label>Category
            <select value={category} onChange={(event) => chooseCategory(event.target.value)}>
              <option>All</option><option>Electronics</option><option>Fashion</option><option>Home</option>
            </select>
          </label>
          <label>Minimum price
            <input type="number" min="0" value={minPrice} onChange={(event) => { setLoading(true); setError(''); setMinPrice(event.target.value); }} placeholder="₹0" />
          </label>
          <label>Maximum price
            <input type="number" min="0" value={maxPrice} onChange={(event) => { setLoading(true); setError(''); setMaxPrice(event.target.value); }} placeholder="₹5000" />
          </label>
        </aside>
        <section>
          {loading && <p className="results-count">Loading products...</p>}
          {!loading && !error && <p className="results-count">{products.length} products found</p>}
          {error && <div className="empty-state"><h2>Products unavailable</h2><p>{error}</p></div>}
          {!loading && !error && products.length > 0 && (
            <div className="product-grid product-grid-large">
              {products.map((product) => (
                <ProductCard product={product} onAdd={onAdd} key={product._id} />
              ))}
            </div>
          )}
          {!loading && !error && products.length === 0 && (
            <div className="empty-state"><h2>No products found</h2><p>Try changing your filters.</p></div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Products;
