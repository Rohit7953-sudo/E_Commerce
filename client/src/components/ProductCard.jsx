import { Link } from 'react-router-dom';
import { PackageCheck, ShoppingCart } from 'lucide-react';

function ProductCard({ product, onAdd }) {
  const productId = product._id || product.id;

  return (
    <article className="product-card">
      <Link to={`/products/${productId}`} className="product-image">
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="product-info">
        <span className="category">{product.category}</span>
        <Link to={`/products/${productId}`}><h3>{product.name}</h3></Link>
        <div className={product.stock > 0 ? 'product-availability in-stock' : 'product-availability out-stock'}>
          <PackageCheck size={15} /> {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </div>
        <div className="product-bottom">
          <strong>₹{product.price.toLocaleString('en-IN')}</strong>
          <button
            type="button"
            disabled={product.stock < 1}
            onClick={() => onAdd(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart size={17} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
