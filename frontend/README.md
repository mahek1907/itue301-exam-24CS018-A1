# MediSlot – Clinic Appointment Booking System

## Project Overview

MediSlot is a React-based clinic appointment booking application that allows patients to book appointments with doctors and manage their visits.

The application provides authentication, appointment booking, appointment management, role-based access control, and lazy-loaded doctor tools.

## Technologies Used

- React 19
- Vite 8
- React Router DOM
- JavaScript (ES6+)
- HTML5
- CSS3
- Fetch API
- React Context API
- React Hooks

## Project Structure

```text
frontend/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── AppointmentCard.jsx
│   │   ├── NavBar.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── api.js
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── PatientDashboard.jsx
│   │   ├── BookAppointmentPage.jsx
│   │   ├── MyAppointmentsPage.jsx
│   │   └── DoctorPanel.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
│
├── screenshots/
│   ├── before-lazy-build.png
│   ├── after-lazy-build.png
│   └── doctor-network.png
│
├── .env
├── index.html
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to frontend

```bash
cd frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the frontend directory.

```env
VITE_API_URL=http://localhost:5000/api/v1
```

The environment variable specifies the base URL of the Express backend API.

### 5. Start development server

```bash
npm run dev
```

### 6. Create production build

```bash
npm run build
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts development server |
| `npm run build` | Creates production build |
| `npm run preview` | Previews production build |
| `npm run lint` | Runs code linting |

---

# Task 1: React Frontend Development

## 1. Application Pages

The application contains the following pages:

### Login Page

- Provides email and password authentication using the Express API.
- Redirects patient and doctor accounts to their role-specific dashboard.
- Clears expired sessions and returns API authentication errors to the user.

### Patient Registration

- Creates patient-only accounts through the backend.
- Validates required details and signs the new patient in after registration.

### Patient Dashboard

- Displays the patient's appointment totals and next upcoming visit from the API.
- Links to appointment booking and appointment history.

### Book Appointment Page

- Displays available doctors.
- Allows patients to select a doctor.
- Provides date and time-slot selection.
- Supports in-person and video consultations.
- Calculates consultation fees dynamically.
- Submits appointment details to the backend.

### My Appointments Page

- Displays the patient's appointments.
- Shows appointment details and status.
- Provides appointment cancellation functionality.

### Doctor Panel

- Loads appointments assigned to the authenticated doctor's linked profile.
- Shows patient contact details, appointment summaries, filters and availability.
- Advances appointment status through the permitted sequence.
- Accessible only to authenticated doctors.

## 2. Reusable Components

### AppointmentCard

Displays:
- Appointment number
- Doctor name
- Appointment date
- Time slot
- Visit type
- Consultation fee
- Appointment status

The Cancel Appointment button is displayed only for appointments with `booked` status.

### NavBar

Provides navigation links using React Router's `Link` component.

### ProtectedRoute

Protects application routes based on authentication and user roles.

## 3. Authentication Context

The application uses React Context API to manage authentication globally.

The AuthContext maintains:

- `user`
- `token`
- `role`

It also provides:

- `login()`
- `logout()`

The authentication token is used for protected API requests.

---

# Task 2: API Consumption, Lazy Loading and Measured Performance

## 1. API Integration

The React frontend communicates with the Express backend using the Fetch API.

The backend base URL is configured through the Vite environment variable:

```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

### GET – Retrieve Patient Appointments

Endpoint:

```http
GET /api/v1/appointments/my
```

The request is executed inside `useEffect()`.

The authentication token is sent through the Authorization header:

```javascript
headers: {
  Authorization: `Bearer ${token}`
}
```

The page maintains three primary states:

- `appointments`
- `loading`
- `error`

The page displays a loading indicator while fetching data and an error message if the request fails.

If the server returns HTTP 401, the application logs out the user and redirects to the login page.

## 2. Client-Side Filtering

Two filters are implemented:

