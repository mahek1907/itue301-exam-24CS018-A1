
const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey'
};

// Format date as DD/MM/YYYY
function formatDate(date) {

  if (!date) return '';

  const datePart = String(date).slice(0, 10);
  const [year, month, day] = datePart.split('-');

  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({

  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel

}) {

  return (
    <div className="appointment-card">

      <div className="card-header">

        <span className="appointment-number">
          {appointmentNo}
        </span>

        <span className={`status-pill ${statusColors[status] || 'grey'}`}>
          {status}
        </span>

      </div>

      <h3>{doctorName}</h3>

      <div className="appointment-details">

        <p>
          <strong>Date:</strong> {formatDate(date)}
        </p>

        <p>
          <strong>Time:</strong> {timeSlot}
        </p>

        <p>
          <strong>Visit Type:</strong> {visitType}

          {visitType === 'video' && (
            <span className="video-tag">
              VIDEO
            </span>
          )}

        </p>

        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>

      </div>

      {status === 'booked' && (
        <button
          className="cancel-btn"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}

    </div>
  );
}
