import axios from './axios';
import { normalizeApplicationStatus } from '../utils/applicationStatus';
import { normalizeApplicantType } from '../utils/applicantType';

const normalize = (app) => {
  if (!app || typeof app !== 'object') return app;
  return {
    ...app,
    statusApplication:
      normalizeApplicationStatus(app.statusApplication) ?? app.statusApplication,
    applicantType:
      normalizeApplicantType(app.applicantType) ?? app.applicantType,
  };
};

const normalizeList = (list) =>
  (Array.isArray(list) ? list : []).map(normalize);

export const getAllApplications = () =>
  axios.get('/api/applications').then((r) => normalizeList(r.data));

export const getApplication = (applicationId) =>
  axios.get(`/api/applications/${applicationId}`).then((r) => normalize(r.data));

export const getApplicationsByProspect = (prospectId) =>
  axios
    .get(`/api/applications/prospect/${prospectId}`)
    .then((r) => normalizeList(r.data));

export const getApplicationsByStatus = (status) =>
  axios
    .get(`/api/applications/status/${status}`)
    .then((r) => normalizeList(r.data));

export const queryApplications = ({ applicantType, statusApplication }) =>
  axios
    .get('/api/applications/query', {
      params: { applicantType, statusApplication },
    })
    .then((r) => normalizeList(r.data));

// Backend reads Map<String, String> body with key "status".
export const updateApplicationStatus = (applicationId, status) =>
  axios
    .put(`/api/applications/${applicationId}/status`, { status })
    .then((r) => normalize(r.data));
