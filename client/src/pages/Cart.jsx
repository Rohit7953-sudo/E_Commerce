import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';

function Cart({
  cart,
  totalAmount,
  loading,
  checkingOut,
  user,
  onChange,
  onRemove,
  onCheckout,
}) {
  if (!user) {
    return (
      <main className="page container empty-cart">
        <ShoppingBag size={58} />
        <h1>Log in to view your cart</h1>
        <p>Your cart is saved to your customer account.</p>
        <Link className="primary-button" to="/login">Login</Link>
      </main>
    );
  }

  if (loading) {
    return <main className="page container empty-state"><p>Loading your cart...</p></main>;
  }

  if (cart.length === 0) {
    return (
      <main className="page container empty-cart">
        <ShoppingBag size={58} />
        <h1>Your cart is empty</h1>
        <p>Add some products and they will appear here.</p>
        <Link className="primary-button" to="/products">Continue Shopping</Link>
      </main>
    );
  }

  return (
    <main className="page container">
      <div className="page-heading"><div><span>YOUR SELECTION</span><h1>Shopping Cart</h1></div></div>
      <div className="cart-layout">
        <section className="cart-items">
          {cart.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div className="cart-item-info">
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <strong>₹{item.price.toLocaleString('en-IN')}</strong>
                {item.stock < item.quantity && <small className="out-stock">Only {item.stock} currently in stock</small>}
              </div>
              <div className="quantity-control">
                <button type="button" disabled={item.quantity <= 1} onClick={() => onChange(item.id, item.quantity - 1)}>
                  <Minus size={15} />
                </button>
                <b>{item.quantity}</b>
                <button type="button" disabled={item.quantity >= item.stock} onClick={() => onChange(item.id, item.quantity + 1)}>
                  <Plus size={15} />
                </button>
              </div>
              <button className="remove-button" type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}>
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </section>
        <aside className="cart-summary">
          <h3>Order Summary</h3>
          <div><span>Subtotal</span><b>₹{totalAmount.toLocaleString('en-IN')}</b></div>
          <div><span>Shipping</span><b>Free</b></div>
          <hr />
          <div className="summary-total"><span>Total</span><b>₹{totalAmount.toLocaleString('en-IN')}</b></div>
          <button className="checkout-button" type="button" disabled={checkingOut} onClick={onCheckout}>
            {checkingOut ? 'Placing order...' : 'Place Order'}
          </button>
        </aside>
      </div>
    </main>
  );
}

export default Cart;
