import { EscalationSeverityBadgeClass } from '../../utils/aml';

export default function AmlSeverityBadge({ severity }) {
  const cls = EscalationSeverityBadgeClass[severity] ?? 'bg-secondary-subtle';
  return <span className={`badge ${cls}`}>{severity ?? '—'}</span>;
}
