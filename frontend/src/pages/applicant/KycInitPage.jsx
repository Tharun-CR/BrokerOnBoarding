import { useNavigate, useParams } from 'react-router-dom';

import KycModeBadge from '../../components/broker/KycModeBadge';
import { useKycRecord, useInitKyc } from '../../hooks/useKycRecord';
import {
  KycMode,
  KycModeDescription,
  KycModeLabel,
  KycModeTat,
} from '../../utils/kycMode';

const MODE_ORDER = [KycMode.EKYC, KycMode.VIDEO_IPV, KycMode.OFFLINE];
const MODE_ICON = {
  [KycMode.EKYC]: 'bi-lightning-charge',
  [KycMode.VIDEO_IPV]: 'bi-camera-video',
  [KycMode.OFFLINE]: 'bi-folder2-open',
};

export default function KycInitPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const record = useKycRecord(applicationId);
  const init = useInitKyc(applicationId);

  const has404 = record.error?.response?.status === 404;
  const recordError = record.error && !has404;
  const existing = record.data;

  const goNext = (mode) => {
    if (mode === KycMode.VIDEO_IPV) {
      navigate(`/kyc/${applicationId}/documents`);
    } else {
      navigate(`/kyc/${applicationId}/documents`);
    }
  };

  const handlePick = (mode) => {
    init.mutate(
      { kycMode: mode },
      { onSuccess: () => goNext(mode) },
    );
  };

  if (record.isLoading) {
    return <PageSpinner label="Loading KYC record…" />;
  }

  if (recordError) {
    return (
      <div className="alert alert-danger">
        Could not load KYC record. Please refresh and try again.
      </div>
    );
  }

  if (existing && !has404) {
    return (
      <>
        <h1 className="bo-hero-title">Continue your verification</h1>
        <p className="bo-hero-subtitle">
          You chose <KycModeBadge mode={existing.kycMode} />. Pick up where you
          left off.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => goNext(existing.kycMode)}
        >
          Continue
          <i className="bi bi-arrow-right ms-2" />
        </button>
      </>
    );
  }

  return (
    <>
      <h1 className="bo-hero-title">Choose how to verify your identity</h1>
      <p className="bo-hero-subtitle">
        Pick one method below. You can&apos;t change this later without
        contacting support.
      </p>

      <div className="d-flex flex-column gap-3" style={{ maxWidth: 720 }}>
        {MODE_ORDER.map((mode) => (
          <button
            key={mode}
            type="button"
            className="bo-upload-card text-start"
            onClick={() => handlePick(mode)}
            disabled={init.isPending}
            style={{ cursor: init.isPending ? 'wait' : 'pointer', width: '100%' }}
          >
            <div className="d-flex justify-content-between align-items-start">
              <div className="d-flex gap-3">
                <div
                  className="bo-dropzone-icon"
                  style={{ width: 44, height: 44, marginBottom: 0, flexShrink: 0 }}
                >
                  <i className={`bi ${MODE_ICON[mode]}`} />
                </div>
                <div>
                  <h3 className="bo-upload-card-title mb-1 d-flex align-items-center gap-2">
                    {KycModeLabel[mode]}
                    <KycModeBadge mode={mode} />
                  </h3>
                  <p className="bo-upload-card-desc mb-2">
                    {KycModeDescription[mode]}
                  </p>
                  <span className="badge bg-neutral">
                    <i className="bi bi-clock me-1" />
                    {KycModeTat[mode]}
                  </span>
                </div>
              </div>
              <span className="btn btn-primary" tabIndex={-1}>
                {init.isPending ? (
                  <span className="spinner-border spinner-border-sm" />
                ) : (
                  <>
                    Choose
                    <i className="bi bi-arrow-right ms-1" />
                  </>
                )}
              </span>
            </div>
          </button>
        ))}
      </div>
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
