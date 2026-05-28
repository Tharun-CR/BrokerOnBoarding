import { UserStatusBadgeClass, normalizeStatus } from '../../utils/userStatus';

export default function UserStatusPill({ status }) {
  const normalized = normalizeStatus(status) ?? status;
  const cls = UserStatusBadgeClass[normalized] ?? 'bg-neutral';
  return <span className={`badge ${cls}`}>{normalized ?? 'Unknown'}</span>;
}
