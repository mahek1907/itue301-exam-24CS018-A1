
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PatientDashboard from './pages/PatientDashboard';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import useAuth from './context/useAuth';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

function LoginRoute() {
  const { token, role } = useAuth();
  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/dashboard'} replace />;
  return <LoginPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginRoute />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<ProtectedRoute requiredRole="patient"><PatientDashboard /></ProtectedRoute>} />
        <Route path="/book" element={<ProtectedRoute requiredRole="patient"><BookAppointmentPage /></ProtectedRoute>} />
        <Route path="/my-appointments" element={<ProtectedRoute requiredRole="patient"><MyAppointmentsPage /></ProtectedRoute>} />
        <Route path="/doctor" element={<ProtectedRoute requiredRole="doctor"><Suspense fallback={<div className="loading-screen">Loading doctor dashboard...</div>}><DoctorPanel /></Suspense></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
