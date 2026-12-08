import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import useAuth from '../context/useAuth';

function isUpcoming(appointment) {
  return appointment.status !== 'cancelled' &&
    appointment.status !== 'completed' &&
    String(appointment.date).slice(0, 10) >= new Date().toISOString().slice(0, 10);
}

export default function PatientDashboard() {
  const { token, user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const upcoming = appointments.filter(isUpcoming).sort((left, right) =>
    String(left.date).localeCompare(String(right.date)) || left.timeSlot.localeCompare(right.timeSlot)
  );
  const nextAppointment = upcoming[0];
  return (
    <main className="page-container">
      <section className="dashboard-welcome">
        <div>
          <span className="welcome-tag">PATIENT DASHBOARD</span>
          <h1>Welcome, {user?.name || 'Patient'}</h1>
          <p>Keep track of your care and manage your upcoming clinic visits.</p>
        </div>
        <Link className="primary-link" to="/book">Book an appointment</Link>
      </section>

      {error && <div className="error-message" role="alert">{error} <button type="button" className="text-button" onClick={retryAppointments}>Try again</button></div>}

      <section className="summary-grid" aria-label="Appointment summary">
        <article className="summary-card"><span>Total appointments</span><strong>{loading ? '—' : appointments.length}</strong></article>
        <article className="summary-card"><span>Upcoming visits</span><strong>{loading ? '—' : upcoming.length}</strong></article>
        <article className="summary-card"><span>Completed visits</span><strong>{loading ? '—' : appointments.filter(item => item.status === 'completed').length}</strong></article>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div><h2>Your next visit</h2><p>A quick look at your next upcoming appointment.</p></div>
          <Link to="/my-appointments">View all appointments</Link>
        </div>
        {loading ? (
          <div className="loading-screen" role="status">Loading your appointments...</div>
        ) : nextAppointment ? (
          <article className="next-appointment-card">
            <div>
              <span className="appointment-number">{nextAppointment.appointmentNo}</span>
              <h3>{nextAppointment.doctorId?.name || 'Doctor'}</h3>
              <p>{nextAppointment.doctorId?.specialization || 'Clinic appointment'}</p>
              <p>{String(nextAppointment.date).slice(0, 10)} · {nextAppointment.timeSlot} · {nextAppointment.visitType}</p>
            </div>
            <span className={`status-pill status-${nextAppointment.status}`}>{nextAppointment.status}</span>
          </article>
        ) : (
          <div className="empty-state"><h3>No upcoming appointments</h3><p>Choose a doctor and book a time that works for you.</p><Link className="primary-link" to="/book">Find a doctor</Link></div>
        )}
      </section>
    </main>
  );
}
