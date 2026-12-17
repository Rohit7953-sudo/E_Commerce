import { useEffect, useState } from 'react';
import { Package, Truck } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/orders/my-orders')
      .then((response) => {
        if (active) setOrders(response.data.orders);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load your orders.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page container">
      <div className="page-heading"><div><span>ACCOUNT</span><h1>My Orders</h1></div></div>
      {loading && <p>Loading your orders...</p>}
      {error && <div className="empty-state"><h2>Orders unavailable</h2><p>{error}</p></div>}
      {!loading && !error && orders.length === 0 && (
        <div className="empty-state"><h2>No orders yet</h2><p>Your completed purchases will be listed here.</p></div>
      )}
      {!loading && !error && orders.length > 0 && (
        <div className="order-list">
          {orders.map((order) => {
            const itemCount = order.orderItems.reduce((total, item) => total + item.quantity, 0);
            const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <article className="customer-order" key={order._id}>
                <div className="order-icon">{order.status === 'Shipped' ? <Truck /> : <Package />}</div>
                <div>
                  <span>Order #{order._id.slice(-6).toUpperCase()}</span>
                  <h3>{itemCount} item(s)</h3>
                  <p>{order.orderItems.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p>
                  <p>Placed on {date}</p>
                </div>
                <strong>₹{order.totalAmount.toLocaleString('en-IN')}</strong>
                <span className={`status ${order.status.toLowerCase()}`}>{order.status}</span>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Orders;
