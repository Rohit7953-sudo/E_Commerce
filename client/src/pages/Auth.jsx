import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/api';

export function Login({ onAuth }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await api.post('/auth/login', {
        email: formData.get('email'),
        password: formData.get('password'),
      });
      onAuth(response.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not log in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-logo">Shop<span>Ease</span></div>
        <h1>Welcome back</h1>
        <p>Sign in to continue shopping</p>
        <label>Email address<div className="input-icon"><Mail size={17} /><input name="email" type="email" required placeholder="student@example.com" /></div></label>
        <label>Password<div className="input-icon"><Lock size={17} /><input name="password" type={showPassword ? 'text' : 'password'} required placeholder="Enter password" /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Logging in...' : 'Login'}</button>
        <p className="auth-switch">New to ShopEase? <Link to="/register">Create an account</Link></p>
      </form>
    </main>
  );
}

export function Register({ onAuth }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await api.post('/auth/register', {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
      });
      onAuth(response.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-logo">Shop<span>Ease</span></div>
        <h1>Create account</h1>
        <p>Join ShopEase today</p>
        <label>Full name<div className="input-icon"><User size={17} /><input name="name" type="text" required placeholder="Your name" /></div></label>
        <label>Email address<div className="input-icon"><Mail size={17} /><input name="email" type="email" required placeholder="student@example.com" /></div></label>
        <label>Password<div className="input-icon"><Lock size={17} /><input name="password" type={showPassword ? 'text' : 'password'} required minLength="6" placeholder="Minimum 6 characters" /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account...' : 'Create Account'}</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
