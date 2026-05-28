import { AgreementTypeLabel, ESignStatus, YesNo } from '../../utils/legal';
import ESignStatusPill from './ESignStatusPill';

export default function AgreementCard({
  agreement,
  onConsent,
  onESign,
  onDelete,
  readOnly = false,
  isPending = false,
}) {
  const consented = agreement.consentFlag === YesNo.Yes;
  const signed = agreement.eSignStatus === ESignStatus.Completed;

  return (
    <div className="bo-upload-card">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <div className="bo-stat-label">v{agreement.version}</div>
          <h3 className="bo-upload-card-title mb-0">
            {AgreementTypeLabel[agreement.agreementType] ?? agreement.agreementType}
          </h3>
        </div>
        <ESignStatusPill status={agreement.eSignStatus} />
      </div>

      <div className="d-flex flex-column gap-2 small mb-2">
        <span>
          <i
            className={`bi me-2 ${
              consented ? 'bi-check-circle-fill text-success' : 'bi-circle text-body-secondary'
            }`}
          />
          Consent: {agreement.consentFlag ?? 'Pending'}
          {agreement.consentDate && ` · ${agreement.consentDate}`}
        </span>
        <span>
          <i
            className={`bi me-2 ${
              signed ? 'bi-check-circle-fill text-success' : 'bi-circle text-body-secondary'
            }`}
          />
          e-Sign: {agreement.eSignStatus}
          {agreement.eSignRef && ` · ${agreement.eSignRef}`}
        </span>
      </div>

      {!readOnly && (
        <div className="d-flex gap-2 flex-wrap">
          {!consented && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              disabled={isPending}
              onClick={() => onConsent?.(agreement)}
            >
              <i className="bi bi-check2 me-1" />
              Give consent
            </button>
          )}
          {consented && !signed && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={isPending}
              onClick={() => onESign?.(agreement)}
            >
              <i className="bi bi-pen me-1" />
              e-Sign now
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn-sm btn-link text-danger"
              disabled={isPending}
              onClick={() => onDelete?.(agreement)}
            >
              <i className="bi bi-trash me-1" />
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
