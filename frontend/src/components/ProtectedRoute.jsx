
import { Navigate } from 'react-router-dom';

import useAuth from '../context/useAuth';

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/dashboard'} replace />;
  }
  return children;
}
