import axios from './axios';

export const createApproval = (applicationId, payload) =>
  axios
    .post(`/api/applications/${applicationId}/approvals`, payload)
    .then((r) => r.data);

export const listApprovals = (applicationId) =>
  axios
    .get(`/api/applications/${applicationId}/approvals`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getApproval = (applicationId, approvalId) =>
  axios
    .get(`/api/applications/${applicationId}/approvals/${approvalId}`)
    .then((r) => r.data);

export const updateApproval = (applicationId, approvalId, payload) =>
  axios
    .put(`/api/applications/${applicationId}/approvals/${approvalId}`, payload)
    .then((r) => r.data);

export const deleteApproval = (applicationId, approvalId) =>
  axios
    .delete(`/api/applications/${applicationId}/approvals/${approvalId}`)
    .then((r) => r.data);
