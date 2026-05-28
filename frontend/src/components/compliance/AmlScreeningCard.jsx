import { useState } from 'react';

import { useAmlScreening, useRecordAmlDecision } from '../../hooks/useAmlChecker';
import {
  AmlResult,
  AmlResultLabel,
  InvolvementLabel,
} from '../../utils/aml';

const DECISION_CONFIG = {
  [AmlResult.Clear]:  { cls: 'btn-success',  icon: 'bi-check-circle' },
  [AmlResult.Review]: { cls: 'btn-warning',  icon: 'bi-eye'          },
  [AmlResult.Match]:  { cls: 'btn-danger',   icon: 'bi-exclamation-triangle' },
};

export default function AmlScreeningCard({ applicationId }) {
  const [ran, setRan] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [pendingDecision, setPendingDecision] = useState(null);
  const [recordedDecision, setRecordedDecision] = useState(null);

  const screening = useAmlScreening(applicationId, { enabled: ran });
  const decide = useRecordAmlDecision(applicationId);

  const runCheck = () => setRan(true);

  const handleDecision = (result) => {
    setPendingDecision(result);
    decide.mutate(
      { decision: result, matchId: selectedMatch },
      {
        onSuccess: () => setRecordedDecision(result),
        onSettled: () => setPendingDecision(null),
      },
    );
  };

  const riskColor = (factor) => {
    if (factor >= 7) return '#f87171';
    if (factor >= 4) return '#fbbf24';
    return '#4ade80';
  };

  return (
    <div className="bo-upload-card">
      <h3 className="bo-upload-card-title">
        <i className="bi bi-shield-check me-2" />
        AML Screening
      </h3>
      <p className="bo-upload-card-desc mb-3">
        Screen the applicant against the AML watchlist using their declared
        involvement category and name.
      </p>

      {!ran ? (
        <button type="button" className="bo-btn-dark" onClick={runCheck}>
          <i className="bi bi-search me-1" />
          Run AML Check
        </button>
      ) : screening.isLoading ? (
        <div className="d-flex align-items-center gap-2 text-body-secondary small">
          <span className="spinner-border spinner-border-sm" />
          Screening…
        </div>
      ) : screening.isError ? (
        <div className="alert alert-danger py-2 small mb-0">
          Screening failed — {screening.error?.message ?? 'unknown error'}
        </div>
      ) : (
        <>
          {/* Screening summary */}
          <div className="d-flex gap-3 flex-wrap mb-3 small text-body-secondary">
            <span>
              <strong>Applicant:</strong> {screening.data?.applicantName ?? '—'}
            </span>
            {screening.data?.involvementCategory && (
              <span>
                <strong>Category:</strong>{' '}
                {InvolvementLabel[screening.data.involvementCategory] ??
                  screening.data.involvementCategory}
              </span>
            )}
            <span>
              <strong>Matches:</strong>{' '}
              {screening.data?.matches?.length ?? 0}
            </span>
          </div>

          {/* Match list */}
          {screening.data?.hasMatches ? (
            <div className="vstack gap-2 mb-3">
              {screening.data.matches.map((m) => (
                <label
                  key={m.id}
                  className={`border rounded p-3 d-flex gap-3 align-items-start ${
                    selectedMatch === m.id
                      ? 'border-danger bg-danger-subtle'
                      : ''
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    type="radio"
                    name="aml-match"
                    className="form-check-input mt-1"
                    checked={selectedMatch === m.id}
                    onChange={() => setSelectedMatch(m.id)}
                  />
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{m.name}</div>
                    <div className="small text-body-secondary">
                      {InvolvementLabel[m.involvedIn] ?? m.involvedIn}
                      {m.country && ` · ${m.country}`}
                      {m.remarks && ` — ${m.remarks}`}
                    </div>
                  </div>
                  <span
                    className="badge rounded-pill"
                    style={{
                      background: riskColor(m.riskFactor) + '22',
                      color: riskColor(m.riskFactor),
                      border: `1px solid ${riskColor(m.riskFactor)}55`,
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                    }}
                  >
                    Risk {m.riskFactor}/9
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <div className="alert alert-success py-2 small mb-3">
              <i className="bi bi-check-circle me-1" />
              No matches found in the AML watchlist.
            </div>
          )}

          {/* Decision buttons */}
          <div>
            {recordedDecision ? (
              <div className={`alert py-2 mb-0 ${
                recordedDecision === AmlResult.Clear
                  ? 'alert-success'
                  : 'alert-warning'
              }`}>
                <i className={`bi ${DECISION_CONFIG[recordedDecision].icon} me-2`} />
                <strong>Decision recorded: {AmlResultLabel[recordedDecision]}.</strong>
                {recordedDecision !== AmlResult.Clear && (
                  <span className="ms-1">
                    An escalation has been raised automatically — see the escalations section below.
                  </span>
                )}
              </div>
            ) : (
              <>
                <p className="small text-body-secondary mb-2">
                  Record your decision:
                  {screening.data?.hasMatches &&
                    ' Select a match above to link it to your decision.'}
                </p>
                <div className="d-flex gap-2 flex-wrap">
                  {Object.values(AmlResult).map((r) => {
                    const cfg = DECISION_CONFIG[r];
                    return (
                      <button
                        key={r}
                        type="button"
                        className={`btn ${cfg.cls}`}
                        disabled={decide.isPending}
                        onClick={() => handleDecision(r)}
                      >
                        {pendingDecision === r ? (
                          <span className="spinner-border spinner-border-sm me-1" />
                        ) : (
                          <i className={`bi ${cfg.icon} me-1`} />
                        )}
                        {AmlResultLabel[r]}
                      </button>
                    );
                  })}
                </div>
                <p className="small text-muted mt-2 mb-0">
                  <strong>Clear</strong> — proceed with normal review.{' '}
                  <strong>Review / Match</strong> — escalates for further investigation.
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
