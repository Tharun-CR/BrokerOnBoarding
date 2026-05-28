import { Link, useOutletContext } from 'react-router-dom';

import { useEscalationsByApplication } from '../../hooks/useAml';
import { useKycRecord } from '../../hooks/useKycRecord';
import AmlEscalationCard from '../../components/aml/AmlEscalationCard';
import AmlScreeningCard from '../../components/compliance/AmlScreeningCard';
import { isOpenEscalation, InvolvementLabel } from '../../utils/aml';

export default function AmlTab() {
  const { application, viewerRole } = useOutletContext();
  const applicationId = application.applicationId;

  const { data: list = [], isLoading } = useEscalationsByApplication(applicationId);
  const { data: kycRecord } = useKycRecord(applicationId);

  const openOne = list.find(isOpenEscalation);
  const isCompliance = viewerRole === 'COMPLIANCE';

  const involvementCategory = kycRecord?.involvementCategory;

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="vstack gap-4">

      {/* Involved-in declaration */}
      <div className="bo-upload-card">
        <h3 className="bo-upload-card-title">
          <i className="bi bi-person-badge me-2" />
          Applicant AML Declaration
        </h3>
        <p className="bo-upload-card-desc mb-2">
          Category declared by the applicant during document upload.
        </p>
        {involvementCategory ? (
          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-3 py-2 fs-6">
            {InvolvementLabel[involvementCategory] ?? involvementCategory}
          </span>
        ) : (
          <span className="text-body-secondary small">
            <i className="bi bi-dash-circle me-1" />
            None declared
          </span>
        )}
      </div>

      {/* AML Screening — compliance only */}
      {isCompliance && (
        <AmlScreeningCard applicationId={applicationId} />
      )}

      {/* Escalations */}
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="bo-upload-card-title mb-0">AML escalations</h3>
          {isCompliance && (
            <div className="d-flex flex-column align-items-end gap-1">
              <Link
                to={`/compliance/aml/new?appId=${applicationId}`}
                className={`btn btn-sm ${openOne ? 'btn-outline-secondary disabled' : 'btn-outline-primary'}`}
                aria-disabled={!!openOne}
                onClick={openOne ? (e) => e.preventDefault() : undefined}
              >
                <i className="bi bi-flag me-1" />
                Raise escalation
              </Link>
              {openOne && (
                <span className="small text-body-secondary">
                  <i className="bi bi-info-circle me-1" />
                  Decide the open escalation below first
                </span>
              )}
            </div>
          )}
        </div>
        {list.length === 0 ? (
          <div className="alert alert-secondary">No escalations on this application.</div>
        ) : (
          <div className="row g-3">
            {list.map((esc) => (
              <div key={esc.escalationId} className="col-md-6">
                <AmlEscalationCard esc={esc} readOnly={!isCompliance} />
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
