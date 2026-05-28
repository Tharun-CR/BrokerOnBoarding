import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  createBackOfficeExport,
  createDepositoryRef,
  deleteDepositoryRef,
  getBackOfficeExportsByApplication,
  getDepositoryRefsByApplication,
  updateDepositoryStatus,
} from '../services/depositoryApi';
import { BackOfficeExportStatus, DepositoryStatus } from '../utils/depository';
import { useStatusPolling } from './useStatusPolling';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

// PENDING is the only non-terminal depository state; MAPPED/ACTIVE/FAILED stop polling.
const hasPendingDepository = (list) =>
  Array.isArray(list) && list.some((d) => d.status === DepositoryStatus.PENDING);

// GENERATED is the only non-terminal export state; POSTED/FAILED stop polling.
const hasInFlightExport = (list) =>
  Array.isArray(list) &&
  list.some((e) => e.status === BackOfficeExportStatus.GENERATED);

export const useDepositoryRefs = (applicationId) =>
  useStatusPolling({
    queryKey: ['depository', applicationId],
    queryFn: () => getDepositoryRefsByApplication(applicationId),
    enabled: !!applicationId,
    isInFlight: hasPendingDepository,
    intervalMs: 3_000,
  });

export const useCreateDepositoryRef = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => createDepositoryRef(applicationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['depository', applicationId] });
      toast.success('Depository reference created');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to create depository ref')),
  });
};

export const useUpdateDepositoryStatus = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, dpId, boId }) =>
      updateDepositoryStatus(id, { status, dpId, boId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['depository', applicationId] });
      toast.success('Status updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update status')),
  });
};

export const useDeleteDepositoryRef = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteDepositoryRef,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['depository', applicationId] });
      toast.success('Depository reference deleted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to delete')),
  });
};

export const useBackOfficeExports = (applicationId) =>
  useStatusPolling({
    queryKey: ['backoffice', applicationId],
    queryFn: () => getBackOfficeExportsByApplication(applicationId),
    enabled: !!applicationId,
    isInFlight: hasInFlightExport,
    intervalMs: 3_000,
  });

export const useCreateBackOfficeExport = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payloadJSON) =>
      createBackOfficeExport({ applicationId, payloadJSON }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['backoffice', applicationId] });
      toast.success('BackOffice export queued');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to export')),
  });
};
