import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  recordAmlDecision,
  screenApplicant,
  updateInvolvement,
} from '../services/amlCheckerApi';

const apiMessage = (err, fallback) =>
  err?.response?.data?.message ?? err?.message ?? fallback;

export const useAmlScreening = (applicationId, { enabled = false } = {}) =>
  useQuery({
    queryKey: ['aml-screening', applicationId],
    queryFn: () => screenApplicant(applicationId),
    enabled: !!applicationId && enabled,
    staleTime: 0,
  });

export const useRecordAmlDecision = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => recordAmlDecision(applicationId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['aml-screening', applicationId] });
      qc.invalidateQueries({ queryKey: ['aml-checks', applicationId] });
      qc.invalidateQueries({ queryKey: ['aml'] });
      toast.success('AML decision recorded');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to record AML decision')),
  });
};

export const useUpdateInvolvement = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (involvementCategory) =>
      updateInvolvement(applicationId, involvementCategory),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['kyc', applicationId] });
      toast.success('Involvement saved');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to save involvement')),
  });
};
