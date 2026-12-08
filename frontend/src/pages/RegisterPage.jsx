import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import useAuth from '../context/useAuth';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function updateField(event) {
    setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() || undefined, password: form.password }
      });
      login(data.user, data.token);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-container">
      <section className="login-info">
        <span className="welcome-tag">PATIENT REGISTRATION</span>
        <h1>Better care starts with an easier booking.</h1>
        <p>Create a patient account to book appointments and manage your clinic visits.</p>
      </section>
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>Create your account</h2>
        <p className="muted">All fields marked required must be completed.</p>
        <label htmlFor="register-name">Full name</label>
        <input id="register-name" name="name" autoComplete="name" value={form.name} onChange={updateField} required maxLength={100} />
        <label htmlFor="register-email">Email address</label>
        <input id="register-email" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required />
        <label htmlFor="register-phone">Phone number <span className="optional-label">(optional)</span></label>
        <input id="register-phone" name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} placeholder="10 digits" autoComplete="tel" value={form.phone} onChange={updateField} />
        <label htmlFor="register-password">Password</label>
        <input id="register-password" name="password" type="password" autoComplete="new-password" minLength={6} value={form.password} onChange={updateField} required />
        <label htmlFor="register-confirm-password">Confirm password</label>
        <input id="register-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={6} value={form.confirmPassword} onChange={updateField} required />
        {error && <p className="error-message" role="alert">{error}</p>}
        <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Creating account...' : 'Create patient account'}</button>
        <p className="form-footer">Already registered? <Link to="/">Log in</Link></p>
      </form>
    </main>
  );
}
