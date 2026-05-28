import { KycModeBadgeClass, KycModeLabel } from '../../utils/kycMode';

export default function KycModeBadge({ mode }) {
  if (!mode) return null;
  const cls = KycModeBadgeClass[mode] ?? 'bg-neutral';
  const label = KycModeLabel[mode] ?? mode;
  return <span className={`badge ${cls}`}>{label}</span>;
}
