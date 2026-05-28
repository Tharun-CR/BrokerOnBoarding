import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

// Polls every 30s while a userId is available. The backend only returns
// the UNREAD set, so the response IS the unread list — no client-side
// filtering needed.
export const useUserNotifications = (userId) =>
  useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => getUserNotifications(userId),
    enabled: !!userId,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

// Backwards-compatible alias for any earlier callsite.
export const useNotifications = useUserNotifications;

export const useMarkNotificationRead = (userId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notificationId) => markNotificationRead(notificationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications', userId] });
    },
    onError: (err) =>
      toast.error(apiMessage(err, 'Could not mark notification as read')),
  });
};

export const useMarkAllNotificationsRead = (userId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => markAllNotificationsRead(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications', userId] });
      toast.success('All caught up');
    },
    onError: (err) =>
      toast.error(apiMessage(err, 'Could not clear notifications')),
  });
};