**Status Filter**
- All
- booked
- checked-in
- in-consultation
- completed
- cancelled

**Visit Type Filter**
- All
- in-person
- video

Both filters operate together on the already-fetched appointments array without making additional API requests.

```javascript
const filteredAppointments = appointments.filter(
  (appointment) =>
    (status === 'All' || appointment.status === status) &&
    (type === 'All' || appointment.visitType === type)
);
```

## 3. Appointment Cancellation

Endpoint:

```http
PATCH /api/v1/appointments/:id/cancel
```

The cancellation request includes the authentication token.

After successful cancellation, the updated appointment is modified directly in React state using `setAppointments()`.

No additional GET request is required.

## 4. Appointment Booking

Endpoint:

```http
POST /api/v1/appointments
```

The booking request sends:

- Doctor ID
- Appointment date
- Time slot
- Visit type

The server-generated appointment number is displayed after successful booking.

If booking fails, the server's error message is displayed to the user.

## 5. Lazy Loading with React.lazy()

The DoctorPanel component is loaded using React's `lazy()` function.

```javascript
const DoctorPanel = lazy(
  () => import('./pages/DoctorPanel')
);
```

The component is wrapped inside `Suspense`:

```jsx
<Suspense
  fallback={
    <div className="loading-screen">
      Loading doctor tools...
    </div>
  }
>
  <DoctorPanel />
</Suspense>
```

This enables code splitting and creates a separate JavaScript chunk for DoctorPanel.

The DoctorPanel chunk is downloaded when the doctor route is accessed rather than being included in the initial application bundle.

## 6. Role-Based Route Protection

The DoctorPanel route is protected using:

```jsx
<ProtectedRoute requiredRole="doctor">
  <Suspense fallback={<div>Loading doctor tools...</div>}>
    <DoctorPanel />
  </Suspense>
</ProtectedRoute>
```

The access rules are:

- Unauthenticated users are redirected to `/`.
- Authenticated users without the doctor role are redirected to `/my-appointments`.
- Authenticated doctors can access `/doctor`.

---

# 7. Performance Measurement

Production builds are generated using:

```bash
npm run build
```

The JavaScript bundle size is measured before and after implementing lazy loading.

## Bundle Size Comparison

| Build Stage | Main JavaScript Bundle |
|---|---:|
| Before Lazy Loading | To be measured |
| After Lazy Loading | 270.33 kB |

### After Lazy Loading Build Output

The production build generates a separate JavaScript chunk for DoctorPanel.

| Generated File | Size |
|---|---:|
| Main JavaScript bundle | 270.33 kB |
| DoctorPanel chunk | 1.02 kB |
| CSS bundle | 1.98 kB |

The separate DoctorPanel chunk demonstrates successful code splitting.

*Note: Replace the before-lazy-loading value with the actual measured build output.*

## 8. Performance Evidence Screenshots

The following screenshots are included as performance evidence.

### Screenshot 1: Build Before Lazy Loading

![Build Before Lazy Loading](screenshots/before-lazy-build.png)

Shows the production build output before implementing lazy loading.

### Screenshot 2: Build After Lazy Loading

![Build After Lazy Loading](screenshots/after-lazy-build.png)

Shows the production build output with a separate DoctorPanel JavaScript chunk.

### Screenshot 3: Chrome DevTools Network Analysis

![DoctorPanel Network Analysis](screenshots/doctor-network.png)

Shows the DoctorPanel JavaScript chunk being requested when the `/doctor` route is opened with Slow 3G network throttling.

---

# Conclusion

The MediSlot frontend implements a responsive clinic appointment booking interface using React and Vite.

The application uses reusable components, React Context API, protected routing, API consumption, client-side filtering, appointment cancellation, and lazy loading.

Lazy loading separates the DoctorPanel component into its own JavaScript chunk, reducing the initial JavaScript bundle and improving code organization and loading efficiency.

The application is configured to communicate with an Express backend through a Vite environment variable. Full API functionality requires the backend server to be running.