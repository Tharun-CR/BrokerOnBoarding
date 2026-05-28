import { useState } from 'react';

import {
  useEscalations,
  useEscalationsBySeverity,
} from '../../hooks/useAml';
import AmlEscalationCard from '../../components/aml/AmlEscalationCard';
import { EscalationSeverity } from '../../utils/aml';

export default function AmlQueuePage() {
  const [severity, setSeverity] = useState(null);
  const all = useEscalations();
  const filtered = useEscalationsBySeverity(severity);
  const query = severity ? filtered : all;
  const list = Array.isArray(query.data) ? query.data : [];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
        <div>
          <h2 className="bo-hero-title" style={{ fontSize: '1.5rem' }}>
            AML escalations
          </h2>
          <p className="bo-hero-subtitle mb-0" style={{ fontSize: '0.95rem' }}>
            Review and decide on escalations raised against applications.
          </p>
        </div>
        <div>
          <label className="form-label small text-body-secondary mb-1">
            Severity
          </label>
          <select
            className="form-select form-select-sm"
            value={severity ?? ''}
            onChange={(e) => setSeverity(e.target.value || null)}
          >
            <option value="">All</option>
            {Object.values(EscalationSeverity).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {query.isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
        </div>
      ) : list.length === 0 ? (
        <div className="bo-upload-card text-center">
          <i className="bi bi-shield-check fs-1 text-success" />
          <h3 className="bo-upload-card-title">No escalations</h3>
          <p className="bo-upload-card-desc">Queue is clear.</p>
        </div>
      ) : (
        <div className="row g-3">
          {list.map((esc) => (
            <div key={esc.escalationId} className="col-12 col-md-6 col-xl-4">
              <AmlEscalationCard esc={esc} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
