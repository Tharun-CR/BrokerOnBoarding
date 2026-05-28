import { Link } from 'react-router-dom';

import { useApplicationsByStatus } from '../../hooks/useApplications';
import { useEscalationsBySeverity } from '../../hooks/useAml';
import { ApplicationStatus } from '../../utils/applicationStatus';
import { EscalationSeverity } from '../../utils/aml';

const Stat = ({ label, value, href, icon }) => (
  <Link
    to={href}
    className="bo-stat-card d-block text-decoration-none h-100"
  >
    <div className="bo-dropzone-icon" style={{ width: 44, height: 44, marginBottom: '0.875rem' }}>
      <i className={`bi ${icon}`} />
    </div>
    <div className="bo-stat-value">{value ?? '—'}</div>
    <p className="bo-stat-label mb-0">{label}</p>
  </Link>
);

export default function AdminDashboardPage() {
  const submitted = useApplicationsByStatus(ApplicationStatus.SUBMITTED);
  const underReview = useApplicationsByStatus(ApplicationStatus.UNDER_REVIEW);
  const approved = useApplicationsByStatus(ApplicationStatus.APPROVED);
  const rejected = useApplicationsByStatus(ApplicationStatus.REJECTED);
  const high = useEscalationsBySeverity(EscalationSeverity.High);

  return (
    <div>
      <h2 className="bo-hero-title" style={{ fontSize: '1.5rem' }}>
        Admin overview
      </h2>
      <p className="bo-hero-subtitle" style={{ fontSize: '0.95rem' }}>
        High-level activity across the onboarding pipeline.
      </p>
      <div className="row g-3">
        <div className="col-md-6 col-xl-3">
          <Stat
            label="Submitted"
            icon="bi-inbox"
            value={submitted.data?.length}
            href="/admin/applications"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <Stat
            label="Under review"
            icon="bi-search"
            value={underReview.data?.length}
            href="/admin/applications"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <Stat
            label="Approved"
            icon="bi-check-circle"
            value={approved.data?.length}
            href="/admin/applications"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <Stat
            label="Rejected"
            icon="bi-x-circle"
            value={rejected.data?.length}
            href="/admin/applications"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <Stat
            label="High-severity AML"
            icon="bi-exclamation-octagon"
            value={high.data?.length}
            href="/compliance/aml"
          />
        </div>
      </div>
    </div>
  );
}
