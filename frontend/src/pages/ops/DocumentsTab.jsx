import { Link, useOutletContext } from 'react-router-dom';

import { useDocuments } from '../../hooks/useDocuments';
import DocumentList from '../../components/broker/DocumentList';

export default function DocumentsTab() {
  const { application, viewerRole } = useOutletContext();
  const { data, isLoading, isError } = useDocuments(application.applicationId);

  const isOps = viewerRole === 'OPS';
  const reviewLink = `/ops/kyc/${application.applicationId}/review`;
  const addressLink = `/ops/kyc/${application.applicationId}/address`;

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  const documents = Array.isArray(data) ? data : [];

  return (
    <div className="bo-upload-card">
      <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
        <div>
          <h3 className="bo-upload-card-title mb-1">Documents</h3>
          <p className="bo-upload-card-desc mb-0">
            {documents.length === 0
              ? 'No documents uploaded for this application yet.'
              : isOps
                ? `${documents.length} document${documents.length === 1 ? '' : 's'} on file. Verify or reject each one in the review queue.`
                : `${documents.length} document${documents.length === 1 ? '' : 's'} on file. Document verification is performed by Ops.`}
          </p>
        </div>
        {isOps && (
          <div className="d-flex gap-2 flex-wrap">
            <Link to={reviewLink} className="btn btn-sm btn-outline-primary">
              <i className="bi bi-clipboard-check me-1" />
              Open review queue
            </Link>
            <Link to={addressLink} className="btn btn-sm btn-outline-secondary">
              <i className="bi bi-geo-alt me-1" />
              Address check
            </Link>
          </div>
        )}
      </div>

      {isError ? (
        <div className="alert alert-secondary mb-0">
          Couldn&apos;t load documents for this application.
        </div>
      ) : (
        <DocumentList documents={documents} />
      )}
    </div>
  );
}
