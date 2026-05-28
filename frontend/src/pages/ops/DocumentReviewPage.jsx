import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import KycModeBadge from '../../components/broker/KycModeBadge';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';
import AddressMatchBadge from '../../components/broker/AddressMatchBadge';
import DocumentPreview from '../../components/broker/DocumentPreview';
import { useDocuments, useVerifyDocument } from '../../hooks/useDocuments';
import { useKycRecord, useSimulateOcr } from '../../hooks/useKycRecord';
import { useAddressChecks } from '../../hooks/useAddressChecks';
import { VerificationStatus } from '../../utils/verificationStatus';
import { DocTypeLabel, RequiredDocsByMode } from '../../utils/docType';
import {
  KycMode,
  requiresAddressCheck,
  requiresOcr,
  requiresVideoIpv,
  videoIpvAllowed,
} from '../../utils/kycMode';
import { MatchResult } from '../../utils/matchResult';

const REJECT_MIN = 5;

export default function DocumentReviewPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const record = useKycRecord(applicationId);
  const docs = useDocuments(applicationId);
  const checks = useAddressChecks(applicationId);
  const verify = useVerifyDocument(applicationId);

  const r = record.data;
  const documents = Array.isArray(docs.data) ? docs.data : [];
  const required = RequiredDocsByMode[r?.kycMode] ?? [];

  const docsByType = useMemo(
    () => Object.fromEntries(documents.map((d) => [d.docType, d])),
    [documents],
  );

  const verifiedCount = required.filter(
    (t) => docsByType[t]?.verificationStatus === VerificationStatus.VERIFIED,
  ).length;

  const latestCheck = checks.data ?? null;
  const addressOk =
    latestCheck && latestCheck.matchResult !== MatchResult.NO_MATCH;
  const videoOk = !!r?.videoFileURI;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div>
          <button
            className="btn btn-link p-0 me-2"
            onClick={() => navigate('/ops/kyc/queue')}
          >
            <i className="bi bi-arrow-left" /> Back to queue
          </button>
          <h1 className="h3 d-inline-block ms-2 mb-0">Review application</h1>
        </div>
        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate(`/ops/kyc/${applicationId}/address`)}
          disabled={!requiresAddressCheck(r?.kycMode)}
          title={
            !requiresAddressCheck(r?.kycMode)
              ? 'Not required for Offline mode'
              : undefined
          }
        >
          <i className="bi bi-geo-alt me-1" />
          Run address check
        </button>
      </div>

      <div className="d-flex gap-3 align-items-center mb-4 flex-wrap">
        <span className="bo-mono">{applicationId}</span>
        {r?.applicantName && (
          <span className="text-muted">{r.applicantName}</span>
        )}
        <KycModeBadge mode={r?.kycMode} />
        <VerificationStatusPill status={r?.verificationStatus} />
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          {docs.isLoading ? (
            <p className="text-muted">Loading documents…</p>
          ) : required.length === 0 ? (
            <p className="text-muted">No required documents for this mode.</p>
          ) : (
            required.map((docType) => (
              <DocumentReviewCard
                key={docType}
                docType={docType}
                doc={docsByType[docType]}
                kycMode={r?.kycMode}
                verifying={verify.isPending}
                onVerify={(documentId, status, notes) =>
                  verify.mutate({ documentId, verificationStatus: status, notes })
                }
              />
            ))
          )}
        </div>

        <div className="col-12 col-lg-5">
          <div
            className="bo-upload-card"
            style={{ position: 'sticky', top: 16 }}
          >
            <h3 className="bo-upload-card-title">Verification checklist</h3>
            <ul className="list-unstyled mb-0 mt-3">
              <ChecklistItem
                label={`Required documents verified (${verifiedCount} of ${required.length})`}
                state={
                  required.length > 0 && verifiedCount === required.length
                    ? 'pass'
                    : 'pending'
                }
              />
              <ChecklistItem
                label="Address check completed"
                state={
                  !requiresAddressCheck(r?.kycMode)
                    ? 'na'
                    : !latestCheck
                      ? 'pending'
                      : addressOk
                        ? 'pass'
                        : 'fail'
                }
                detail={
                  latestCheck && (
                    <AddressMatchBadge result={latestCheck.matchResult} />
                  )
                }
              />
              <ChecklistItem
                label={
                  requiresVideoIpv(r?.kycMode)
                    ? 'Video IPV verified (required)'
                    : videoIpvAllowed(r?.kycMode)
                      ? 'Video IPV verified (optional)'
                      : 'Video IPV verified'
                }
                state={
                  !videoIpvAllowed(r?.kycMode)
                    ? 'na'
                    : videoOk
                      ? 'pass'
                      : requiresVideoIpv(r?.kycMode)
                        ? 'pending'
                        : 'optional'
                }
              />
            </ul>

            <hr />
            <p className="text-muted small mb-0">
              Final KYC decision is made by Compliance after Ops verifies all
              documents and required checks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChecklistItem({ label, state, detail }) {
  const meta = {
    pass: { icon: 'bi-check-circle-fill', color: 'var(--bo-success-text)' },
    fail: { icon: 'bi-x-circle-fill', color: 'var(--bo-danger-text)' },
    pending: { icon: 'bi-circle', color: 'var(--bo-text-tertiary)' },
    optional: { icon: 'bi-dash-circle', color: 'var(--bo-text-tertiary)' },
    na: { icon: 'bi-slash-circle', color: 'var(--bo-text-tertiary)' },
  }[state];

  return (
    <li className="d-flex align-items-center justify-content-between gap-2 py-2 border-bottom">
      <div className="d-flex align-items-center gap-2">
        <i className={`bi ${meta.icon}`} style={{ color: meta.color }} />
        <span>{label}</span>
      </div>
      {detail}
    </li>
  );
}

