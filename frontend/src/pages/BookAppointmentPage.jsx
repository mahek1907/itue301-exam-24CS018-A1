
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30'
];

export default function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Fetch available doctors
  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await fetch(`${API}/doctors`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load doctors');
        }

        const doctorList = Array.isArray(data)
          ? data
          : data.doctors || [];

        setDoctors(doctorList.filter(d => d.isAvailable));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDoctors();
  }, []);

  // Find selected doctor
  const selectedDoctor = doctors.find(d => d._id === doctor);

  // Calculate fee during render
  const payableFee = selectedDoctor
    ? Math.round(
        selectedDoctor.consultationFee *
        (visitType === 'video' ? 0.8 : 1)
      )
    : 0;

  // Submit appointment
  async function handleBooking(e) {
    e.preventDefault();

    setBooking(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Booking failed'
        );
      }

      // Read appointment number from server response
      const appointmentNo =
        data.appointment?.appointmentNo ||
        data.appointmentNo;

      if (!appointmentNo) {
        throw new Error('Booking succeeded, but appointment number was not returned.');
      }

      setMessage(
        `Appointment booked successfully! Your Appointment No: ${appointmentNo}`
      );

      setDoctor('');
      setDate('');
      setTimeSlot('09:00');
      setVisitType('in-person');

    } catch (err) {
      setError(err.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <main className="page-container">
      <div className="page-title">
        <span className="welcome-tag">PATIENT SERVICES</span>
        <h1>Book an Appointment</h1>
        <p>Select your preferred doctor, date and time.</p>
      </div>

      <form className="booking-card" onSubmit={handleBooking}>
        <h2>Appointment Details</h2>

        <label>Select Doctor</label>
        <select
          value={doctor}
          onChange={e => setDoctor(e.target.value)}
          required
        >
          <option value="">Choose a doctor</option>

          {doctors.map(d => (
            <option key={d._id} value={d._id}>
              {d.name} — {d.specialization}
              (₹{d.consultationFee})
            </option>
          ))}
        </select>

        <div className="form-row">
          <div>
            <label>Select Date</label>
            <input
              type="date"
              min={new Date().toLocaleDateString('en-CA')}
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Time Slot</label>
            <select
              value={timeSlot}
              onChange={e => setTimeSlot(e.target.value)}
            >
              {TIME_SLOTS.map(slot => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label>Visit Type</label>
        <select
          value={visitType}
          onChange={e => setVisitType(e.target.value)}
        >
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>

        <div className="fee-box">
          <span>Payable fee:</span>
          <strong>₹{payableFee}</strong>
        </div>

        {loading && <p>Loading doctors...</p>}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {message && (
          <p className="success-message">{message}</p>
        )}

        <button
          type="submit"
          className="primary-btn"
          disabled={loading || booking || !selectedDoctor}
        >
          {booking ? 'Booking...' : 'Confirm Appointment'}
        </button>
      </form>
    </main>
  );
}
