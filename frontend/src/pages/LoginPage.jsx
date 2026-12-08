import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import useAuth from '../context/useAuth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password }
      });
      if (!['patient', 'doctor'].includes(data.user?.role)) {
        throw new Error('This account does not have patient or doctor access.');
      }
      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to log in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-container">
      <section className="login-info">
        <span className="welcome-tag">YOUR HEALTH, OUR PRIORITY</span>
        <h1>Healthcare appointments, <span>made simpler.</span></h1>
        <p>Book clinic appointments and manage your visits conveniently with MediSlot.</p>
        <div className="login-highlights"><span>✓ Verified clinic doctors</span><span>✓ Convenient appointment management</span></div>
      </section>
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>Welcome back</h2>
        <p className="muted">Sign in to your MediSlot account.</p>
        <label htmlFor="login-email">Email address</label>
        <input id="login-email" type="email" placeholder="Enter your email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" placeholder="Enter your password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
        {error && <p className="error-message" role="alert">{error}</p>}
        <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
        <p className="form-footer">New to MediSlot? <Link to="/register">Create a patient account</Link></p>
      </form>
    </main>
  );
}
