import {
  VerificationStatus,
  VerificationStatusBadgeClass,
  VerificationStatusLabel,
} from '../../utils/verificationStatus';

export default function VerificationStatusPill({ status }) {
  const safe = status ?? VerificationStatus.PENDING;
  const cls = VerificationStatusBadgeClass[safe] ?? 'bg-neutral';
  const label = VerificationStatusLabel[safe] ?? safe;
  return <span className={`badge ${cls}`}>{label}</span>;
}
