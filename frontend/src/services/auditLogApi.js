import axios from './axios';

const BASE = '/api/audit';

const asList = (data) => (Array.isArray(data) ? data : []);

export const listAuditLogs = () => axios.get(BASE).then((r) => asList(r.data));

export const getAuditLogsByUser = (userId) =>
  axios.get(`${BASE}/user/${userId}`).then((r) => asList(r.data));

export const getAuditLogsByAction = (action) =>
  axios
    .get(`${BASE}/action/${encodeURIComponent(action)}`)
    .then((r) => asList(r.data));

export const getAuditLogsByResource = (resource) =>
  axios
    .get(`${BASE}/resource/${encodeURIComponent(resource)}`)
    .then((r) => asList(r.data));

export const getAuditLogsByDateRange = (from, to) =>
  axios
    .get(`${BASE}/date-range`, { params: { from, to } })
    .then((r) => asList(r.data));
