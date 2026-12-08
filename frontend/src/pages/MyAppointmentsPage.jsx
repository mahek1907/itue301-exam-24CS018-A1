import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { apiRequest } from '../api';
import useAuth from '../context/useAuth';

const STATUSES = [
  ['All', 'All statuses'],
  ['booked', 'Booked'],
  ['checked-in', 'Checked-in'],
  ['in-consultation', 'In-consultation'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled']
];

export default function MyAppointmentsPage() {
  const { token, user } = useAuth();
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const requestAppointments = useCallback(() => apiRequest('/appointments/my', { token }), [token]);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await requestAppointments();
      setAppointments(data.appointments || []);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load your appointments.');
    } finally {
      setLoading(false);
    }
  }, [requestAppointments]);

  useEffect(() => {
    let active = true;
    requestAppointments()
      .then(data => {
        if (active) {
          setAppointments(data.appointments || []);
          setError('');
        }
      })
      .catch(requestError => {
        if (active) setError(requestError.message || 'Unable to load your appointments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [requestAppointments]);

  function retryAppointments() {
    loadAppointments();
  }

  async function handleCancel(appointmentId) {
    setCancellingId(appointmentId);
    setActionError('');
    try {
      const data = await apiRequest(`/appointments/${appointmentId}/cancel`, { method: 'PATCH', token });
      if (!data.appointment) throw new Error('The server did not return the updated appointment.');
      setAppointments(previous => previous.map(appointment =>
        appointment._id === appointmentId ? { ...appointment, ...data.appointment } : appointment
      ));
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to cancel this appointment.');
    } finally {
      setCancellingId('');
    }
  }

  const filteredAppointments = appointments.filter(appointment =>
    (status === 'All' || appointment.status === status) &&
    (type === 'All' || appointment.visitType === type)
  );

  return (
    <main className="page-container">
      <div className="page-title">
        <span className="welcome-tag">PATIENT SERVICES</span>
        <h1>My Appointments</h1>
        <p>{user?.name ? `${user.name}, view and manage your clinic visits.` : 'View and manage your clinic visits.'}</p>
      </div>

      {location.state?.successMessage && (
        <div className="success-message booking-confirmation" role="status">
          <strong>{location.state.successMessage}</strong>
          {location.state.appointmentNo && <span>Appointment number: <b>{location.state.appointmentNo}</b></span>}
        </div>
      )}
      {actionError && <p className="error-message" role="alert">{actionError}</p>}

      <div className="appointment-toolbar">
        <div className="filter-row">
          <label className="filter-control">Status
            <select value={status} onChange={event => setStatus(event.target.value)} aria-label="Filter by appointment status">
              {STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="filter-control">Visit type
            <select value={type} onChange={event => setType(event.target.value)} aria-label="Filter by visit type">
              <option value="All">All visit types</option>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>
        <Link className="primary-link" to="/book">Book appointment</Link>
      </div>

      {loading ? (
        <div className="loading-screen" role="status">Loading your appointments...</div>
      ) : error ? (
        <div className="empty-state"><p className="error-message" role="alert">{error}</p><button type="button" className="secondary-btn" onClick={retryAppointments}>Try again</button></div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <h3>{appointments.length ? 'No appointments match these filters' : 'No appointments yet'}</h3>
          <p>{appointments.length ? 'Try another status or visit type.' : 'Book an appointment to see it listed here.'}</p>
          {!appointments.length && <Link className="primary-link" to="/book">Book an appointment</Link>}
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map(appointment => (
            <AppointmentCard
              key={appointment._id}
              appointmentId={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorName || appointment.doctorId?.name || 'Doctor'}
              specialization={appointment.doctorId?.specialization}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              cancelling={cancellingId === appointment._id}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}
