import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  createApproval,
  deleteApproval,
  listApprovals,
  updateApproval,
} from '../services/approvalApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useApprovals = (applicationId) =>
  useQuery({
    queryKey: ['approvals', applicationId],
    queryFn: () => listApprovals(applicationId),
    enabled: !!applicationId,
  });

export const useCreateApproval = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createApproval(applicationId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['approvals', applicationId] });
      qc.invalidateQueries({ queryKey: ['application', applicationId] });
      // On Approve, ApprovalService auto-fires segment activation, depository
      // ref creation, and back-office export. Refresh those tabs too so the
      // newly-generated rows show up without a manual reload.
      qc.invalidateQueries({ queryKey: ['segments', applicationId] });
      qc.invalidateQueries({ queryKey: ['segments', 'active', applicationId] });
      qc.invalidateQueries({ queryKey: ['depository', applicationId] });
      qc.invalidateQueries({ queryKey: ['backoffice', applicationId] });
      toast.success('Approval recorded');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to record approval')),
  });
};

export const useUpdateApproval = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ approvalId, payload }) =>
      updateApproval(applicationId, approvalId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['approvals', applicationId] });
      toast.success('Approval updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update approval')),
  });
};

export const useDeleteApproval = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (approvalId) => deleteApproval(applicationId, approvalId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['approvals', applicationId] });
      toast.success('Approval deleted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to delete approval')),
  });
};
