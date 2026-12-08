
export default function DoctorPanel() {

  return (

    <main className="page-container">

      <div className="page-title">

        <span className="welcome-tag">
          DOCTOR WORKSPACE
        </span>

        <h1>Doctor Panel</h1>

        <p>
          Welcome to the MediSlot doctor dashboard.
        </p>

      </div>

      <div className="booking-card">

        <h2>Patient Status Updates</h2>

        <p>
          Manage patient appointments and their visit progress.
        </p>

        <div className="status-flow">

          <span className="status-step blue">
            Booked
          </span>

          <span>→</span>

          <span className="status-step teal">
            Checked-in
          </span>

          <span>→</span>

          <span className="status-step orange">
            In-consultation
          </span>

          <span>→</span>

          <span className="status-step green">
            Completed
          </span>

        </div>

      </div>

    </main>
  );
}
