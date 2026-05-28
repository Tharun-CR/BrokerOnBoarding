import { useOutletContext } from 'react-router-dom';

import { useSegmentActivations } from '../../hooks/useSegmentActivations';
import { ActivationStatusBadgeClass } from '../../utils/approval';

const fmt = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '—';
  }
};

export default function SegmentActivationTab() {
  const { application } = useOutletContext();
  const { data: list = [], isLoading } = useSegmentActivations(
    application.applicationId,
  );

  return (
    <div className="bo-upload-card">
      <h3 className="bo-upload-card-title mb-3">Segment activation</h3>
      {isLoading ? (
        <div className="spinner-border text-primary" />
      ) : list.length === 0 ? (
        <p className="bo-upload-card-desc mb-0">
          No segments activated yet. Activation is performed automatically once
          the application is approved.
        </p>
      ) : (
        <table className="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th>Segment</th>
              <th>Status</th>
              <th>Activated</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.segmentId}>
                <td>{s.segment}</td>
                <td>
                  <span
                    className={`badge ${
                      ActivationStatusBadgeClass[s.activationStatus] ??
                      'bg-secondary-subtle'
                    }`}
                  >
                    {s.activationStatus}
                  </span>
                </td>
                <td>{fmt(s.activatedDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
