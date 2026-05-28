import { DocTypeLabel } from '../../utils/docType';
import VerificationStatusPill from './VerificationStatusPill';

export default function DocumentList({ documents = [], onSelect, selectedId }) {
  if (documents.length === 0) {
    return (
      <div className="text-center py-4 text-muted">
        <i className="bi bi-inbox fs-3 d-block mb-2" />
        No documents uploaded yet.
      </div>
    );
  }

  return (
    <ul className="list-group">
      {documents.map((doc) => {
        const id = doc.documentId ?? doc.id;
        const active = id === selectedId;
        return (
          <li
            key={id}
            className={`list-group-item d-flex justify-content-between align-items-center ${
              onSelect ? 'list-group-item-action' : ''
            } ${active ? 'active' : ''}`}
            onClick={onSelect ? () => onSelect(doc) : undefined}
            style={onSelect ? { cursor: 'pointer' } : undefined}
          >
            <div>
              <div className="fw-semibold">
                {DocTypeLabel[doc.docType] ?? doc.docType}
              </div>
              <small className={active ? 'text-white-50' : 'text-muted'}>
                {doc.fileName ?? '—'}
              </small>
            </div>
            <VerificationStatusPill status={doc.verificationStatus} />
          </li>
        );
      })}
    </ul>
  );
}
