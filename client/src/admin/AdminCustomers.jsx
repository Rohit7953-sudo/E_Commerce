import { useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../api/api';

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/admin/customers')
      .then((response) => {
        if (active) setCustomers(response.data.customers);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load customers.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-page-heading"><div><span>USERS</span><h2>Customer Management</h2></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="table-card">
        {loading ? <p className="admin-empty">Loading customers...</p> : customers.length === 0 ? (
          <p className="admin-empty">No customers have registered yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer</th><th>Email</th><th>Account Type</th><th>Joined</th></tr></thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td className="customer-name"><b>{customer.name}</b></td>
                    <td>{customer.email}</td>
                    <td>Customer</td>
                    <td>{new Date(customer.createdAt).toLocaleDateString('en-IN')}</td>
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

export default AdminCustomers;
