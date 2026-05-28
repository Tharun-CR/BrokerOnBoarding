import { Link, useOutletContext } from 'react-router-dom';

import { useKycRecord } from '../../hooks/useKycRecord';
import KycModeBadge from '../../components/broker/KycModeBadge';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';

const Field = ({ label, value }) => (
  <>
    <dt className="col-sm-4 text-body-secondary">{label}</dt>
    <dd className="col-sm-8">{value ?? '—'}</dd>
  </>
);

const fmt = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

export default function KycTab() {
  const { application, basePath, viewerRole } = useOutletContext();
  const { data, isLoading, isError } = useKycRecord(application.applicationId);

  const isCompliance = viewerRole === 'COMPLIANCE';
  const decisionLink = `/compliance/kyc/${application.applicationId}`;

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bo-upload-card">
        <h3 className="bo-upload-card-title">KYC</h3>
        <p className="bo-upload-card-desc mb-0">
          No KYC record yet. The applicant has not picked a mode or initialised
          KYC for this application.
        </p>
      </div>
    );
  }

  return (
    <div className="row g-3">
      <div className="col-md-7">
        <div className="bo-upload-card">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h3 className="bo-upload-card-title mb-0">KYC record</h3>
            <div className="d-flex gap-2">
              <KycModeBadge mode={data.kycMode} />
              <VerificationStatusPill status={data.verificationStatus} />
            </div>
          </div>
          <dl className="row mb-0">
            <Field label="KYC ID" value={data.kycId} />
            <Field label="Mode" value={data.kycMode} />
            <Field label="Status" value={data.verificationStatus} />
            <Field label="Verified" value={fmt(data.verifiedDate)} />
            <Field label="Notes" value={data.notes} />
          </dl>
        </div>
      </div>
      <div className="col-md-5">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">
            {isCompliance ? 'Decision' : 'View'}
          </h3>
          <p className="bo-upload-card-desc">
            {isCompliance
              ? 'Compliance owns the final KYC verdict. Open the decision page to set the KYC status to Verified or Rejected once Ops has cleared all documents.'
              : 'Read-only view of the KYC record. Compliance is the only role that can change the KYC verification status.'}
          </p>
          <div className="d-flex flex-wrap gap-2">
            {isCompliance && (
              <Link to={decisionLink} className="btn btn-sm btn-primary">
                <i className="bi bi-shield-check me-1" />
                Make KYC decision
              </Link>
            )}
            <Link
              to={`${basePath}/${application.applicationId}/documents`}
              className="btn btn-sm btn-link"
            >
              See all uploads
              <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
