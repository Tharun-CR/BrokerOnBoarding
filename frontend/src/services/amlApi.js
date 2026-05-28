import axios from './axios';

export const createEscalation = (payload) =>
  axios.post('/api/aml/escalations', payload).then((r) => r.data);

export const getEscalation = (id) =>
  axios.get(`/api/aml/escalations/${id}`).then((r) => r.data);

export const listEscalations = () =>
  axios
    .get('/api/aml/escalations')
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getEscalationsByApplication = (applicationId) =>
  axios
    .get(`/api/aml/escalations/application/${applicationId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getEscalationsBySeverity = (severity) =>
  axios
    .get(`/api/aml/escalations/severity/${severity}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getEscalationsByAssignee = (userId) =>
  axios
    .get(`/api/aml/escalations/assigned/${userId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const updateEscalation = (id, payload) =>
  axios.put(`/api/aml/escalations/${id}`, payload).then((r) => r.data);

export const deleteEscalation = (id) =>
  axios.delete(`/api/aml/escalations/${id}`).then((r) => r.data);

export const decideEscalation = (id, decision) =>
  axios
    .post(`/api/aml/escalations/${id}/decision/${decision}`)
    .then((r) => r.data);
