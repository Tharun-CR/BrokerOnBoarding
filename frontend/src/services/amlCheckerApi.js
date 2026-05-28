import axios from './axios';

export const screenApplicant = (applicationId) =>
  axios.get(`/api/aml/checker/screen/${applicationId}`).then((r) => r.data);

export const recordAmlDecision = (applicationId, { decision, matchId }) =>
  axios
    .post(`/api/aml/checker/screen/${applicationId}/decision`, { decision, matchId })
    .then((r) => r.data);

export const updateInvolvement = (applicationId, involvementCategory) =>
  axios
    .patch(`/api/kyc/${applicationId}/involvement`, null, {
      params: { involvementCategory },
    })
    .then((r) => r.data);
