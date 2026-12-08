
function formatDate(date) {
  if (!date) return '';
  const [year, month, day] = String(date).slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

const statusColors = {
  booked: { background: '#e5f1ff', color: '#2879d0' },
  'checked-in': { background: '#e0f7f4', color: '#138b7b' },
  'in-consultation': { background: '#fff0df', color: '#d98220' },
  completed: { background: '#e4f7eb', color: '#21864b' },
  cancelled: { background: '#eeeeee', color: '#777777' }
};

export default function AppointmentCard({
  appointmentId,
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelling
}) {
  const badgeStyle = statusColors[status] || statusColors.booked;
  const statusLabel = status.replaceAll('-', ' ');

  return (
    <article className="appointment-card">
      <div className="card-header">
        <span className="appointment-number">
          {appointmentNo}
        </span>

        <span
          className="status-pill"
          aria-label={`Appointment status: ${statusLabel}`}
          style={{
            background: badgeStyle.background,
            color: badgeStyle.color
          }}
        >
          {statusLabel}
        </span>
      </div>

      <div className="appointment-details">
        <h3>{doctorName}</h3>
        {specialization && <p><strong>Specialization:</strong> {specialization}</p>}
        <p><strong>Date:</strong> {formatDate(date)}</p>
        <p><strong>Time:</strong> {timeSlot}</p>
        <p><strong>Visit type:</strong> {visitType}</p>
        <p><strong>Fee:</strong> ₹{fee}</p>

        {visitType === 'video' && (
          <span className="video-tag">VIDEO</span>
        )}
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="cancel-btn"
          onClick={() => {
            if (window.confirm(`Cancel appointment ${appointmentNo}?`)) onCancel(appointmentId);
          }}
          disabled={cancelling}
        >
          {cancelling ? 'Cancelling...' : 'Cancel appointment'}
        </button>
      )}
    </article>
  );
}
