import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  createEscalation,
  decideEscalation,
  deleteEscalation,
  getEscalation,
  getEscalationsByApplication,
  getEscalationsByAssignee,
  getEscalationsBySeverity,
  listEscalations,
  updateEscalation,
} from '../services/amlApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useEscalations = () =>
  useQuery({
    queryKey: ['aml', 'list'],
    queryFn: listEscalations,
  });

export const useEscalation = (id) =>
  useQuery({
    queryKey: ['aml', id],
    queryFn: () => getEscalation(id),
    enabled: !!id,
  });

export const useEscalationsBySeverity = (severity) =>
  useQuery({
    queryKey: ['aml', 'severity', severity],
    queryFn: () => getEscalationsBySeverity(severity),
    enabled: !!severity,
  });

export const useEscalationsByAssignee = (userId) =>
  useQuery({
    queryKey: ['aml', 'assigned', userId],
    queryFn: () => getEscalationsByAssignee(userId),
    enabled: !!userId,
  });

export const useEscalationsByApplication = (applicationId) =>
  useQuery({
    queryKey: ['aml', 'application', applicationId],
    queryFn: () => getEscalationsByApplication(applicationId),
    enabled: !!applicationId,
  });

export const useCreateEscalation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createEscalation,
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['aml'] });
      qc.invalidateQueries({
        queryKey: ['aml', 'application', vars.applicationId],
      });
      toast.success('Escalation raised');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to raise escalation')),
  });
};

export const useUpdateEscalation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateEscalation(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['aml'] });  // cache refresh
      toast.success('Escalation updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update escalation')),
  });
};

export const useDecideEscalation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision }) => decideEscalation(id, decision),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['aml'] });
      qc.invalidateQueries({ queryKey: ['application'] });
      toast.success('Decision recorded');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to record decision')),
  });
};

export const useDeleteEscalation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteEscalation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['aml'] });
      toast.success('Escalation deleted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to delete escalation')),
  });
};
