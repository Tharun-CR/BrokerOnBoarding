import DepositoryStatusPill from './DepositoryStatusPill';

const fmt = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '—';
  }
};

export default function DepositoryRefCard({ ref: dpRef, onMarkMapped, onDelete, terminal }) {
  return (
    <div className="bo-upload-card">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <div className="bo-stat-label">Ref ID</div>
          <code className="bo-stat-value" style={{ fontSize: '0.95rem' }}>
            {dpRef.dpRefId}
          </code>
        </div>
        <DepositoryStatusPill status={dpRef.status} />
      </div>
      <dl className="row mb-0 small">
        <dt className="col-4 text-body-secondary">DP ID</dt>
        <dd className="col-8">{dpRef.dpId ?? '—'}</dd>
        <dt className="col-4 text-body-secondary">BO ID</dt>
        <dd className="col-8">{dpRef.boId ?? '—'}</dd>
        <dt className="col-4 text-body-secondary">Mapped</dt>
        <dd className="col-8">{fmt(dpRef.mappingDate)}</dd>
      </dl>
      {!terminal && (
        <div className="d-flex gap-2 mt-3">
          {onMarkMapped && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => onMarkMapped(dpRef)}
            >
              <i className="bi bi-check2 me-1" />
              Simulate map
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn-sm btn-link text-danger p-0"
              onClick={() => onDelete(dpRef)}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
