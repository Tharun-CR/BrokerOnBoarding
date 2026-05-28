import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
  getKycRecord,
  getKycByStatus,
  initKyc,
  updateKycStatus,
  submitVideoIpv,
  simulateOcr,
} from '../services/kycApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useKycRecord = (applicationId) =>
  useQuery({
    queryKey: ['kyc', applicationId],
    queryFn: () => getKycRecord(applicationId),
    enabled: !!applicationId,
  });

export const useKycByStatus = (status) =>
  useQuery({
    queryKey: ['kyc', 'status', status],
    queryFn: () => getKycByStatus(status),
    enabled: !!status,
  });

export const useInitKyc = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => initKyc(applicationId, payload),
    onSuccess: (data) => {
      qc.setQueryData(['kyc', applicationId], data);
      qc.invalidateQueries({ queryKey: ['kyc', applicationId] });
      toast.success('KYC initialized');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to initialize KYC')),
  });
};

export const useUpdateKycStatus = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => updateKycStatus(applicationId, payload),
    onSuccess: () => {
      // Endpoint only returns a confirmation message, so we refetch the
      // record (and any status-keyed lists) instead of seeding the cache.
      qc.invalidateQueries({ queryKey: ['kyc'] });
      toast.success('KYC status updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update KYC status')),
  });
};

export const useSubmitVideoIpv = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => submitVideoIpv(applicationId, payload),
    onSuccess: (data) => {
      qc.setQueryData(['kyc', applicationId], data);
      toast.success('Video IPV submitted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to submit Video IPV')),
  });
};

export const useSimulateOcr = () =>
  useMutation({
    mutationFn: (documentId) => simulateOcr(documentId),
    onError: (err) => toast.error(apiMessage(err, 'OCR failed')),
  });
