import { Link } from 'react-router-dom';

import {
  ApplicantTypeLabel,
  normalizeApplicantType,
} from '../../utils/applicantType';
import ApplicationStatusBadge from './ApplicationStatusBadge';

const fmtDate = (iso) => {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  } catch {
    return '—';
  }
};

export default function ApplicationCard({ app, basePath = '/ops/applications' }) {
  const typeLabel =
    ApplicantTypeLabel[normalizeApplicantType(app?.applicantType)] ??
    app?.applicantType ??
    '—';

  return (
    <Link
      to={`${basePath}/${app.applicationId}`}
      className="bo-stat-card d-block text-decoration-none"
    >
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <div className="bo-stat-label">{typeLabel}</div>
          <div className="bo-stat-value" style={{ fontSize: '0.95rem' }}>
            {app.applicationId}
          </div>
        </div>
        <ApplicationStatusBadge status={app.statusApplication} />
      </div>
      <div className="d-flex flex-column gap-1 small text-body-secondary">
        {app.prospect?.name && (
          <span>
            <i className="bi bi-person me-1" />
            {app.prospect.name}
          </span>
        )}
        {app.prospect?.email && (
          <span>
            <i className="bi bi-envelope me-1" />
            {app.prospect.email}
          </span>
        )}
        <span>
          <i className="bi bi-calendar me-1" />
          {fmtDate(app.startDate)}
        </span>
      </div>
    </Link>
  );
}
