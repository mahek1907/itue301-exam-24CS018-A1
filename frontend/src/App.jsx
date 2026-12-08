
import { lazy, Suspense } from 'react';

import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import LoginPage from './pages/LoginPage';

import BookAppointmentPage from './pages/BookAppointmentPage';

import MyAppointmentsPage from './pages/MyAppointmentsPage';

import NavBar from './components/NavBar';

import ProtectedRoute from './components/ProtectedRoute';

// Lazy loading DoctorPanel
const DoctorPanel = lazy(
  () => import('./pages/DoctorPanel')
);

export default function App() {

  return (

    <BrowserRouter>

      <NavBar />

      <Routes>

        {/* Login */}
        <Route
          path="/"
          element={<LoginPage />}
        />

        {/* Protected booking page */}
        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <BookAppointmentPage />
            </ProtectedRoute>
          }
        />

        {/* Protected appointments page */}
        <Route
          path="/my-appointments"
          element={
            <ProtectedRoute>
              <MyAppointmentsPage />
            </ProtectedRoute>
          }
        />

        {/* Doctor-only lazy-loaded page */}
        <Route
          path="/doctor"
          element={
            <ProtectedRoute requiredRole="doctor">

              <Suspense
                fallback={
                  <div className="loading-screen">
                    Loading doctor tools...
                  </div>
                }
              >
                <DoctorPanel />
              </Suspense>

            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>

  );
}
