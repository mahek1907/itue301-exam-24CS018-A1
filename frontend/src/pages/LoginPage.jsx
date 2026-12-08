
import { useState } from 'react';

import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();

  const navigate = useNavigate();

  async function handleSubmit(e) {

    e.preventDefault();

    setLoading(true);
    setError('');

    try {

      const response = await fetch(`${API}/auth/login`, {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          email,
          password
        })

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      login(data.user, data.token);

      if (data.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/book');
      }

    } catch (err) {

      setError(err.message || 'Unable to login');

    } finally {

      setLoading(false);

    }
  }

  return (

    <main className="login-container">

      <div className="login-info">

        <span className="welcome-tag">
          YOUR HEALTH, OUR PRIORITY
        </span>

        <h1>
          Healthcare appointments,
          <span> made simpler.</span>
        </h1>

        <p>
          Book your clinic appointments and manage
          your visits conveniently with MediSlot.
        </p>

      </div>

      <form
        className="login-card"
        onSubmit={handleSubmit}
      >

        <h2>Welcome back</h2>

        <p className="muted">
          Sign in to your MediSlot account.
        </p>

        <label>Email Address</label>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Password</label>

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        {error && (
          <p className="error-message">{error}</p>
        )}

        <button
          type="submit"
          className="primary-btn"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>

      </form>

    </main>
  );
}
