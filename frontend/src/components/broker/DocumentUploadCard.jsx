import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import { DocTypeLabel } from '../../utils/docType';
import { VerificationStatus } from '../../utils/verificationStatus';
import { useUploadDocument } from '../../hooks/useDocuments';
import VerificationStatusPill from './VerificationStatusPill';
import OcrPreviewModal from './OcrPreviewModal';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const ACCEPTED_EXT_HINT = 'PDF, JPG, or PNG · max 5 MB';

const DOC_DESCRIPTIONS = {
  PAN: 'Please upload a clear image of your Permanent Account Number card.',
  AADHAAR: 'Upload a clear image or PDF of your Aadhaar (front and back).',
  IPV: 'In-Person Verification reference. Captured during the video step.',
  BANK_PROOF: 'Recent bank statement, cancelled cheque, or passbook front page.',
  INCOME_PROOF: 'Latest salary slip, ITR, or Form 16.',
  POA: 'Proof of address — utility bill, passport, or driving licence.',
  POI: 'Proof of identity — passport, voter ID, or driving licence.',
  AML_DOCUMENT: 'Upload a supporting document as requested by the compliance team (e.g. source of funds, explanation letter, or additional identity proof).',
};

const validateFile = (file) => {
  if (!file) return 'Select a file';
  if (file.size > MAX_BYTES) return 'File must be 5 MB or smaller';
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Only PDF, JPG, or PNG allowed';
  return null;
};

export default function DocumentUploadCard({
  docType,
  applicationId,
  existingDoc,
  showOcr = false,
  autoFocus = false,
}) {
  const [ocrOpen, setOcrOpen] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const inputRef = useRef(null);
  const cardRef = useRef(null);
  const upload = useUploadDocument(applicationId);

  const status = existingDoc?.verificationStatus ?? VerificationStatus.PENDING;
  const hasDoc = !!existingDoc?.documentId;
  const isRejected = status === VerificationStatus.REJECTED;
  const isVerified = status === VerificationStatus.VERIFIED;
  const label = DocTypeLabel[docType] ?? docType;
  const description = DOC_DESCRIPTIONS[docType] ?? `Upload your ${label}.`;
  const showDropzone = !hasDoc || replacing || isRejected;

  useEffect(() => {
    if (autoFocus && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      inputRef.current?.focus?.();
    }
  }, [autoFocus]);

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    const error = validateFile(file);
    if (error) {
      toast.error(error);
      e.target.value = '';
      return;
    }
    upload.mutate(
      { docType, file },
      {
        onSuccess: () => {
          setReplacing(false);
        },
        onSettled: () => {
          if (inputRef.current) inputRef.current.value = '';
        },
        onError: () => toast.error(`Upload failed for ${label}`),
      },
    );
  };

  const accentBorderClass = isVerified
    ? 'border border-success'
    : isRejected
      ? 'border border-danger'
      : '';

  return (
    <div
      ref={cardRef}
      className={`bo-upload-card ${accentBorderClass}`}
    >
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <h3 className="bo-upload-card-title">Upload {label}</h3>
          <p className="bo-upload-card-desc">{description}</p>
        </div>
        {hasDoc && <VerificationStatusPill status={status} />}
      </div>

      {hasDoc && isRejected && existingDoc?.notes && (
        <div className="alert py-2 px-3 mb-3" style={{
          background: 'var(--bo-danger-subtle)',
          color: 'var(--bo-danger-text)',
          border: '1px solid var(--bo-danger)',
          borderRadius: 6,
        }}>
          <strong className="d-block small">Verifier notes</strong>
          <span className="small">{existingDoc.notes}</span>
        </div>
      )}

      {hasDoc && !showDropzone ? (
        <div
          className="d-flex justify-content-between align-items-center bo-dropzone has-file"
          style={{ minHeight: 100 }}
        >
          <div className="d-flex align-items-center gap-3">
            <div className="bo-dropzone-icon" style={{ marginBottom: 0 }}>
              <i className="bi bi-file-earmark-check" />
            </div>
            <div className="text-start">
              <div className="fw-semibold">
                {existingDoc.fileName ??
                  existingDoc.fileUri?.split('/').pop() ??
                  'Uploaded'}
              </div>
              <div className="bo-dropzone-hint">{ACCEPTED_EXT_HINT}</div>
            </div>
          </div>
          <div className="d-flex gap-2">
            {showOcr && (
              <button
                type="button"
                className="bo-btn-outline"
                onClick={() => setOcrOpen(true)}
              >
                <i className="bi bi-magic" />
                Run OCR
              </button>
            )}
            {!isVerified && (
              <button
                type="button"
                className="bo-btn-outline"
                onClick={() => setReplacing(true)}
              >
                <i className="bi bi-arrow-repeat" />
                Replace
              </button>
            )}
          </div>
        </div>
      ) : (
        <label className="bo-dropzone" htmlFor={`upload-${docType}`}>
          <div className="bo-dropzone-icon">
            {upload.isPending ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <i className="bi bi-cloud-arrow-up" />
            )}
          </div>
          <div className="bo-dropzone-text">
            {upload.isPending ? (
              'Uploading…'
            ) : isRejected ? (
              <>
                <strong>Re-upload {label}</strong> after addressing notes
              </>
            ) : (
              <>
                <strong>Click to upload</strong> or drag and drop
              </>
            )}
          </div>
          <div className="bo-dropzone-hint">{ACCEPTED_EXT_HINT}</div>
          <input
            id={`upload-${docType}`}
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={onFileChange}
            disabled={upload.isPending}
          />
        </label>
      )}

      {showOcr && (
        <OcrPreviewModal
          documentId={existingDoc?.documentId}
          open={ocrOpen}
          onClose={() => setOcrOpen(false)}
        />
      )}
    </div>
  );
}
