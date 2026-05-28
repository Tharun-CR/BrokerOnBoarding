import {
  RiskClassBadgeClass,
  RiskClassLabel,
  normalizeRiskClass,
} from '../../utils/risk';

export default function RiskClassBadge({ riskClass }) {
  const n = normalizeRiskClass(riskClass);
  if (!n) return <span className="badge bg-secondary-subtle">{riskClass ?? '—'}</span>;
  return (
    <span className={`badge ${RiskClassBadgeClass[n]}`}>
      {RiskClassLabel[n]}
    </span>
  );
}
