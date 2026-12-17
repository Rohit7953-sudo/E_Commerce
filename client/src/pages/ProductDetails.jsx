import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/api';

function ProductDetails({ onAdd }) {
  const { id } = useParams();
  const [result, setResult] = useState({ id: '', product: null, loading: true, error: '' });
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;

    api.get(`/products/${id}`)
      .then((response) => {
        if (active) {
          setResult({ id, product: response.data.product, loading: false, error: '' });
          setQuantity(1);
        }
      })
      .catch((requestError) => {
        if (active) {
          setResult({
            id,
            product: null,
            loading: false,
            error: getApiErrorMessage(requestError, 'Could not load this product.'),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const { product, error, loading } = result;
  if (loading || result.id !== id) {
    return <main className="page container empty-state"><p>Loading product...</p></main>;
  }

  if (error || !product) {
    return (
      <main className="page container empty-state">
        <h1>Product unavailable</h1>
        <p>{error || 'Product not found.'}</p>
        <Link to="/products">Back to products</Link>
      </main>
    );
  }

  return (
    <main className="page container product-details">
      <div className="details-image"><img src={product.image} alt={product.name} /></div>
      <div className="details-content">
        <span className="category">{product.category}</span>
        <h1>{product.name}</h1>
        <h2>₹{product.price.toLocaleString('en-IN')}</h2>
        <p>{product.description}</p>
        <p className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
          {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
        </p>
        <div className="quantity-row">
          <span>Quantity</span>
          <div className="quantity-control">
            <button type="button" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
              <Minus size={16} />
            </button>
            <b>{quantity}</b>
            <button type="button" disabled={quantity >= product.stock} onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}>
              <Plus size={16} />
            </button>
          </div>
        </div>
        <button
          className="primary-button add-detail"
          type="button"
          disabled={product.stock === 0}
          onClick={() => onAdd(product, quantity)}
        >
          <ShoppingCart size={18} /> Add to Cart
        </button>
      </div>
    </main>
  );
}

export default ProductDetails;
