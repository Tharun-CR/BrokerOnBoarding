import { useOutletContext, Link, useParams } from 'react-router-dom';

const fmtDate = (iso) => {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  } catch {
    return '—';
  }
};

export default function ApplicationOverviewTab() {
  const { application: app, basePath } = useOutletContext();
  const { applicationId } = useParams();

  return (
    <div className="row g-3">
      <div className="col-md-6">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Prospect</h3>
          <dl className="row mb-0">
            <dt className="col-sm-4 text-body-secondary">Name</dt>
            <dd className="col-sm-8">{app.prospect?.name ?? '—'}</dd>
            <dt className="col-sm-4 text-body-secondary">Email</dt>
            <dd className="col-sm-8">{app.prospect?.email ?? '—'}</dd>
            <dt className="col-sm-4 text-body-secondary">Phone</dt>
            <dd className="col-sm-8">{app.prospect?.phone ?? '—'}</dd>
            <dt className="col-sm-4 text-body-secondary">Channel</dt>
            <dd className="col-sm-8">{app.prospect?.channel ?? '—'}</dd>
          </dl>
        </div>
      </div>
      <div className="col-md-6">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Application</h3>
          <dl className="row mb-0">
            <dt className="col-sm-4 text-body-secondary">ID</dt>
            <dd className="col-sm-8">
              <code>{app.applicationId}</code>
            </dd>
            <dt className="col-sm-4 text-body-secondary">Type</dt>
            <dd className="col-sm-8">{app.applicantType ?? '—'}</dd>
            <dt className="col-sm-4 text-body-secondary">Started</dt>
            <dd className="col-sm-8">{fmtDate(app.startDate)}</dd>
            <dt className="col-sm-4 text-body-secondary">Status</dt>
            <dd className="col-sm-8">{app.statusApplication}</dd>
          </dl>
        </div>
      </div>
      <div className="col-12">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Quick links</h3>
          <div className="d-flex flex-wrap gap-2">
            <Link
              to={`${basePath}/${applicationId}/kyc`}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-shield-check me-1" />
              KYC
            </Link>
            <Link
              to={`${basePath}/${applicationId}/documents`}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-file-earmark-text me-1" />
              Documents
            </Link>
            <Link
              to={`${basePath}/${applicationId}/profile`}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-person-vcard me-1" />
              Profile
            </Link>
            <Link
              to={`${basePath}/${applicationId}/approvals`}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-stamp me-1" />
              Approvals
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
