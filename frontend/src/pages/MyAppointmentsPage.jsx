
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API_URL = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Required states
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Client-side filters
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  // Fetch patient's appointments
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/appointments/my`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Handle expired or invalid token
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Failed to load appointments'
          );
        }

        // Store API response, never hardcode appointments
        const appointmentList = Array.isArray(data)
          ? data
          : data.appointments || data.data?.appointments || [];

        setAppointments(appointmentList);

      } catch (err) {
        setError(
          'Unable to load your appointments. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAppointments();
    } else {
      navigate('/', { replace: true });
    }
  }, [token, logout, navigate]);

  // Cancel appointment using MongoDB _id
  const handleCancel = async (appointmentId) => {
    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointmentId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Handle unauthorized request
      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to cancel appointment'
        );
      }

      // Get updated appointment from server response
      const updatedAppointment =
        data.appointment ||
        data.data?.appointment ||
        data.data ||
        data;

      // Update state without another GET request
      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, ...updatedAppointment }
            : appointment
        )
      );

    } catch (err) {
      alert(err.message || 'Unable to cancel appointment');
    }
  };

  // Combine both filters on already-fetched appointments
  const filteredAppointments = appointments.filter(
    (appointment) =>
      (status === 'All' || appointment.status === status) &&
      (type === 'All' || appointment.visitType === type)
  );

  // Loading indicator
  if (loading) {
    return (
      <div className="loading-screen">
        <h3>Loading appointments...</h3>
      </div>
    );
  }

  // Error message
  if (error) {
    return (
      <div className="page-container">
        <p className="error-message">
          Unable to load your appointments. Please try again.
        </p>
      </div>
    );
  }

  return (
    <main className="page-container">

      <div className="page-title">
        <span className="welcome-tag">
          PATIENT SERVICES
        </span>

        <h1>My Appointments</h1>

        <p>View and manage your clinic appointments.</p>
      </div>

      {/* Combined client-side filters */}
      <div className="filter-row">

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by appointment status"
        >
          <option value="All">All Statuses</option>
          <option value="booked">Booked</option>
          <option value="checked-in">Checked-in</option>
          <option value="in-consultation">In-consultation</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="Filter by visit type"
        >
          <option value="All">All Visit Types</option>
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>

      </div>

      {/* Appointment cards */}
      {filteredAppointments.length === 0 ? (

        <div className="empty-state">
          <h3>No appointments found</h3>
          <p>
            Try changing your filters or book a new appointment.
          </p>
        </div>

      ) : (

        <div className="appointments-grid">

          {filteredAppointments.map((appointment) => (

            <AppointmentCard
              key={appointment._id}

              appointmentId={appointment._id}
              appointmentNo={appointment.appointmentNo}

              doctorName={
                appointment.doctorName ||
                appointment.doctor?.name ||
                'Doctor'
              }

              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}

              onCancel={handleCancel}
            />

          ))}

        </div>

      )}

    </main>
  );
}
