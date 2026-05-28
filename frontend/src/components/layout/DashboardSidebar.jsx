import { NavLink } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { useKycByStatus } from '../../hooks/useKycRecord';
import { Role } from '../../utils/role';
import { VerificationStatus } from '../../utils/verificationStatus';

const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

const navByRole = (role, applicationId) => {
  switch (role) {
    case Role.APPLICANT:
    case Role.AGENT:
      if (!applicationId) return [];
      return [
        {
          to: `/onboard/${applicationId}`,
          label: 'Continue application',
          icon: 'bi-arrow-right-circle',
        },
        {
          to: `/onboard/${applicationId}/status`,
          label: 'Status',
          icon: 'bi-clipboard-check',
        },
      ];
    case Role.OPS:
      return [
        {
          to: '/ops/applications',
          label: 'Applications',
          icon: 'bi-folder',
        },
        {
          to: '/ops/kyc/queue',
          label: 'KYC queue',
          icon: 'bi-inbox',
          badgeKey: 'pendingKyc',
        },
        { to: '/ops/review-tasks', label: 'Review tasks', icon: 'bi-list-task' },
      ];
    case Role.COMPLIANCE:
      return [
        { to: '/compliance/aml', label: 'AML escalations', icon: 'bi-shield-exclamation' },
        { to: '/compliance/applications', label: 'Applications', icon: 'bi-folder' },
        { to: '/compliance/kyc/queue', label: 'KYC decisions', icon: 'bi-shield-shaded' },
      ];
    case Role.ADMIN:
      return [
        { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2' },
        { to: '/admin/applications', label: 'Applications', icon: 'bi-folder' },
        { to: '/admin/users', label: 'Users', icon: 'bi-people' },
        { to: '/admin/reports', label: 'Reports', icon: 'bi-bar-chart' },
        { to: '/admin/audit', label: 'Audit', icon: 'bi-clock-history' },
        { to: '/admin/audit-logs', label: 'Audit logs', icon: 'bi-journal-text' },
      ];
    default:
      return [];
  }
};

export default function DashboardSidebar() {
  const { user, logout } = useAuth();
  const initials = initialsOf(user?.name);
  const displayName = user?.name ?? user?.email ?? 'User';
  const items = navByRole(user?.role, user?.applicationId);

  const isOps = user?.role === Role.OPS;
  const pendingQuery = useKycByStatus(isOps ? VerificationStatus.PENDING : null);
  const pendingCount = Array.isArray(pendingQuery.data)
    ? pendingQuery.data.length
    : null;

  const renderBadge = (key) => {
    if (key === 'pendingKyc' && pendingCount != null) {
      return (
        <span className="badge bg-primary-subtle ms-auto">{pendingCount}</span>
      );
    }
    return null;
  };

  return (
    <aside className="bo-applicant-sidebar">
      <div className="bo-brand-block">
        <div className="bo-brand-icon">
          <i className="bi bi-bank" />
        </div>
        <div>
          <div className="bo-brand-name">BrokerOnBoard</div>
          <div className="bo-brand-tagline">Retail Brokerage</div>
        </div>
      </div>

      <div className="bo-sidebar-section-label">Workflows</div>
      <nav style={{ flex: 1 }}>
        {items.length === 0 && (
          <div className="bo-step-status">No workflows for {user?.role} yet.</div>
        )}
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
              `bo-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <i className={`bi ${item.icon}`} />
            {item.label}
            {renderBadge(item.badgeKey)}
          </NavLink>
        ))}
      </nav>

      <div className="bo-sidebar-user">
        <div className="bo-sidebar-user-avatar">{initials}</div>
        <div>
          <div className="bo-sidebar-user-name">{displayName}</div>
          {user?.email && (
            <div className="bo-sidebar-user-id">{user.email}</div>
          )}
        </div>
      </div>

      <button type="button" className="bo-sidebar-exit" onClick={logout}>
        <i className="bi bi-box-arrow-left" />
        Sign out
      </button>
    </aside>
  );
}
