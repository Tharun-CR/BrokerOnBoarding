import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  useDecideEscalation,
  useDeleteEscalation,
  useEscalation,
} from '../../hooks/useAml';
import { useDocuments, useVerifyDocument } from '../../hooks/useDocuments';
import AmlSeverityBadge from '../../components/aml/AmlSeverityBadge';
import DocumentPreview from '../../components/broker/DocumentPreview';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';
import {
  EscalationDecision,
  EscalationDecisionLabel,
} from '../../utils/aml';
import { DocType, DocTypeLabel } from '../../utils/docType';
import { VerificationStatus } from '../../utils/verificationStatus';

const DECISION_BTN = {
  [EscalationDecision.Clear]:       'btn-success',
  [EscalationDecision.Reject]:      'btn-danger',
  [EscalationDecision.RequestInfo]: 'btn-warning',
};

const DECISION_ICON = {
  [EscalationDecision.Clear]:       'bi-check-circle',
  [EscalationDecision.Reject]:      'bi-x-circle',
  [EscalationDecision.RequestInfo]: 'bi-info-circle',
};

const fmt = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '—';
  }
};

export default function AmlDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: esc, isLoading, isError } = useEscalation(id);
  const decide = useDecideEscalation();
  const del = useDeleteEscalation();

  const [pendingDecision, setPendingDecision] = useState(null);
  const [previewDocId, setPreviewDocId] = useState(null);

  const handleDecide = async (decision) => {
    setPendingDecision(decision);
    try {
      await decide.mutateAsync({ id, decision });
      navigate('/compliance/aml');
    } finally {
      setPendingDecision(null);
    }
  };

  const appId = esc?.application?.applicationId ?? esc?.applicationId;
  const { data: documents = [] } = useDocuments(appId);
  const verifyDoc = useVerifyDocument(appId);

  const amlDocs = documents.filter((d) => d.docType === DocType.AML_DOCUMENT);

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (isError || !esc) {
    return (
      <div className="alert alert-danger">
        Escalation not found.
        <div className="mt-2">
          <Link to="/compliance/aml" className="btn btn-sm btn-outline-secondary">
            Back to queue
          </Link>
        </div>
      </div>
    );
  }

  const closed = !!esc.decision;

  return (
    <div>
      <Link to="/compliance/aml" className="small text-decoration-none">
        <i className="bi bi-arrow-left me-1" />
        Back to queue
      </Link>
      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
        <div>
          <h2 className="bo-hero-title" style={{ fontSize: '1.4rem' }}>
            Escalation #{esc.escalationId}
          </h2>
          <div className="small text-body-secondary">
            Application <code>{appId}</code>
          </div>
        </div>
        <AmlSeverityBadge severity={esc.severity} />
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="bo-upload-card">
            <h3 className="bo-upload-card-title">Details</h3>
            <dl className="row mb-0">
              <dt className="col-sm-4 text-body-secondary">Severity</dt>
              <dd className="col-sm-8">{esc.severity}</dd>
              <dt className="col-sm-4 text-body-secondary">Assignee</dt>
              <dd className="col-sm-8">{esc.assignedTo ?? 'Unassigned'}</dd>
              <dt className="col-sm-4 text-body-secondary">Decision</dt>
              <dd className="col-sm-8">{esc.decision ?? 'Open'}</dd>
              <dt className="col-sm-4 text-body-secondary">Decided</dt>
              <dd className="col-sm-8">{fmt(esc.decisionDate)}</dd>
              <dt className="col-sm-4 text-body-secondary">Notes</dt>
              <dd className="col-sm-8">{esc.notes ?? '—'}</dd>
            </dl>
          </div>
        </div>

        <div className="col-md-6">
          <div className="bo-upload-card">
            <h3 className="bo-upload-card-title">Record decision</h3>
            {closed ? (
              <p className="bo-upload-card-desc mb-0">
                This escalation is closed. Decision:{' '}
                <strong>{EscalationDecisionLabel[esc.decision] ?? esc.decision}</strong>
              </p>
            ) : (
              <>
                <p className="bo-upload-card-desc mb-3">
                  Select a decision. <strong>Clear</strong> releases the application
                  back to review. <strong>Reject</strong> terminates it.{' '}
                  <strong>Request info</strong> keeps it under review and notifies
                  the applicant.
                </p>
                <div className="d-flex gap-2 flex-wrap">
                  {Object.values(EscalationDecision).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`btn ${DECISION_BTN[d]}`}
                      disabled={decide.isPending}
                      onClick={() => handleDecide(d)}
                    >
                      {pendingDecision === d ? (
                        <span className="spinner-border spinner-border-sm me-2" />
                      ) : (
                        <i className={`bi ${DECISION_ICON[d]} me-2`} />
                      )}
                      {EscalationDecisionLabel[d]}
                    </button>
                  ))}
                </div>
              </>
            )}
            {!closed && (
              <button
                type="button"
                className="btn btn-link text-danger mt-3 p-0"
                disabled={del.isPending}
                onClick={async () => {
                  await del.mutateAsync(id);
                  navigate('/compliance/aml');
                }}
              >
                <i className="bi bi-trash me-1" />
                Delete escalation
              </button>
            )}
          </div>
        </div>

        {amlDocs.length > 0 && (
          <div className="col-12">
            <div className="bo-upload-card">
              <h3 className="bo-upload-card-title">
                <i className="bi bi-file-earmark-text me-2" />
                Documents submitted by applicant
              </h3>
              <p className="bo-upload-card-desc mb-3">
                Review the {DocTypeLabel[DocType.AML_DOCUMENT].toLowerCase()}(s) below,
                then approve or reject each one before recording your escalation decision.
              </p>
              <div className="vstack gap-3">
                {amlDocs.map((doc) => {
                  const status = doc.verificationStatus ?? VerificationStatus.PENDING;
                  const isVerified = status === VerificationStatus.VERIFIED;
                  const isRejected = status === VerificationStatus.REJECTED;
                  const isBusy = verifyDoc.isPending && verifyDoc.variables?.documentId === doc.documentId;

                  return (
                    <div
                      key={doc.documentId}
                      className={`border rounded p-3 ${isVerified ? 'border-success' : isRejected ? 'border-danger' : ''}`}
                    >
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-semibold small">
                            {doc.fileName ?? doc.fileUri?.split('/').pop() ?? `Document #${doc.documentId}`}
                          </span>
                          <VerificationStatusPill status={status} />
                        </div>
                        <div className="d-flex gap-2 flex-wrap">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() =>
                              setPreviewDocId(
                                previewDocId === doc.documentId ? null : doc.documentId,
                              )
                            }
                          >
                            <i className={`bi bi-eye${previewDocId === doc.documentId ? '-slash' : ''} me-1`} />
                            {previewDocId === doc.documentId ? 'Hide' : 'View'}
                          </button>
                          {!isVerified && (
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              disabled={isBusy}
                              onClick={() =>
                                verifyDoc.mutate({
                                  documentId: doc.documentId,
                                  verificationStatus: VerificationStatus.VERIFIED,
                                })
                              }
                            >
                              {isBusy ? (
                                <span className="spinner-border spinner-border-sm me-1" />
                              ) : (
                                <i className="bi bi-check-circle me-1" />
                              )}
                              Approve
                            </button>
                          )}
                          {!isRejected && (
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              disabled={isBusy}
                              onClick={() =>
                                verifyDoc.mutate({
                                  documentId: doc.documentId,
                                  verificationStatus: VerificationStatus.REJECTED,
                                })
                              }
                            >
                              {isBusy ? (
                                <span className="spinner-border spinner-border-sm me-1" />
                              ) : (
                                <i className="bi bi-x-circle me-1" />
                              )}
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                      {previewDocId === doc.documentId && (
                        <DocumentPreview
                          documentId={doc.documentId}
                          fileName={doc.fileName}
                          height={360}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
