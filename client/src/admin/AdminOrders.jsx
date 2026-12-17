import { useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../api/api';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/orders')
      .then((response) => {
        if (active) setOrders(response.data.orders);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load orders.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(orderId, status) {
    setUpdatingId(orderId);
    setError('');

    try {
      const response = await api.patch(`/orders/${orderId}/status`, { status });
      setOrders((current) => current.map((order) => (
        order._id === orderId ? { ...order, status: response.data.order.status } : order
      )));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update this order.'));
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading"><div><span>SALES</span><h2>Order Management</h2></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="table-card">
        {loading ? <p className="admin-empty">Loading orders...</p> : orders.length === 0 ? (
          <p className="admin-empty">No orders have been placed yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-6).toUpperCase()}</td>
                    <td>{order.customer ? `${order.customer.name} (${order.customer.email})` : 'Customer account removed'}</td>
                    <td>{order.orderItems.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</td>
                    <td>₹{order.totalAmount.toLocaleString('en-IN')}</td>
                    <td>
                      <select
                        className={`status-select ${order.status.toLowerCase()}`}
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(event) => updateStatus(order._id, event.target.value)}
                      >
                        <option>Processing</option><option>Shipped</option><option>Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOrders;
