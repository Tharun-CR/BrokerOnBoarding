import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { getDocumentFile } from '../../services/documentApi';

// Fetches the document file as an authenticated blob and renders an inline
// preview. Image MIME types render as <img>; PDFs render as <iframe>; other
// types fall back to a download link. Object URLs are revoked on unmount.
export default function DocumentPreview({ documentId, fileName, height = 320 }) {
  const { data: blob, isLoading, isError, error } = useQuery({
    queryKey: ['document-file', documentId],
    queryFn: () => getDocumentFile(documentId),
    enabled: !!documentId,
    staleTime: Infinity,
    gcTime: 5 * 60_000,
  });

  const objectUrl = useMemo(
    () => (blob ? URL.createObjectURL(blob) : null),
    [blob],
  );

  useEffect(() => {
    if (!objectUrl) return undefined;
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  const wrapperStyle = {
    minHeight: height,
    background: 'var(--bo-bg-surface-2)',
    border: '1px solid var(--bo-border-subtle)',
  };

  if (isLoading) {
    return (
      <div
        className="rounded mt-3 mb-3 d-flex align-items-center justify-content-center"
        style={wrapperStyle}
      >
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (isError) {
    const status = error?.response?.status;
    const msg =
      status === 404
        ? 'File not found on server'
        : status === 401
          ? 'Not authenticated — please sign in again'
          : status
            ? `Server returned ${status}`
            : 'Could not load preview (network error?)';
    return (
      <div
        className="rounded mt-3 mb-3 d-flex flex-column align-items-center justify-content-center text-muted small p-3"
        style={wrapperStyle}
      >
        <i className="bi bi-exclamation-triangle fs-4 mb-2" />
        <span>{msg}</span>
        <code className="text-muted mt-1" style={{ fontSize: 11 }}>
          GET /api/kyc/documents/file/{documentId}
        </code>
      </div>
    );
  }

  if (!blob || !objectUrl) return null;

  const type = blob.type || 'application/octet-stream';
  const isImage = type.startsWith('image/');
  const isPdf = type === 'application/pdf';

  if (isImage) {
    return (
      <div
        className="rounded mt-3 mb-3 d-flex align-items-center justify-content-center overflow-hidden"
        style={wrapperStyle}
      >
        <img
          src={objectUrl}
          alt={fileName ?? 'Uploaded document'}
          style={{
            maxWidth: '100%',
            maxHeight: height,
            objectFit: 'contain',
          }}
        />
      </div>
    );
  }

  if (isPdf) {
    return (
      <iframe
        title={fileName ?? 'Document preview'}
        src={objectUrl}
        className="rounded mt-3 mb-3"
        style={{ width: '100%', height, border: '1px solid var(--bo-border-subtle)' }}
      />
    );
  }

  return (
    <div
      className="rounded mt-3 mb-3 d-flex flex-column align-items-center justify-content-center text-muted small p-3"
      style={wrapperStyle}
    >
      <i className="bi bi-file-earmark fs-3 mb-2" />
      <span className="mb-2">
        Inline preview not supported for {type}.
      </span>
      <a
        href={objectUrl}
        download={fileName ?? `document-${documentId}`}
        className="btn btn-sm btn-outline-primary"
      >
        <i className="bi bi-download me-1" />
        Download to view
      </a>
    </div>
  );
}
