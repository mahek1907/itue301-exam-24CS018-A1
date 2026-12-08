import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import useAuth from '../context/useAuth';

const FILTERS = [
  ['all', 'All appointments'],
  ['today', "Today's appointments"],
  ['upcoming', 'Upcoming appointments'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled']
];

const NEXT_STATUS = {
  booked: ['checked-in', 'Check in'],
  'checked-in': ['in-consultation', 'Start consultation'],
  'in-consultation': ['completed', 'Complete consultation']
};

function dayString(date) {
  return String(date).slice(0, 10);
}

function formatStatus(status) {
  return status.replaceAll('-', ' ');
}

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [summary, setSummary] = useState({ total: 0, today: 0, booked: 0, completed: 0 });
  const [doctor, setDoctor] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const requestDashboard = useCallback(() => apiRequest('/appointments/doctor', { token }), [token]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await requestDashboard();
      setAppointments(data.appointments || []);
      setSummary(data.summary || { total: 0, today: 0, booked: 0, completed: 0 });
      setDoctor(data.doctor || null);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load the doctor dashboard.');
    } finally {
      setLoading(false);
    }
  }, [requestDashboard]);

  useEffect(() => {
    let active = true;
    requestDashboard()
      .then(data => {
        if (active) {
          setAppointments(data.appointments || []);
          setSummary(data.summary || { total: 0, today: 0, booked: 0, completed: 0 });
          setDoctor(data.doctor || null);
          setError('');
        }
      })
      .catch(requestError => {
        if (active) setError(requestError.message || 'Unable to load the doctor dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [requestDashboard]);

  const filteredAppointments = useMemo(() => {
    const today = summary.todayDate;
    return appointments.filter(appointment => {
      const appointmentDay = dayString(appointment.date);
      if (filter === 'today') return appointmentDay === today;
      if (filter === 'upcoming') {
        return appointmentDay >= today && !['completed', 'cancelled'].includes(appointment.status);
      }
      if (filter === 'completed' || filter === 'cancelled') return appointment.status === filter;
      return true;
    });
  }, [appointments, filter, summary.todayDate]);

  function refreshDashboard() {
    loadDashboard();
  }

  async function updateStatus(appointment) {
    const transition = NEXT_STATUS[appointment.status];
    if (!transition) return;
    setUpdatingId(appointment._id);
    setActionError('');
    try {
      await apiRequest(`/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: transition[0] }
      });
      await loadDashboard();
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to update appointment status.');
    } finally {
      setUpdatingId('');
    }
  }

  async function updateAvailability() {
    if (!doctor) return;
    setSavingAvailability(true);
    setActionError('');
    try {
      await apiRequest('/doctors/me/availability', {
        method: 'PATCH',
        token,
        body: { isAvailable: !doctor.isAvailable }
      });
      await loadDashboard();
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to update availability.');
    } finally {
      setSavingAvailability(false);
    }
  }

  return (
    <main className="page-container doctor-dashboard">
      <header className="dashboard-welcome doctor-welcome">
        <div>
          <span className="welcome-tag">DOCTOR WORKSPACE</span>
          <h1>{doctor?.name || 'Doctor dashboard'}</h1>
          <p>{doctor?.specialization || 'Review your patient appointments and clinic availability.'}</p>
        </div>
        <div className="availability-control">
          <span className={`availability-state ${doctor?.isAvailable ? 'is-available' : 'is-unavailable'}`}>
            {doctor ? (doctor.isAvailable ? 'Available' : 'Unavailable') : 'Loading availability'}
          </span>
          <button type="button" className="secondary-btn" onClick={updateAvailability} disabled={!doctor || loading || savingAvailability}>
            {savingAvailability ? 'Saving...' : `Set ${doctor?.isAvailable ? 'unavailable' : 'available'}`}
          </button>
        </div>
      </header>

      {actionError && <p className="error-message" role="alert">{actionError}</p>}

      <section className="summary-grid" aria-label="Appointment summary">
        <article className="summary-card"><span>Total appointments</span><strong>{loading ? '—' : summary.total}</strong></article>
        <article className="summary-card"><span>Today's appointments</span><strong>{loading ? '—' : summary.today}</strong></article>
        <article className="summary-card"><span>Booked appointments</span><strong>{loading ? '—' : summary.booked}</strong></article>
        <article className="summary-card"><span>Completed appointments</span><strong>{loading ? '—' : summary.completed}</strong></article>
      </section>

      <section className="dashboard-section">
        <div className="section-heading doctor-table-heading">
          <div><h2>Patient appointments</h2><p>Appointments assigned to your doctor profile.</p></div>
          <button type="button" className="secondary-btn" onClick={refreshDashboard} disabled={loading}>Refresh</button>
        </div>
        <div className="filter-row doctor-filter-row">
          {FILTERS.map(([value, label]) => (
            <button type="button" key={value} className={`filter-chip ${filter === value ? 'active' : ''}`} onClick={() => setFilter(value)} aria-pressed={filter === value}>{label}</button>
          ))}
        </div>

        {loading ? (
          <div className="loading-screen" role="status">Loading patient appointments...</div>
        ) : error ? (
          <div className="empty-state"><p className="error-message" role="alert">{error}</p><button type="button" className="secondary-btn" onClick={refreshDashboard}>Try again</button></div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty-state"><h3>No appointments found</h3><p>There are no patient appointments in this view.</p></div>
        ) : (
          <div className="table-scroll">
            <table className="appointments-table">
              <thead>
                <tr>
                  <th>Appointment</th><th>Patient</th><th>Date &amp; time</th><th>Visit type</th><th>Fee</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map(appointment => {
                  const patient = appointment.patientId || {};
                  const transition = NEXT_STATUS[appointment.status];
                  return (
                    <tr key={appointment._id}>
                      <td><strong>{appointment.appointmentNo}</strong></td>
                      <td><strong>{patient.name || 'Patient'}</strong><span className="table-secondary">{patient.email || 'Email unavailable'}</span><span className="table-secondary">{patient.phone || 'Phone unavailable'}</span></td>
                      <td>{dayString(appointment.date)}<span className="table-secondary">{appointment.timeSlot}</span></td>
                      <td>{appointment.visitType}</td>
                      <td>₹{appointment.fee}</td>
                      <td><span className={`status-pill status-${appointment.status}`}>{formatStatus(appointment.status)}</span></td>
                      <td>
                        {transition ? (
                          <button type="button" className="action-btn" onClick={() => updateStatus(appointment)} disabled={updatingId === appointment._id}>
                            {updatingId === appointment._id ? 'Updating...' : transition[1]}
                          </button>
                        ) : <span className="table-secondary">No further action</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
