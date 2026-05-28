import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  getProductPermissions,
  getRiskProfile,
  submitRiskAssessment,
  updateRiskAssessment,
} from '../services/riskApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useRiskProfile = (applicationId) =>
  useQuery({
    queryKey: ['risk', applicationId],
    queryFn: () => getRiskProfile(applicationId),
    enabled: !!applicationId,
    retry: false,
  });

export const useProductPermissions = (applicationId) =>
  useQuery({
    queryKey: ['permissions', applicationId],
    queryFn: () => getProductPermissions(applicationId),
    enabled: !!applicationId,
  });

export const useSubmitRiskAssessment = (applicationId, { isUpdate = false } = {}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (questionnaireJson) =>
      isUpdate
        ? updateRiskAssessment(applicationId, questionnaireJson)
        : submitRiskAssessment(applicationId, questionnaireJson),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['risk', applicationId] });
      qc.invalidateQueries({ queryKey: ['permissions', applicationId] });
      toast.success('Risk profile saved');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to save risk profile')),
  });
};
