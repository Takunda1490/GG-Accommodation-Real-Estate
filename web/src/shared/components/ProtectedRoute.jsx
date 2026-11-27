import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';

// --- Route guard: renders child routes only when user is authenticated ---
// Supports optional role-based access via `allowedRoles` prop
export function ProtectedRoute({ allowedRoles }) {
  const { user, loading, role } = useAuth();

  // Render nothing while auth state is still being determined
  if (loading) return null;

  // If user is not signed in, redirect to login
  if (!user) return <Navigate to="/login" replace />;

  // If allowedRoles specified, check if user has one of those roles
  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.includes(role);
    if (!hasRole) return <Navigate to="/" replace />;
  }

  // User is authenticated and has required role (if any)
  return <Outlet />;
}
