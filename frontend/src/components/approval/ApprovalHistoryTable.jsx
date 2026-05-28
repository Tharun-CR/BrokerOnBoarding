import { DecisionBadgeClass } from '../../utils/approval';

export default function ApprovalHistoryTable({ approvals = [] }) {
  if (approvals.length === 0) {
    return (
      <p className="bo-upload-card-desc mb-0">No decisions recorded yet.</p>
    );
  }
  return (
    <div className="table-responsive">
      <table className="table table-sm align-middle mb-0">
        <thead>
          <tr>
            <th style={{ width: '2.5rem' }}>#</th>
            <th>Decision</th>
            <th>By</th>
            <th className="text-nowrap">Date</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {approvals.map((a, idx) => (
            <tr key={a.approvalId}>
              <td className="text-body-secondary">{idx + 1}</td>
              <td>
                <span
                  className={`badge ${
                    DecisionBadgeClass[a.decision] ?? 'bg-secondary-subtle'
                  }`}
                >
                  {a.decision}
                </span>
              </td>
              <td className="text-truncate" style={{ maxWidth: '12rem' }}>
                {a.decisionBy ?? '—'}
              </td>
              <td className="text-nowrap bo-tabular small">
                {a.decisionDate ?? '—'}
              </td>
              <td className="text-body-secondary small">{a.remarks ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
