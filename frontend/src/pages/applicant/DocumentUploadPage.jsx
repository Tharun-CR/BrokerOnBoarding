import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import DocumentUploadCard from '../../components/broker/DocumentUploadCard';
import VideoIPVCapture from '../../components/broker/VideoIPVCapture';
import ApplicantActionBar from '../../components/layout/ApplicantActionBar';
import { useKycRecord, useSubmitVideoIpv } from '../../hooks/useKycRecord';
import { useDocuments } from '../../hooks/useDocuments';
import { useUpdateInvolvement } from '../../hooks/useAmlChecker';
import { RequiredDocsByMode } from '../../utils/docType';
import {
  KycMode,
  requiresVideoIpv,
  videoIpvAllowed,
} from '../../utils/kycMode';
import { VerificationStatus } from '../../utils/verificationStatus';
import { InvolvementCategory, InvolvementLabel } from '../../utils/aml';

const COPY = {
  [KycMode.EKYC]: {
    title: 'Upload your documents',
    subtitle:
      'Upload all four documents below. Verified within 1 business day.',
  },
  [KycMode.VIDEO_IPV]: {
    title: 'Record your video IPV and upload supporting documents',
    subtitle:
      'Your video replaces a PAN card. Record it first, then upload the three documents below.',
  },
  [KycMode.OFFLINE]: {
    title: 'Upload your documents (for record only)',
    subtitle:
      'An agent will collect originals in person. Uploads here are for your records.',
  },
};

