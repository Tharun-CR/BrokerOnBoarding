import axios from './axios';

export const submitProfile = (payload) =>
  axios.post('/api/profile/submit', payload).then((r) => r.data);

export const getProfile = (applicationId) =>
  axios.get(`/api/profile/${applicationId}`).then((r) => r.data);
