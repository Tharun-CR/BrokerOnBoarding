import {
  ApplicationStatusBadgeClass,
  ApplicationStatusLabel,
  normalizeApplicationStatus,
} from '../../utils/applicationStatus';

export default function ApplicationStatusBadge({ status }) {
  const normalized = normalizeApplicationStatus(status);
  if (!normalized) {
    return <span className="badge bg-secondary-subtle">{status ?? '—'}</span>;
  }
  return (
    <span className={`badge ${ApplicationStatusBadgeClass[normalized]}`}>
      {ApplicationStatusLabel[normalized]}
    </span>
  );
}
