import axios from './axios';
import { normalizeKycMode } from '../utils/kycMode';

const normalizeRecord = (rec) => {
  if (!rec || typeof rec !== 'object') return rec;
  if (!rec.kycMode) return rec;
  const normalized = normalizeKycMode(rec.kycMode);
  // Preserve the raw value for debugging if normalization failed.
  return normalized ? { ...rec, kycMode: normalized } : rec;
};

// Backend reads kycMode via @RequestParam, not @RequestBody — send as query param.
export const initKyc = (applicationId, { kycMode }) =>
  axios
    .post(`/api/kyc/${applicationId}/init`, null, { params: { kycMode } })
    .then((r) => normalizeRecord(r.data));

export const getKycRecord = (applicationId) =>
  axios
    .get(`/api/kyc/${applicationId}`)
    .then((r) => normalizeRecord(r.data));

export const getKycByStatus = (status) =>
  axios.get(`/api/kyc/status/${status}`).then((r) => {
    const list = Array.isArray(r.data) ? r.data : [];
    return list.map(normalizeRecord);
  });

// Backend expects a JSON body with keys `status` (KYC verification status)
// and optional `notes` — NOT query params. Response is just a confirmation
// message; callers should refetch the KYC record to see the new state.
export const updateKycStatus = (applicationId, { verificationStatus, notes }) =>
  axios
    .put(`/api/kyc/${applicationId}/status`, {
      status: verificationStatus,
      ...(notes ? { notes } : {}),
    })
    .then((r) => r.data);

// Backend reads videoFileURI / recordedAt / livenessPassed via @RequestParam.
export const submitVideoIpv = (applicationId, payload) =>
  axios
    .post(`/api/kyc/${applicationId}/video-ipv`, null, { params: payload })
    .then((r) => normalizeRecord(r.data));

// Backend reads documentId via @RequestParam, loads the file, calls OpenRouter,
// and returns { message, docType, data }.
export const simulateOcr = (documentId) =>
  axios
    .post(`/api/kyc/simulate-ocr`, null, { params: { documentId } })
    .then((r) => r.data?.data ?? {});
