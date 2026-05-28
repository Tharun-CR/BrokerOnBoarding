import axios from './axios';

export const createSegmentActivation = (payload) =>
  axios.post('/api/segment-activations', payload).then((r) => r.data);

export const activateAllSegments = (applicationId) =>
  axios
    .post(`/api/segment-activations/application/${applicationId}/activate-all`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getSegmentsByApplication = (applicationId) =>
  axios
    .get(`/api/segment-activations/application/${applicationId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getActiveSegments = (applicationId) =>
  axios
    .get(`/api/segment-activations/application/${applicationId}/active`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const deactivateSegment = (applicationId, segment) =>
  axios
    .put(`/api/segment-activations/application/${applicationId}/deactivate/${segment}`)
    .then((r) => r.data);

export const deleteSegment = (segmentId) =>
  axios.delete(`/api/segment-activations/${segmentId}`).then((r) => r.data);