function DocumentReviewCard({ docType, doc, kycMode, verifying, onVerify }) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reuploadOpen, setReuploadOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [manualFields, setManualFields] = useState({});
  const ocr = useSimulateOcr();
  const [ocrFields, setOcrFields] = useState(null);

  const isOffline = kycMode === KycMode.OFFLINE;
  const showOcr = !isOffline && requiresOcr(kycMode);

  const status = doc?.verificationStatus ?? null;
  const label = DocTypeLabel[docType] ?? docType;

  const runOcr = () => {
    if (!doc?.documentId) return;
    ocr.mutate(doc.documentId, {
      onSuccess: (data) => setOcrFields(data ?? {}),
    });
  };

  const handleApprove = () => {
    if (!doc?.documentId) return;
    onVerify(doc.documentId, VerificationStatus.VERIFIED);
  };

  const handleReject = () => {
    if (!doc?.documentId || notes.trim().length < REJECT_MIN) return;
    onVerify(doc.documentId, VerificationStatus.REJECTED, notes.trim());
    setRejectOpen(false);
    setNotes('');
  };

  const handleRequestReupload = () => {
    if (!doc?.documentId || notes.trim().length < REJECT_MIN) return;
    // Backend uses REJECTED to signal a required reupload (same flow).
    onVerify(doc.documentId, VerificationStatus.REJECTED, notes.trim());
    setReuploadOpen(false);
    setNotes('');
  };

  return (
    <div className="bo-upload-card">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <h3 className="bo-upload-card-title mb-1">{label}</h3>
          {doc ? (
            <p className="bo-upload-card-desc mb-0 small">
              {doc.fileName ?? doc.fileUri?.split('/').pop()} · uploaded{' '}
              {doc.uploadedAt
                ? new Date(doc.uploadedAt).toLocaleDateString()
                : 'recently'}
            </p>
          ) : (
            <p className="bo-upload-card-desc mb-0 small">Not uploaded yet</p>
          )}
        </div>
        {status && <VerificationStatusPill status={status} />}
      </div>

      {!doc ? (
        <p className="text-muted small mt-3 mb-0">
          Waiting on applicant to upload.
        </p>
      ) : (
        <>
          <DocumentPreview
            documentId={doc.documentId}
            fileName={doc.fileName ?? doc.fileUri?.split(/[\\/]/).pop()}
          />

          {showOcr && (
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong className="small">Extracted fields</strong>
                {!ocrFields && (
                  <button
                    type="button"
                    className="btn btn-sm bo-btn-outline"
                    onClick={runOcr}
                    disabled={ocr.isPending}
                  >
                    {ocr.isPending ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-1" />
                        Running OCR…
                      </>
                    ) : (
                      <>
                        <i className="bi bi-magic me-1" />
                        Run OCR
                      </>
                    )}
                  </button>
                )}
              </div>
              {ocrFields && (
                <dl className="row mb-0 small">
                  {Object.entries(ocrFields).map(([k, v]) => (
                    <div className="row mb-1 mx-0" key={k}>
                      <dt className="col-sm-4 text-muted">{k}</dt>
                      <dd className="col-sm-8 mb-0">{String(v)}</dd>
                    </div>
                  ))}
                  {Object.keys(ocrFields).length === 0 && (
                    <p className="text-muted small mb-0">No fields extracted.</p>
                  )}
                </dl>
              )}
            </div>
          )}

          {isOffline && (
            <ManualFieldsForm
              docType={docType}
              fields={manualFields}
              onChange={setManualFields}
            />
          )}

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleApprove}
              disabled={
                verifying || status === VerificationStatus.VERIFIED
              }
            >
              <i className="bi bi-check-lg me-1" />
              Approve
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                setRejectOpen(true);
                setReuploadOpen(false);
                setNotes('');
              }}
              disabled={verifying || status === VerificationStatus.REJECTED}
            >
              <i className="bi bi-x-lg me-1" />
              Reject
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setReuploadOpen(true);
                setRejectOpen(false);
                setNotes('');
              }}
              disabled={verifying}
            >
              <i className="bi bi-arrow-counterclockwise me-1" />
              Request reupload
            </button>
          </div>

          {(rejectOpen || reuploadOpen) && (
            <div className="mt-3">
              <label className="form-label small">
                Notes (required, min {REJECT_MIN} chars)
              </label>
              <textarea
                rows="2"
                className="form-control form-control-sm"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  rejectOpen
                    ? 'Reason for rejection…'
                    : 'Why does the applicant need to reupload?'
                }
              />
              <div className="d-flex gap-2 mt-2">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={rejectOpen ? handleReject : handleRequestReupload}
                  disabled={notes.trim().length < REJECT_MIN || verifying}
                >
                  {rejectOpen ? 'Confirm rejection' : 'Send reupload request'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-link"
                  onClick={() => {
                    setRejectOpen(false);
                    setReuploadOpen(false);
                    setNotes('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const MANUAL_FIELDS_BY_DOC = {
  PAN: ['PAN number', 'Name on card', 'Date of birth'],
  AADHAAR: ['Aadhaar number', 'Name', 'Date of birth', 'Address'],
  BANK_PROOF: ['Account holder', 'Account number', 'IFSC'],
  INCOME_PROOF: ['Period', 'Gross income', 'Employer / source'],
  POA: ['Address line', 'City', 'Pincode'],
  POI: ['Document number', 'Name'],
};

function ManualFieldsForm({ docType, fields, onChange }) {
  const labels = MANUAL_FIELDS_BY_DOC[docType] ?? ['Document number', 'Name'];
  return (
    <div className="mb-3">
      <strong className="small d-block mb-2">
        Manually entered fields (Offline)
      </strong>
      <div className="row g-2">
        {labels.map((label) => (
          <div className="col-12 col-md-6" key={label}>
            <label className="form-label small mb-1">{label}</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={fields[label] ?? ''}
              onChange={(e) =>
                onChange({ ...fields, [label]: e.target.value })
              }
            />
          </div>
        ))}
      </div>
      <p className="small text-muted mt-2 mb-0">
        Stored locally — backend doesn&apos;t persist OCR results in Phase 1.
      </p>
    </div>
  );
}
