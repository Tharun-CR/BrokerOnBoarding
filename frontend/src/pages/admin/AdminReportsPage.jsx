import { useApplicationsByStatus } from '../../hooks/useApplications';
import { ApplicationStatus, ApplicationStatusLabel } from '../../utils/applicationStatus';

const STATUSES = [
  ApplicationStatus.DRAFT,
  ApplicationStatus.SUBMITTED,
  ApplicationStatus.UNDER_REVIEW,
  ApplicationStatus.APPROVED,
  ApplicationStatus.REJECTED,
  ApplicationStatus.WITHDRAWN,
];

function StatusBar({ label, count, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between small mb-1">
        <span>{label}</span>
        <span className="text-body-secondary">
          {count} ({pct}%)
        </span>
      </div>
      <div className="progress" role="progressbar" aria-valuenow={pct}>
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function AdminReportsPage() {
  const queries = STATUSES.map((s) => ({
    status: s,
    query: useApplicationsByStatus(s),
  }));
  const counts = queries.map(({ status, query }) => ({
    status,
    count: Array.isArray(query.data) ? query.data.length : 0,
    isLoading: query.isLoading,
  }));
  const total = counts.reduce((acc, c) => acc + c.count, 0);
  const anyLoading = counts.some((c) => c.isLoading);

  return (
    <div>
      <h2 className="bo-hero-title" style={{ fontSize: '1.5rem' }}>
        Reports
      </h2>
      <p className="bo-hero-subtitle" style={{ fontSize: '0.95rem' }}>
        How many applications sit in each stage of the pipeline.
      </p>
      <div className="bo-upload-card">
        {anyLoading ? (
          <div className="spinner-border text-primary" />
        ) : total === 0 ? (
          <p className="bo-upload-card-desc mb-0">No applications recorded yet.</p>
        ) : (
          <>
            <div className="d-flex justify-content-between mb-3">
              <strong>{total} applications</strong>
            </div>
            {counts.map((c) => (
              <StatusBar
                key={c.status}
                label={ApplicationStatusLabel[c.status]}
                count={c.count}
                total={total}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
