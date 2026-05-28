import { ESignStatusBadgeClass } from '../../utils/legal';

export default function ESignStatusPill({ status }) {
  const cls = ESignStatusBadgeClass[status] ?? 'bg-secondary-subtle';
  return <span className={`badge ${cls}`}>{status ?? '—'}</span>;
}
