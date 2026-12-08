
import { Navigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  requiredRole
}) {

  const { token, role } = useAuth();

  // User is not logged in
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // User does not have required role
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}
