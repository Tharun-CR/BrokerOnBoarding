import axios from './axios';

export const createDepositoryRef = (applicationId) =>
  axios
    .post('/api/v1/depository-refs', { applicationId })
    .then((r) => r.data);

export const getDepositoryRef = (id) =>
  axios.get(`/api/v1/depository-refs/${id}`).then((r) => r.data);

export const getDepositoryRefsByApplication = (applicationId) =>
  axios
    .get(`/api/v1/depository-refs/application/${applicationId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const updateDepositoryStatus = (id, { status, dpId, boId }) =>
  axios
    .patch(`/api/v1/depository-refs/${id}/status`, {
      status,
      ...(dpId ? { dpId } : {}),
      ...(boId ? { boId } : {}),
    })
    .then((r) => r.data);

export const deleteDepositoryRef = (id) =>
  axios.delete(`/api/v1/depository-refs/${id}`).then((r) => r.data);

export const createBackOfficeExport = ({ applicationId, payloadJSON }) =>
  axios
    .post('/api/v1/backoffice-exports', { applicationId, payloadJSON })
    .then((r) => r.data);

export const getBackOfficeExportsByApplication = (applicationId) =>
  axios
    .get(`/api/v1/backoffice-exports/application/${applicationId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));
