import { Link } from 'react-router-dom';

import { EscalationDecisionBadgeClass } from '../../utils/aml';
import AmlSeverityBadge from './AmlSeverityBadge';

const fmt = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '—';
  }
};

export default function AmlEscalationCard({
  esc,
  basePath = '/compliance/aml',
  readOnly = false,
}) {
  const appId = esc.application?.applicationId ?? esc.applicationId;
  const decisionCls =
    EscalationDecisionBadgeClass[esc.decision] ?? 'bg-warning-subtle text-warning-emphasis';
  const Wrapper = readOnly ? 'div' : Link;
  const wrapperProps = readOnly
    ? { className: 'bo-stat-card d-block text-decoration-none' }
    : {
        to: `${basePath}/${esc.escalationId}`,
        className: 'bo-stat-card d-block text-decoration-none',
      };
  return (
    <Wrapper {...wrapperProps}>
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <div className="bo-stat-label">Escalation #{esc.escalationId}</div>
          <div className="bo-stat-value" style={{ fontSize: '0.95rem' }}>
            {appId ?? '—'}
          </div>
        </div>
        <AmlSeverityBadge severity={esc.severity} />
      </div>
      <div className="d-flex flex-column gap-1 small text-body-secondary">
        <span>
          <i className="bi bi-person-check me-1" />
          Assigned: {esc.assignedTo ?? 'Unassigned'}
        </span>
        <span>
          <span className={`badge ${decisionCls} me-1`}>
            {esc.decision ?? 'Open'}
          </span>
          {esc.decisionDate && fmt(esc.decisionDate)}
        </span>
      </div>
    </Wrapper>
  );
}
