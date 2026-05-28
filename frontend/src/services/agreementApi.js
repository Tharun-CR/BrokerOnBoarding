import axios from './axios';

export const createAgreement = ({ applicationId, agreementType, version }) =>
  axios
    .post('/api/agreements', { applicationId, agreementType, version })
    .then((r) => r.data);

export const getAgreement = (agreementId) =>
  axios.get(`/api/agreements/${agreementId}`).then((r) => r.data);

export const getAgreementsByApplication = (applicationId) =>
  axios
    .get(`/api/agreements/application/${applicationId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const setConsent = (agreementId, { consentFlag, consentDate }) =>
  axios
    .put(`/api/agreements/${agreementId}/consent`, {
      consentFlag,
      ...(consentDate ? { consentDate } : {}),
    })
    .then((r) => r.data);

export const updateESign = (agreementId, { eSignStatus, eSignRef }) =>
  axios
    .put(`/api/agreements/${agreementId}/esign`, {
      eSignStatus,
      ...(eSignRef ? { eSignRef } : {}),
    })
    .then((r) => r.data);

export const deleteAgreement = (agreementId) =>
  axios.delete(`/api/agreements/${agreementId}`).then((r) => r.data);

export const deleteAgreementsByApplication = (applicationId) =>
  axios
    .delete(`/api/agreements/application/${applicationId}`)
    .then((r) => r.data);

export const deleteAgreementsByApplicationAndType = (applicationId, agreementType) =>
  axios
    .delete(`/api/agreements/application/${applicationId}/type/${agreementType}`)
    .then((r) => r.data);
