
import { Link } from 'react-router-dom';

import useAuth from '../context/useAuth';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">M</span>
        MediSlot
      </Link>
      <div className="nav-links">
        {!token && <Link to="/">Login</Link>}
        {!token && <Link to="/register">Register</Link>}
        {token && role === 'patient' && (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}
        {token && role === 'doctor' && (
          <Link to="/doctor">Doctor Panel</Link>
        )}
        {token && (
          <div className="user-section">
            <span className="user-name">
              {user?.name}
            </span>
            <button
              type="button"
              className="logout-btn"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
