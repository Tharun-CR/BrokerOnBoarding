import { Link, NavLink, Outlet, useParams } from 'react-router-dom';

import { useApplication, useUpdateApplicationStatus } from '../../hooks/useApplications';
import ApplicationStatusBadge from '../../components/intake/ApplicationStatusBadge';
import ApplicationStateTimeline from '../../components/intake/ApplicationStateTimeline';
import {
  ApplicantTypeLabel,
  normalizeApplicantType,
} from '../../utils/applicantType';
import {
  ApplicationStatus,
  isTerminalStatus,
} from '../../utils/applicationStatus';

const TABS = [
  { to: '', label: 'Overview', exact: true },
  { to: 'kyc', label: 'KYC' },
  { to: 'documents', label: 'Documents' },
  { to: 'profile', label: 'Profile' },
  { to: 'risk', label: 'Risk' },
  { to: 'agreements', label: 'Agreements' },
  { to: 'aml', label: 'AML' },
  { to: 'approvals', label: 'Approvals' },
  { to: 'depository', label: 'Depository' },
];

export default function ApplicationDetailPage({
  basePath = '/ops/applications',
  viewerRole = 'OPS',
}) {
  const { applicationId } = useParams();
  const { data: app, isLoading, isError } = useApplication(applicationId);
  const updateStatus = useUpdateApplicationStatus(applicationId);
  const isAdmin = viewerRole === 'ADMIN';

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (isError || !app) {
    return (
      <div className="alert alert-danger">
        Failed to load application{' '}
        <code>{applicationId}</code>.
        <div className="mt-2">
          <Link to={basePath} className="btn btn-sm btn-outline-secondary">
            Back to list
          </Link>
        </div>
      </div>
    );
  }

  const terminal = isTerminalStatus(app.statusApplication);
  const typeLabel =
    ApplicantTypeLabel[normalizeApplicantType(app.applicantType)] ??
    app.applicantType;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
        <div>
          <Link to={basePath} className="small text-decoration-none">
            <i className="bi bi-arrow-left me-1" />
            All applications
          </Link>
          <h2 className="bo-hero-title" style={{ fontSize: '1.4rem' }}>
            {app.prospect?.name ?? 'Applicant'}
          </h2>
          <div className="small text-body-secondary">
            <span className="me-3">
              <i className="bi bi-hash me-1" />
              {app.applicationId}
            </span>
            <span className="me-3">
              <i className="bi bi-person me-1" />
              {typeLabel}
            </span>
            {app.prospect?.email && (
              <span>
                <i className="bi bi-envelope me-1" />
                {app.prospect.email}
              </span>
            )}
          </div>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <ApplicationStatusBadge status={app.statusApplication} />
          {!terminal && isAdmin && (
            <div className="btn-group btn-group-sm">
              <button
                className="btn btn-outline-secondary"
                disabled={updateStatus.isPending}
                onClick={() =>
                  updateStatus.mutate(ApplicationStatus.WITHDRAWN)
                }
              >
                Withdraw
              </button>
              <button
                className="btn btn-outline-primary"
                disabled={updateStatus.isPending}
                onClick={() =>
                  updateStatus.mutate(ApplicationStatus.UNDER_REVIEW)
                }
              >
                Move to review
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bo-upload-card mb-3">
        <ApplicationStateTimeline status={app.statusApplication} />
      </div>

      <ul className="nav nav-tabs mb-3 flex-wrap">
        {TABS.map((tab) => (
          <li key={tab.to} className="nav-item">
            <NavLink
              to={tab.to ? `${basePath}/${applicationId}/${tab.to}` : `${basePath}/${applicationId}`}
              end={!!tab.exact}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {tab.label}
            </NavLink>
          </li>
        ))}
      </ul>

      <Outlet context={{ application: app, terminal, basePath, viewerRole }} />
    </div>
  );
}
