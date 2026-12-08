
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {

  // Task 2 will load actual appointments from the API.
  const appointments = [];

  function handleCancel(appointmentNo) {
    console.log('Cancel appointment:', appointmentNo);
  }

  return (

    <main className="page-container">

      <div className="page-title">

        <span className="welcome-tag">
          PATIENT DASHBOARD
        </span>

        <h1>My Appointments</h1>

        <p>
          View and manage your clinic appointments.
        </p>

      </div>

      {appointments.length === 0 ? (

        <div className="empty-state">

          <h2>No appointments yet</h2>

          <p>
            Your booked appointments will appear here.
          </p>

        </div>

      ) : (

        <div className="appointments-grid">

          {appointments.map(appointment => (

            <AppointmentCard

              key={appointment.appointmentNo}

              appointmentNo={appointment.appointmentNo}

              doctorName={appointment.doctorName}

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
