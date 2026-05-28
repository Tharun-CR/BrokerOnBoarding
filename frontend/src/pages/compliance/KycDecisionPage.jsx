import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import AmlScreeningCard from '../../components/compliance/AmlScreeningCard';
import ComplianceDecisionForm from '../../components/broker/ComplianceDecisionForm';
import DocumentList from '../../components/broker/DocumentList';
import AddressMatchBadge from '../../components/broker/AddressMatchBadge';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';
import {
  useKycRecord,
  useUpdateKycStatus,
} from '../../hooks/useKycRecord';
import { useDocuments } from '../../hooks/useDocuments';
import { useAddressChecks } from '../../hooks/useAddressChecks';
import { updateApplicationStatus } from '../../services/applicationApi';
import { ApplicationStatus } from '../../utils/applicationStatus';
import { KycModeLabel } from '../../utils/kycMode';
import { VerificationStatus } from '../../utils/verificationStatus';
import { MatchResult } from '../../utils/matchResult';

export default function KycDecisionPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const record = useKycRecord(applicationId);
  const docs = useDocuments(applicationId);
  const checks = useAddressChecks(applicationId);
  const update = useUpdateKycStatus(applicationId);

  if (record.isLoading || docs.isLoading) {
    return <PageSpinner label="Loading KYC summary…" />;
  }

  if (record.isError) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">
          KYC record not found for {applicationId}.
        </div>
      </div>
    );
  }

  const r = record.data;
  const documents = Array.isArray(docs.data) ? docs.data : [];
  const latestAddressCheck = checks.data ?? null;

  const hasPending = documents.some(
    (d) => d.verificationStatus === VerificationStatus.PENDING,
  );
  const hasRejected = documents.some(
    (d) => d.verificationStatus === VerificationStatus.REJECTED,
  );
  const hasNoDocs = documents.length === 0;

  // Backend stores one address check per application; treat NO_MATCH or a
  // missing record as "address check pending".
  const addressOk =
    !!latestAddressCheck &&
    latestAddressCheck.matchResult !== MatchResult.NO_MATCH;

  const allDocsVerified =
    !hasNoDocs && !hasPending && !hasRejected;

  const verifyAllowed = allDocsVerified && addressOk;
  const verifyBlockedReason = hasNoDocs
    ? 'No documents uploaded yet.'
    : hasPending
      ? 'All documents must be reviewed before approving KYC.'
      : hasRejected
        ? 'One or more documents are rejected — applicant must re-upload before KYC can be approved.'
        : !addressOk
          ? latestAddressCheck
            ? 'Latest address check returned NO_MATCH — run another check or reject KYC.'
            : 'Address check has not been run yet.'
          : null;

  const onSubmit = (values) => {
    update.mutate(values, {
      onSuccess: async () => {
        if (values.verificationStatus === VerificationStatus.VERIFIED) {
          try {
            await updateApplicationStatus(
              applicationId,
              ApplicationStatus.SUBMITTED,
            );
            qc.invalidateQueries({ queryKey: ['application', applicationId] });
            qc.invalidateQueries({ queryKey: ['applications'] });
          } catch {
            // Backend may refuse the transition (e.g. application already
            // APPROVED or in a terminal state). The KYC decision itself still
            // succeeded — don't surface a secondary error toast.
          }
        }
        navigate('/compliance/kyc/queue');
      },
    });
  };

  return (
    <div className="container py-4">
      <button
        className="btn btn-link p-0 mb-2"
        onClick={() => navigate('/compliance/kyc/queue')}
      >
        <i className="bi bi-arrow-left" /> Back
      </button>
      <h2 className="h4 mb-3">Compliance Decision</h2>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="mb-1">{applicationId}</h6>
                  <p className="text-muted small mb-0">
                    Mode: {KycModeLabel[r?.kycMode] ?? r?.kycMode}
                  </p>
                </div>
                <VerificationStatusPill status={r?.verificationStatus} />
              </div>
            </div>
          </div>

          <h6>Documents</h6>
          <DocumentList documents={documents} />

          <h6 className="mt-4">Address check</h6>
          {!latestAddressCheck ? (
            <p className="text-muted small">No address check recorded.</p>
          ) : (
            <ul className="list-group">
              <li className="list-group-item d-flex justify-content-between align-items-center">
                <small>
                  {latestAddressCheck.address
                    ? `${latestAddressCheck.address.line1 ?? '—'}, ${latestAddressCheck.address.city ?? ''} ${latestAddressCheck.address.pincode ?? ''}`
                    : 'Stored address'}
                </small>
                <AddressMatchBadge result={latestAddressCheck.matchResult} />
              </li>
            </ul>
          )}
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6 className="card-title">
                <i className="bi bi-check2-square me-2" />
                Pre-decision checklist
              </h6>
              <ChecklistRow
                ok={!hasNoDocs}
                label={`${documents.length} document${documents.length === 1 ? '' : 's'} uploaded`}
              />
              <ChecklistRow
                ok={!hasPending && !hasNoDocs}
                label={
                  hasPending
                    ? 'All documents reviewed (some still pending)'
                    : 'All documents reviewed'
                }
              />
              <ChecklistRow
                ok={allDocsVerified}
                label={
                  hasRejected
                    ? 'No documents rejected (some are rejected)'
                    : 'No documents rejected'
                }
              />
              <ChecklistRow
                ok={addressOk}
                label={
                  !latestAddressCheck
                    ? 'Address check completed (none yet)'
                    : addressOk
                      ? `Address check: ${latestAddressCheck.matchResult}`
                      : 'Address check passed (latest is NO_MATCH)'
                }
              />
              {!verifyAllowed && (
                <p className="small text-body-secondary mb-0 mt-2">
                  Until every item above is green, the only valid decision is
                  to reject — Compliance cannot mark KYC as Verified.
                </p>
              )}
            </div>
          </div>

          <ComplianceDecisionForm
            onSubmit={onSubmit}
            isSubmitting={update.isPending}
            disabled={hasPending || hasNoDocs}
            disabledReason={
              hasNoDocs
                ? 'No documents uploaded yet.'
                : hasPending
                  ? 'All documents must be reviewed before deciding.'
                  : null
            }
            verifyAllowed={verifyAllowed}
            verifyBlockedReason={verifyBlockedReason}
          />

          <AmlScreeningCard applicationId={applicationId} />
        </div>
      </div>
    </div>
  );
}

function ChecklistRow({ ok, label }) {
  return (
    <div className="d-flex align-items-center gap-2 small mb-1">
      {ok ? (
        <i className="bi bi-check-circle-fill text-success" />
      ) : (
        <i className="bi bi-circle text-body-secondary" />
      )}
      <span className={ok ? '' : 'text-body-secondary'}>{label}</span>
    </div>
  );
}

function PageSpinner({ label }) {
  return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{label}</span>
      </div>
      <p className="mt-2 text-muted">{label}</p>
    </div>
  );
}
