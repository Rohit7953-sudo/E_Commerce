import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/api';

function AdminLogin({ onAuth }) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await api.post('/auth/admin/login', {
        email: formData.get('email'),
        password: formData.get('password'),
      });
      onAuth(response.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not sign in as admin.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-login-icon"><ShieldCheck size={30} /></div>
        <p className="admin-login-label">SHOP EASE ADMIN</p>
        <h1>Administrator sign in</h1>
        <p className="admin-login-description">Use your separate admin account to manage the store.</p>
        <label>Email address
          <div className="admin-login-input"><Mail size={17} /><input name="email" type="email" required autoComplete="username" placeholder="admin@example.com" /></div>
        </label>
        <label>Password
          <div className="admin-login-input"><Lock size={17} /><input name="password" type="password" required autoComplete="current-password" placeholder="Admin password" /></div>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in to Admin'}</button>
        <Link to="/">Return to ShopEase</Link>
      </form>
    </main>
  );
}

export default AdminLogin;
