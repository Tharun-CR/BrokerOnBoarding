import {
  DepositoryStatusBadgeClass,
  DepositoryStatusLabel,
} from '../../utils/depository';

export default function DepositoryStatusPill({ status }) {
  const cls = DepositoryStatusBadgeClass[status] ?? 'bg-secondary-subtle';
  const label = DepositoryStatusLabel[status] ?? status ?? '—';
  return <span className={`badge ${cls}`}>{label}</span>;
}
