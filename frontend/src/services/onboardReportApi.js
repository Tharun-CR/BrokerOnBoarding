import axios from './axios';
import {
  normalizeDropOffStage,
  normalizeReportStatus,
  normalizeScopeType,
} from '../utils/onboardReport';

const BASE = '/api/v1/reports';

const normalizeReport = (r) => {
  if (!r || typeof r !== 'object') return r;
  return {
    ...r,
    scopeType: normalizeScopeType(r.scopeType) ?? r.scopeType,
    reportStatus: normalizeReportStatus(r.reportStatus) ?? r.reportStatus,
    dropOffStage: normalizeDropOffStage(r.dropOffStage) ?? r.dropOffStage,
  };
};

const normalizeList = (list) =>
  (Array.isArray(list) ? list : []).map(normalizeReport);

export const createReport = (payload) =>
  axios.post(BASE, payload).then((r) => normalizeReport(r.data));

export const generateReport = ({ scopeType, scopeValue, generatedBy }) =>
  axios
    .post(`${BASE}/generate`, null, {
      params: { scopeType, scopeValue, generatedBy },
    })
    .then((r) => normalizeReport(r.data));

export const getAllReports = () =>
  axios.get(BASE).then((r) => normalizeList(r.data));

export const getReportById = (id) =>
  axios.get(`${BASE}/${id}`).then((r) => normalizeReport(r.data));

export const getReportsByScopeType = (scopeType) =>
  axios.get(`${BASE}/scope/${scopeType}`).then((r) => normalizeList(r.data));

export const getReportsByScopeTypeAndValue = (scopeType, scopeValue) =>
  axios
    .get(`${BASE}/scope/${scopeType}/${encodeURIComponent(scopeValue)}`)
    .then((r) => normalizeList(r.data));

export const getReportsByStatus = (status) =>
  axios.get(`${BASE}/status/${status}`).then((r) => normalizeList(r.data));

export const getReportsByDateRange = (from, to) =>
  axios
    .get(`${BASE}/date-range`, { params: { from, to } })
    .then((r) => normalizeList(r.data));

export const updateReport = (id, payload) =>
  axios.put(`${BASE}/${id}`, payload).then((r) => normalizeReport(r.data));

export const publishReport = (id) =>
  axios.patch(`${BASE}/${id}/publish`).then((r) => normalizeReport(r.data));

export const deleteReport = (id) =>
  axios.delete(`${BASE}/${id}`).then((r) => r.data);

export const getFunnelSummary = (scopeType) =>
  axios
    .get(`${BASE}/analytics/funnel`, { params: { scopeType } })
    .then((r) => r.data);

export const getTATSummary = (scopeValue) =>
  axios
    .get(`${BASE}/analytics/tat`, { params: { scopeValue } })
    .then((r) => r.data);

export const getDropOffSummary = () =>
  axios
    .get(`${BASE}/analytics/dropoffs`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));
