import axios from './axios';

export const createReviewTask = (payload) =>
  axios.post('/api/review-tasks', payload).then((r) => r.data);

export const getReviewTask = (taskId) =>
  axios.get(`/api/review-tasks/${taskId}`).then((r) => r.data);

export const getReviewTasksByApplication = (applicationId) =>
  axios
    .get(`/api/review-tasks/application/${applicationId}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getReviewTasksByApplicationAndStatus = (applicationId, status) =>
  axios
    .get(`/api/review-tasks/application/${applicationId}/status/${status}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getReviewTasksByAssignee = (assignedTo) =>
  axios
    .get(`/api/review-tasks/assigned/${assignedTo}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getReviewTasksByStatus = (status) =>
  axios
    .get(`/api/review-tasks/status/${status}`)
    .then((r) => (Array.isArray(r.data) ? r.data : []));

export const getAllReviewTasks = () =>
  axios.get('/api/review-tasks').then((r) =>
    Array.isArray(r.data) ? r.data : [],
  );

export const updateReviewTask = (taskId, payload) =>
  axios.put(`/api/review-tasks/${taskId}`, payload).then((r) => r.data);

export const completeReviewTask = (taskId) =>
  axios.post(`/api/review-tasks/${taskId}/complete`).then((r) => r.data);

export const deleteReviewTask = (taskId) =>
  axios.delete(`/api/review-tasks/${taskId}`).then((r) => r.data);
