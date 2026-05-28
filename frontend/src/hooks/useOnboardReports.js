import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  createReport,
  deleteReport,
  generateReport,
  getAllReports,
  getDropOffSummary,
  getFunnelSummary,
  getReportById,
  getReportsByDateRange,
  getReportsByScopeType,
  getReportsByScopeTypeAndValue,
  getReportsByStatus,
  getTATSummary,
  publishReport,
  updateReport,
} from '../services/onboardReportApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

const REPORTS = ['onboardReports'];

export const useOnboardReports = () =>
  useQuery({
    queryKey: [...REPORTS, 'all'],
    queryFn: getAllReports,
  });

export const useOnboardReport = (id) =>
  useQuery({
    queryKey: [...REPORTS, 'detail', id],
    queryFn: () => getReportById(id),
    enabled: !!id,
  });

export const useOnboardReportsByScopeType = (scopeType) =>
  useQuery({
    queryKey: [...REPORTS, 'scope', scopeType],
    queryFn: () => getReportsByScopeType(scopeType),
    enabled: !!scopeType,
  });

export const useOnboardReportsByScopeTypeAndValue = (scopeType, scopeValue) =>
  useQuery({
    queryKey: [...REPORTS, 'scope', scopeType, scopeValue],
    queryFn: () => getReportsByScopeTypeAndValue(scopeType, scopeValue),
    enabled: !!scopeType && !!scopeValue,
  });

export const useOnboardReportsByStatus = (status) =>
  useQuery({
    queryKey: [...REPORTS, 'status', status],
    queryFn: () => getReportsByStatus(status),
    enabled: !!status,
  });

export const useOnboardReportsByDateRange = (from, to, enabled = false) =>
  useQuery({
    queryKey: [...REPORTS, 'date-range', from, to],
    queryFn: () => getReportsByDateRange(from, to),
    enabled: enabled && !!from && !!to,
  });

export const useFunnelSummary = (scopeType) =>
  useQuery({
    queryKey: [...REPORTS, 'analytics', 'funnel', scopeType],
    queryFn: () => getFunnelSummary(scopeType),
    enabled: !!scopeType,
  });

export const useTATSummary = (scopeValue, enabled = false) =>
  useQuery({
    queryKey: [...REPORTS, 'analytics', 'tat', scopeValue],
    queryFn: () => getTATSummary(scopeValue),
    enabled: enabled && !!scopeValue,
  });

export const useDropOffSummary = () =>
  useQuery({
    queryKey: [...REPORTS, 'analytics', 'dropoffs'],
    queryFn: getDropOffSummary,
  });

export const useCreateOnboardReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: REPORTS });
      toast.success('Report created');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to create report')),
  });
};

export const useGenerateOnboardReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: generateReport,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: REPORTS });
      toast.success('Report generated from live data');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to generate report')),
  });
};

export const useUpdateOnboardReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateReport(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: REPORTS });
      toast.success('Report updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update report')),
  });
};

export const usePublishOnboardReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: publishReport,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: REPORTS });
      toast.success('Report published');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to publish report')),
  });
};

export const useDeleteOnboardReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteReport,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: REPORTS });
      toast.success('Report deleted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to delete report')),
  });
};
