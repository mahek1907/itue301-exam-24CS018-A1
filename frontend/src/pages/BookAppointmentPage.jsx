import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import useAuth from '../context/useAuth';

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [minimumDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [visitType, setVisitType] = useState('in-person');
  const [doctors, setDoctors] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        const data = await apiRequest('/doctors');
        if (!active) return;
        setDoctors(data.doctors || []);
        setTimeSlots(data.timeSlots || []);
      } catch (requestError) {
        if (active) setError(requestError.message || 'Unable to load doctors.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find(doctor => doctor._id === doctorId);
  const estimatedFee = useMemo(() => {
    if (!selectedDoctor) return null;
    return visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee;
  }, [selectedDoctor, visitType]);

  async function handleBooking(event) {
    event.preventDefault();
    setError('');
    setSuccess(null);
    if (!selectedDoctor?.isAvailable) {
      setError('Please choose a doctor who is currently available.');
      return;
    }

    setBooking(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: { doctorId: selectedDoctor._id, date, timeSlot, visitType }
      });
      const appointment = data.appointment;
      if (!appointment?.appointmentNo) throw new Error('Booking completed but the appointment number was not returned.');
      setSuccess(appointment);
    } catch (requestError) {
      setError(requestError.message || 'Unable to book this appointment.');
    } finally {
      setBooking(false);
    }
  }

  function viewAppointments() {
    navigate('/my-appointments', {
      state: {
        appointmentNo: success.appointmentNo,
        successMessage: 'Your appointment was booked successfully.'
      }
    });
  }

  return (
    <main className="page-container">
      <div className="page-title">
        <span className="welcome-tag">PATIENT SERVICES</span>
        <h1>Book an Appointment</h1>
        <p>Choose an available doctor and a convenient appointment time.</p>
      </div>

      <form className="booking-card" onSubmit={handleBooking}>
        <h2>Appointment details</h2>
        <label htmlFor="doctor-select">Select doctor</label>
        <select id="doctor-select" value={doctorId} onChange={event => { setDoctorId(event.target.value); setSuccess(null); }} required disabled={loadingDoctors}>
          <option value="">{loadingDoctors ? 'Loading doctors...' : 'Choose a doctor'}</option>
          {doctors.map(doctor => (
            <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
              {doctor.name} — {doctor.specialization} · ₹{doctor.consultationFee} · {doctor.isAvailable ? 'Available' : 'Unavailable'}
            </option>
          ))}
        </select>

        {selectedDoctor && (
          <div className={`doctor-selection ${selectedDoctor.isAvailable ? '' : 'doctor-unavailable'}`}>
            <div><strong>{selectedDoctor.name}</strong><span>{selectedDoctor.specialization}</span></div>
            <span className="availability-label">{selectedDoctor.isAvailable ? 'Available for booking' : 'Currently unavailable'}</span>
          </div>
        )}

        <div className="form-row">
          <div>
            <label htmlFor="appointment-date">Appointment date</label>
            <input id="appointment-date" type="date" min={minimumDate} value={date} onChange={event => setDate(event.target.value)} required />
          </div>
          <div>
            <label htmlFor="appointment-time">Time slot</label>
            <select id="appointment-time" value={timeSlot} onChange={event => setTimeSlot(event.target.value)} required disabled={!timeSlots.length}>
              <option value="">Choose a time</option>
              {timeSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </div>
        </div>

        <label htmlFor="visit-type">Visit type</label>
        <select id="visit-type" value={visitType} onChange={event => setVisitType(event.target.value)}>
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>

        <div className="fee-box">
          <div><span>Estimated consultation fee</span><small>Final fee is calculated by the clinic server.</small></div>
          <strong>{estimatedFee === null ? '—' : `₹${estimatedFee}`}</strong>
        </div>

        {loadingDoctors && <p className="loading-inline" role="status">Loading doctors and appointment availability...</p>}
        {!loadingDoctors && !doctors.length && !error && <p className="empty-inline">No doctors are listed yet. Please check back later.</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        {success && (
          <div className="success-message" role="status">
            <strong>Appointment booked!</strong>
            <span>Your appointment number is <b>{success.appointmentNo}</b>. Final fee: ₹{success.fee}.</span>
            <button type="button" className="text-button" onClick={viewAppointments}>View my appointments</button>
          </div>
        )}
        {timeSlots.length === 0 && !loadingDoctors && <p className="error-message">Appointment times are unavailable. Please reload the page and try again.</p>}
        <button type="submit" className="primary-btn" disabled={loadingDoctors || booking || !selectedDoctor?.isAvailable || !timeSlots.length}>
          {booking ? 'Booking appointment...' : 'Confirm appointment'}
        </button>
        <p className="form-footer"><Link to="/my-appointments">View my appointments</Link></p>
      </form>
    </main>
  );
}
