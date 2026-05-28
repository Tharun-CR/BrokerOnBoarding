import axios from './axios';

// Backend reads docType + file via @RequestParam from multipart/form-data.
export const uploadDocument = (applicationId, { docType, file }) => {
  const form = new FormData();
  form.append('docType', docType);
  form.append('file', file);
  return axios
    .post(`/api/kyc/documents/${applicationId}/upload`, form)
    .then((r) => r.data);
};

export const getDocuments = (applicationId) =>
  axios.get(`/api/kyc/documents/${applicationId}`).then((r) => r.data);

export const getDocumentsByType = (applicationId, docType) =>
  axios
    .get(`/api/kyc/documents/${applicationId}/type`, { params: { docType } })
    .then((r) => r.data);

export const getDocumentsByStatus = (status) =>
  axios
    .get(`/api/kyc/documents/status`, { params: { status } })
    .then((r) => r.data);

export const updateDocumentStatus = (documentId, verificationStatus, notes) =>
  axios
    .put(`/api/kyc/documents/${documentId}/status`, null, {
      params: {
        verificationStatus,
        ...(notes ? { notes } : {}),
      },
    })
    .then((r) => r.data);

// Streams the raw uploaded file. Returns a Blob whose `type` reflects the
// server-supplied Content-Type so callers can <img>/<iframe> it via
// URL.createObjectURL.
export const getDocumentFile = (documentId) =>
  axios
    .get(`/api/kyc/documents/file/${documentId}`, { responseType: 'blob' })
    .then((r) => r.data);
