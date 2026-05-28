import axios from './axios';

export const submitRiskAssessment = (applicationId, questionnaireJson) =>
  axios
    .post(`/api/v1/applications/${applicationId}/risk-profile`, {
      questionnaireJson,
    })
    .then((r) => r.data);

export const updateRiskAssessment = (applicationId, questionnaireJson) =>
  axios
    .put(`/api/v1/applications/${applicationId}/risk-profile`, {
      questionnaireJson,
    })
    .then((r) => r.data);

export const getRiskProfile = (applicationId) =>
  axios
    .get(`/api/v1/applications/${applicationId}/risk-profile`)
    .then((r) => r.data);

export const getProductPermissions = (applicationId) =>
  axios
    .get(`/api/v1/applications/${applicationId}/permissions`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getPermissionsByStatus = (applicationId, status) =>
  axios
    .get(`/api/v1/applications/${applicationId}/permissions/permissionStatus`, {
      params: { status },
    })
    .then((r) => (Array.isArray(r.data) ? r.data : []));
