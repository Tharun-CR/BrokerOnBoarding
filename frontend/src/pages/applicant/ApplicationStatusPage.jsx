import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useApplication } from '../../hooks/useApplications';
import { useEscalationsByApplication } from '../../hooks/useAml';
import { useApprovals } from '../../hooks/useApproval';
import { useDocuments } from '../../hooks/useDocuments';
import ApplicationStatusBadge from '../../components/intake/ApplicationStatusBadge';
import ApplicationStateTimeline from '../../components/intake/ApplicationStateTimeline';
import DocumentUploadCard from '../../components/broker/DocumentUploadCard';
import { ApplicationStatus } from '../../utils/applicationStatus';
import { EscalationDecision } from '../../utils/aml';
import { Decision } from '../../utils/approval';
import { DocType } from '../../utils/docType';

export default function ApplicationStatusPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { data: app } = useApplication(applicationId);
  const { data: escalations = [] } = useEscalationsByApplication(applicationId);
  const { data: approvals = [] } = useApprovals(applicationId);
  const { data: documents = [] } = useDocuments(applicationId);

  useEffect(() => {
    if (app?.statusApplication === ApplicationStatus.APPROVED) {
      navigate('/trade', { replace: true });
    }
  }, [app?.statusApplication, navigate]);

  if (!app) return null;

  const amlRequestInfoEscalations = escalations.filter(
    (e) => e.decision === EscalationDecision.RequestInfo,
  );
  const hasAmlRequestInfo = amlRequestInfoEscalations.length > 0;

  const infoNeeded =
    app.statusApplication === ApplicationStatus.UNDER_REVIEW &&
    (hasAmlRequestInfo ||
      approvals.some((a) => a.decision === Decision.Query));

  const isApproved = app.statusApplication === ApplicationStatus.APPROVED;
  const isRejected = app.statusApplication === ApplicationStatus.REJECTED;

  const existingAmlDoc = documents.find(
    (d) => d.docType === DocType.AML_DOCUMENT,
  );

  return (
    <div className="vstack gap-3">
      <div className="bo-upload-card">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="bo-hero-title mb-0" style={{ fontSize: '1.4rem' }}>
            Application status
          </h2>
          <ApplicationStatusBadge status={app.statusApplication} />
        </div>
        <ApplicationStateTimeline status={app.statusApplication} />
      </div>

      {infoNeeded && (
        <div className="bo-upload-card border-warning">
          <h3 className="bo-upload-card-title">
            <i className="bi bi-exclamation-circle text-warning me-2" />
            Information requested
          </h3>
          <p className="bo-upload-card-desc">
            Our review team needs more information from you. Please check the
            messages below and upload the requested document.
          </p>
          <ul className="small mb-0">
            {amlRequestInfoEscalations.map((e) => (
              <li key={e.escalationId}>
                AML #{e.escalationId}: {e.notes ?? 'Awaiting more details.'}
              </li>
            ))}
            {approvals
              .filter((a) => a.decision === Decision.Query)
              .map((a) => (
                <li key={a.approvalId}>
                  Approval #{a.approvalId}: {a.remarks ?? 'Awaiting more details.'}
                </li>
              ))}
          </ul>
        </div>
      )}

      {hasAmlRequestInfo && (
        <DocumentUploadCard
          docType={DocType.AML_DOCUMENT}
          applicationId={applicationId}
          existingDoc={existingAmlDoc}
        />
      )}

      {isApproved && (
        <div className="bo-upload-card border-success">
          <h3 className="bo-upload-card-title">
            <i className="bi bi-check-circle text-success me-2" />
            Approved
          </h3>
          <p className="bo-upload-card-desc">
            Your account is approved. Continue to your activation summary.
          </p>
          <Link
            to={`/onboard/${applicationId}/activated`}
            className="bo-btn-dark"
          >
            View account
            <i className="bi bi-arrow-right" />
          </Link>
        </div>
      )}

      {isRejected && (
        <div className="bo-upload-card border-danger">
          <h3 className="bo-upload-card-title">
            <i className="bi bi-x-circle text-danger me-2" />
            Application rejected
          </h3>
          <p className="bo-upload-card-desc">
            Your application could not be approved. Reach out to support for
            details.
          </p>
        </div>
      )}
    </div>
  );
}
