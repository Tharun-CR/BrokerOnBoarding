import { useEffect, useState } from 'react';
import { useSimulateOcr } from '../../hooks/useKycRecord';

export default function OcrPreviewModal({ documentId, open, onClose }) {
  const [fields, setFields] = useState(null);
  const ocr = useSimulateOcr();

  useEffect(() => {
    if (open && documentId) {
      setFields(null);
      ocr.mutate(documentId, {
        onSuccess: (data) => setFields(data ?? {}),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, documentId]);

  if (!open) return null;

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                <i className="bi bi-file-earmark-text me-2" />
                OCR Preview
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
              />
            </div>
            <div className="modal-body">
              {ocr.isPending && (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Running OCR…</span>
                  </div>
                  <p className="mt-2 text-muted">Extracting fields…</p>
                </div>
              )}
              {!ocr.isPending && fields && (
                <dl className="row mb-0">
                  {Object.entries(fields).map(([key, value]) => (
                    <div className="row mb-2" key={key}>
                      <dt className="col-sm-4 text-muted">{key}</dt>
                      <dd className="col-sm-8 mb-0">{String(value)}</dd>
                    </div>
                  ))}
                  {Object.keys(fields).length === 0 && (
                    <p className="text-muted mb-0">No fields extracted.</p>
                  )}
                </dl>
              )}
              {!ocr.isPending && !fields && ocr.isError && (
                <p className="text-danger mb-0">OCR failed. Try again.</p>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
