import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Package, ShoppingBag, Users } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/api';

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get('/products'),
      api.get('/admin/customers'),
      api.get('/orders'),
    ])
      .then(([productResponse, customerResponse, orderResponse]) => {
        if (!active) return;
        setProducts(productResponse.data.products);
        setCustomers(customerResponse.data.customers);
        setOrders(orderResponse.data.orders);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load dashboard data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const revenue = orders.reduce((total, order) => total + order.totalAmount, 0);
  const stats = [
    { label: 'Total Products', value: products.length.toLocaleString('en-IN'), icon: Package, color: 'blue' },
    { label: 'Total Customers', value: customers.length.toLocaleString('en-IN'), icon: Users, color: 'purple' },
    { label: 'Total Orders', value: orders.length.toLocaleString('en-IN'), icon: ShoppingBag, color: 'orange' },
    { label: 'Total Revenue', value: `₹${revenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'green' },
  ];

  return (
    <div className="admin-content">
      <div className="admin-welcome"><div><span>OVERVIEW</span><h2>Store dashboard</h2></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && <p>Loading dashboard data...</p>}
      {!loading && !error && (
        <>
          <div className="stat-grid">
            {stats.map(({ label, value, icon: Icon, color }) => (
              <article className="stat-card" key={label}>
                <div className={`stat-icon ${color}`}><Icon /></div>
                <div><span>{label}</span><h3>{value}</h3></div>
              </article>
            ))}
          </div>
          <section className="table-card">
            <div className="table-heading">
              <h3>Recent Orders</h3>
              <Link to="/admin/orders">Manage orders</Link>
            </div>
            {orders.length === 0 ? <p className="admin-empty">No orders have been placed yet.</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order._id}>
                        <td>#{order._id.slice(-6).toUpperCase()}</td>
                        <td>{order.customer ? order.customer.name : 'Customer account removed'}</td>
                        <td>₹{order.totalAmount.toLocaleString('en-IN')}</td>
                        <td><span className={`status ${order.status.toLowerCase()}`}>{order.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
