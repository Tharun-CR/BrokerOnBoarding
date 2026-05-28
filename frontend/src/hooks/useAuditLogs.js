import { useQuery } from '@tanstack/react-query';

import {
  listAuditLogs,
  getAuditLogsByUser,
  getAuditLogsByAction,
  getAuditLogsByResource,
  getAuditLogsByDateRange,
} from '../services/auditLogApi';

const KEY = ['auditLogs'];

export const useAuditLogs = () =>
  useQuery({
    queryKey: [...KEY, 'all'],
    queryFn: listAuditLogs,
  });

export const useAuditLogsByUser = (userId) =>
  useQuery({
    queryKey: [...KEY, 'user', userId],
    queryFn: () => getAuditLogsByUser(userId),
    enabled: !!userId,
  });

export const useAuditLogsByAction = (action) =>
  useQuery({
    queryKey: [...KEY, 'action', action],
    queryFn: () => getAuditLogsByAction(action),
    enabled: !!action,
  });

export const useAuditLogsByResource = (resource) =>
  useQuery({
    queryKey: [...KEY, 'resource', resource],
    queryFn: () => getAuditLogsByResource(resource),
    enabled: !!resource,
  });

export const useAuditLogsByDateRange = (from, to, enabled = false) =>
  useQuery({
    queryKey: [...KEY, 'date-range', from, to],
    queryFn: () => getAuditLogsByDateRange(from, to),
    enabled: enabled && !!from && !!to,
  });