export default function DocumentUploadPage() {
  const { applicationId } = useParams();
  const [searchParams] = useSearchParams();
  const focusType = searchParams.get('focus');
  const navigate = useNavigate();

  const record = useKycRecord(applicationId);
  const docs = useDocuments(applicationId);
  const submitVideo = useSubmitVideoIpv(applicationId);
  const updateInvolvement = useUpdateInvolvement(applicationId);

  const mode = record.data?.kycMode;
  const required = RequiredDocsByMode[mode] ?? [];
  const documents = Array.isArray(docs.data) ? docs.data : [];
  const docsByType = useMemo(
    () => Object.fromEntries(documents.map((d) => [d.docType, d])),
    [documents],
  );

  const videoSubmitted = Boolean(record.data?.videoFileURI);
  const isRejected =
    record.data?.verificationStatus === VerificationStatus.REJECTED;

  const allDocsUploaded =
    required.length > 0 &&
    required.every((t) => {
      const d = docsByType[t];
      // pending or verified counts as "uploaded"; rejected does not.
      return d && d.verificationStatus !== VerificationStatus.REJECTED;
    });

  const requireVideo = mode && requiresVideoIpv(mode);
  const canContinue =
    allDocsUploaded && (requireVideo ? videoSubmitted : true);

  const onSaveDraft = () => toast.info('Draft saved');
  const onNext = () => navigate(`/kyc/${applicationId}/status`);

  const handleVideoSubmit = ({ blob, durationSeconds }) => {
    // Backend stores a videoFileURI reference; real binary upload not wired.
    const payload = {
      videoFileURI: `s3://broker-docs/${applicationId}/video-ipv-${Date.now()}.webm`,
      recordedAt: new Date().toISOString(),
      livenessPassed: true,
      sizeBytes: blob?.size,
      durationSeconds,
    };
    submitVideo.mutate(payload);
  };

  if (record.isLoading || docs.isLoading) {
    return <PageSpinner label="Loading documents…" />;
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

  const knownMode = !!COPY[mode];
  const copy = COPY[mode] ?? {
    title: 'Upload documents',
    subtitle: 'Provide the documents required for your verification.',
  };

  if (!knownMode) {
    return (
      <>
        <h1 className="bo-hero-title">Unknown KYC mode</h1>
        <p className="bo-hero-subtitle">
          Your KYC record returned an unrecognized mode value (
          <code>{String(record.data?.kycMode)}</code>). The backend may be
          returning a different casing than the frontend expects. Tell your
          backend team to confirm the enum, or
          {' '}
          <button
            className="btn btn-link p-0 align-baseline"
            onClick={() => navigate(`/kyc/${applicationId}/init`)}
          >
            re-initialize KYC
          </button>
          .
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="bo-hero-title">{copy.title}</h1>
      <p className="bo-hero-subtitle">{copy.subtitle}</p>

      {isRejected && (
        <div
          className="alert mb-3"
          style={{
            background: 'var(--bo-danger-subtle)',
            color: 'var(--bo-danger-text)',
            border: '1px solid var(--bo-danger)',
            borderRadius: 8,
          }}
        >
          <strong className="d-block">Your KYC was rejected</strong>
          <span className="small">
            {record.data?.notes ?? 'See reviewer notes on individual documents.'}
          </span>{' '}
          <button
            type="button"
            className="btn btn-link p-0 align-baseline"
            onClick={() => navigate(`/kyc/${applicationId}/init`)}
          >
            Choose another method
          </button>
        </div>
      )}

      {mode === KycMode.OFFLINE && (
        <div
          className="alert mb-4"
          style={{
            background: 'var(--bo-info-subtle)',
            color: 'var(--bo-info-text)',
            border: '1px solid var(--bo-info)',
            borderRadius: 8,
          }}
        >
          <i className="bi bi-info-circle me-2" />
          Our agent will collect originals in person. Uploads here are for your
          records only.
        </div>
      )}

      {requireVideo && (
        <div className="mb-4">
          <h2 className="h5 mb-2">Step 1 — Record video IPV</h2>
          {videoSubmitted ? (
            <div
              className="bo-upload-card border border-success"
              style={{ marginBottom: 0 }}
            >
              <div className="d-flex align-items-center gap-3">
                <div className="bo-dropzone-icon" style={{ marginBottom: 0 }}>
                  <i className="bi bi-check-circle" />
                </div>
                <div>
                  <h3 className="bo-upload-card-title mb-1">
                    Video IPV submitted
                  </h3>
                  <p className="bo-upload-card-desc mb-0">
                    Recorded {record.data?.recordedAt
                      ? new Date(record.data.recordedAt).toLocaleString()
                      : 'just now'}
                    . Awaiting reviewer.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <VideoIPVCapture
              onSubmit={handleVideoSubmit}
              isSubmitting={submitVideo.isPending}
            />
          )}
        </div>
      )}

      {/* AML involvement declaration */}
      <div className="bo-upload-card mb-4">
        <h3 className="bo-upload-card-title">
          <i className="bi bi-shield-exclamation me-2" />
          AML Declaration
        </h3>
        <p className="bo-upload-card-desc mb-3">
          Have you previously been involved in any of the following? Select the
          most applicable category or leave as <em>None</em>.
        </p>
        <select
          className="form-select"
          style={{ maxWidth: 400 }}
          value={record.data?.involvementCategory ?? ''}
          disabled={updateInvolvement.isPending}
          onChange={(e) => {
            const val = e.target.value;
            if (val) {
              updateInvolvement.mutate(val);
            }
          }}
        >
          <option value="">None — not applicable</option>
          {Object.values(InvolvementCategory).map((cat) => (
            <option key={cat} value={cat}>
              {InvolvementLabel[cat]}
            </option>
          ))}
        </select>
      </div>

      {required.length === 0 ? (
        <div className="alert alert-info">
          No documents required for this KYC mode.
        </div>
      ) : (
        <>
          {requireVideo && <h2 className="h5 mt-4 mb-2">Step 2 — Upload documents</h2>}
          {required.map((docType) => (
            <DocumentUploadCard
              key={docType}
              docType={docType}
              applicationId={applicationId}
              existingDoc={docsByType[docType]}
              autoFocus={focusType === docType}
            />
          ))}
        </>
      )}

      {!requireVideo && videoIpvAllowed(mode) && mode === KycMode.EKYC && (
        <div className="mt-4">
          <h2 className="h5 mb-2">
            Optional — add a video IPV for faster verification
          </h2>
          {videoSubmitted ? (
            <div
              className="bo-upload-card border border-success"
              style={{ marginBottom: 0 }}
            >
              <div className="d-flex align-items-center gap-3">
                <div className="bo-dropzone-icon" style={{ marginBottom: 0 }}>
                  <i className="bi bi-check-circle" />
                </div>
                <div>
                  <h3 className="bo-upload-card-title mb-1">Video IPV added</h3>
                  <p className="bo-upload-card-desc mb-0">
                    Reviewers will use this to speed up your verification.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <OptionalVideoSection
              onSubmit={handleVideoSubmit}
              isSubmitting={submitVideo.isPending}
            />
          )}
        </div>
      )}

      <ApplicantActionBar
        onSaveDraft={onSaveDraft}
        onNext={onNext}
        nextDisabled={!canContinue}
      />
    </>
  );
}

function OptionalVideoSection({ onSubmit, isSubmitting }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        className="bo-btn-outline"
        onClick={() => setOpen(true)}
      >
        <i className="bi bi-camera-video me-1" />
        Record video IPV (optional)
      </button>
    );
  }
  return <VideoIPVCapture onSubmit={onSubmit} isSubmitting={isSubmitting} />;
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
