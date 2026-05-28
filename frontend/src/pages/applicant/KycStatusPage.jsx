import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import KycModeBadge from '../../components/broker/KycModeBadge';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';
import AddressMatchBadge from '../../components/broker/AddressMatchBadge';
import { useKycRecord } from '../../hooks/useKycRecord';
import { useDocuments } from '../../hooks/useDocuments';
import { useAddressChecks } from '../../hooks/useAddressChecks';
import { DocTypeLabel, RequiredDocsByMode } from '../../utils/docType';
import { VerificationStatus } from '../../utils/verificationStatus';
import { requiresVideoIpv } from '../../utils/kycMode';

const POLL_MS = 30_000;

export default function KycStatusPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const record = useKycRecord(applicationId);
  const docs = useDocuments(applicationId);
  const checks = useAddressChecks(applicationId);

  useEffect(() => {
    const id = setInterval(() => {
      qc.invalidateQueries({ queryKey: ['kyc', applicationId] });
      qc.invalidateQueries({ queryKey: ['documents', applicationId] });
      qc.invalidateQueries({ queryKey: ['address-check', applicationId] });
    }, POLL_MS);
    return () => clearInterval(id);
  }, [applicationId, qc]);

  if (record.isLoading) {
    return <PageSpinner label="Loading KYC status…" />;
  }

  if (record.isError) {
    return (
      <div className="alert alert-warning">
        KYC not yet initialized.{' '}
        <button
          className="btn btn-link p-0"
          onClick={() => navigate(`/kyc/${applicationId}/init`)}
        >
          Choose a method
        </button>
        .
      </div>
    );
  }

  const r = record.data;
  const documents = Array.isArray(docs.data) ? docs.data : [];
  const docsByType = Object.fromEntries(documents.map((d) => [d.docType, d]));
  const required = RequiredDocsByMode[r?.kycMode] ?? [];
  const latestCheck = checks.data ?? null;
  const isRejected = r?.verificationStatus === VerificationStatus.REJECTED;
  const videoPending =
    requiresVideoIpv(r?.kycMode) &&
    r?.videoFileURI &&
    r?.verificationStatus === VerificationStatus.PENDING;

  return (
    <>
      <h1 className="bo-hero-title">Verification status</h1>
      <p className="bo-hero-subtitle">
        We&apos;ll update this page automatically as documents are reviewed.
      </p>

      <div className="bo-upload-card">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted small mb-1">Application</p>
            <div className="bo-id mb-2">{applicationId}</div>
            <p className="text-muted small mb-1">Mode</p>
            <KycModeBadge mode={r?.kycMode} />
            {r?.verifiedAt && (
              <>
                <p className="text-muted small mt-3 mb-1">Verified at</p>
                <div className="bo-tabular">
                  {new Date(r.verifiedAt).toLocaleString()}
                </div>
              </>
            )}
          </div>
          <VerificationStatusPill status={r?.verificationStatus} />
        </div>
        {r?.notes && (
          <>
            <hr />
            <p className="text-muted small mb-1">Reviewer notes</p>
            <p className="mb-0">{r.notes}</p>
          </>
        )}
        {isRejected && (
          <button
            type="button"
            className="btn btn-primary mt-3"
            onClick={() => navigate(`/kyc/${applicationId}/documents`)}
          >
            <i className="bi bi-arrow-clockwise me-1" />
            Re-upload documents
          </button>
        )}
      </div>

      {videoPending && (
        <div
          className="alert mt-3"
          style={{
            background: 'var(--bo-info-subtle)',
            color: 'var(--bo-info-text)',
            border: '1px solid var(--bo-info)',
            borderRadius: 8,
          }}
        >
          <i className="bi bi-camera-video me-2" />
          Your video is being reviewed.
        </div>
      )}

      <h2 className="h5 mt-4 mb-2">Documents</h2>
      {required.length === 0 ? (
        <p className="text-muted">No documents required.</p>
      ) : (
        <ul className="list-group">
          {required.map((docType) => {
            const doc = docsByType[docType];
            const status = doc?.verificationStatus;
            const isDocRejected = status === VerificationStatus.REJECTED;
            return (
              <li
                key={docType}
                className="list-group-item d-flex justify-content-between align-items-center flex-wrap gap-2"
              >
                <div>
                  <div className="fw-semibold">{DocTypeLabel[docType]}</div>
                  {doc ? (
                    <small className="text-muted">
                      {doc.fileName ?? doc.fileUri?.split('/').pop()}
                    </small>
                  ) : (
                    <small className="text-muted">Not uploaded yet</small>
                  )}
                  {isDocRejected && doc?.notes && (
                    <div className="small mt-1" style={{ color: 'var(--bo-danger-text)' }}>
                      {doc.notes}
                    </div>
                  )}
                </div>
                <div className="d-flex gap-2 align-items-center">
                  {doc ? (
                    <VerificationStatusPill status={status} />
                  ) : (
                    <span className="badge bg-neutral">Missing</span>
                  )}
                  {(isDocRejected || !doc) && (
                    <button
                      type="button"
                      className="bo-btn-outline btn-sm"
                      onClick={() =>
                        navigate(
                          `/kyc/${applicationId}/documents?focus=${docType}`,
                        )
                      }
                    >
                      Re-upload
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="h5 mt-4 mb-2">Address verification</h2>
      {checks.isLoading ? (
        <p className="text-muted">Loading address check…</p>
      ) : !latestCheck ? (
        <p className="text-muted">No address check yet.</p>
      ) : (
        <ul className="list-group">
          <li className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-semibold small">
                {latestCheck.address
                  ? `${latestCheck.address.line1 ?? '—'}, ${latestCheck.address.city ?? ''} ${latestCheck.address.pincode ?? ''}`
                  : 'Stored address'}
              </div>
              <small className="text-muted">
                {latestCheck.checkedAt
                  ? new Date(latestCheck.checkedAt).toLocaleString()
                  : ''}
              </small>
            </div>
            <AddressMatchBadge result={latestCheck.matchResult} />
          </li>
        </ul>
      )}
    </>
  );
}

function PageSpinner({ label }) {
  return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{label}</span>
      </div>
      <p className="mt-2 text-muted">{label}</p>
    </div>
  );
}
