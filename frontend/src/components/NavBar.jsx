
import { Link } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export default function NavBar() {

  const { token, role, user, logout } = useAuth();

  return (
    <nav className="navbar">

      <Link to="/" className="brand">
        <span className="brand-icon">M</span>
        MediSlot
      </Link>

      <div className="nav-links">

        {token && role === 'patient' && (
          <>
            <Link to="/book">Book Appointment</Link>

            <Link to="/my-appointments">
              My Appointments
            </Link>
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
