import axios from './axios';

// applicantType is @RequestParam, body is the prospect DTO.
export const createProspect = (payload, applicantType) =>
  axios
    .post('/api/intake/prospect', payload, { params: { applicantType } })
    .then((r) => r.data);
