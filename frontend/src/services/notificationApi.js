import axios from './axios';
import { normalizeNotification } from '../utils/notification';

// Backend GET /api/notifications/user/{userId} returns UNREAD entries
// (newest first). The entity columns are PascalCase, so each row goes
// through normalizeNotification to land in camelCase.
export const getUserNotifications = (userId) =>
  axios
    .get(`/api/notifications/user/${userId}`)
    .then((r) =>
      (Array.isArray(r.data) ? r.data : []).map(normalizeNotification),
    );

export const markNotificationRead = (notificationId) =>
  axios
    .patch(`/api/notifications/${notificationId}/read`)
    .then((r) => normalizeNotification(r.data));

export const markAllNotificationsRead = (userId) =>
  axios
    .patch(`/api/notifications/user/${userId}/read-all`)
    .then((r) => r.data);
