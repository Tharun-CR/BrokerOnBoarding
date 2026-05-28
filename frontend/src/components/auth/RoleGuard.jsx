import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { RoleLabel } from '../../utils/role';

export default function RoleGuard({ roles = [] }) {
  const { isAuthenticated, hasRole, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles.length > 0 && !hasRole(roles)) {
    return (
      <div className="container py-5 text-center">
        <i className="bi bi-shield-lock fs-1 text-danger" />
        <h1 className="display-6 mt-2">403 — Forbidden</h1>
        <p className="text-muted">
          Your role ({RoleLabel[user?.role] ?? user?.role ?? 'unknown'}) does not
          have access to this page.
        </p>
        <p className="small text-muted">
          Required: {roles.map((r) => RoleLabel[r] ?? r).join(', ')}
        </p>
      </div>
    );
  }

  return <Outlet />;
}
