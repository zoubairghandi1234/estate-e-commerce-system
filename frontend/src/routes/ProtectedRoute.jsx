import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/common/LoadingState';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, initializing } = useAuth();
  const location = useLocation();
  const redirect = `${location.pathname}${location.search}`;

  if (initializing) {
    return <LoadingState />;
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace state={{ from: redirect }} />;
  }

  return <Outlet />;
}

export function AuthGate({ children }) {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();
  if (initializing) {
    return <LoadingState />;
  }
  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return children;
}

export function RouteLoader() {
  return <LoadingState />;
}
