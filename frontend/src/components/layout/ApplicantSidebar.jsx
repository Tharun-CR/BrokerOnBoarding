import { useAuth } from '../../context/AuthContext';
import ApplicantStepper from './ApplicantStepper';

const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

export default function ApplicantSidebar({ applicationId }) {
  const { user, logout } = useAuth();
  const initials = initialsOf(user?.name);
  const displayName = user?.name ?? user?.email ?? 'Applicant';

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

      <div className="bo-sidebar-section-label">Application Progress</div>
      <ApplicantStepper applicationId={applicationId} />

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
        Save &amp; Exit
      </button>
    </aside>
  );
}
