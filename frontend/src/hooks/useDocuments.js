import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
  getDocuments,
  uploadDocument,
  updateDocumentStatus,
} from '../services/documentApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useDocuments = (applicationId) =>
  useQuery({
    queryKey: ['documents', applicationId],
    queryFn: () => getDocuments(applicationId),
    enabled: !!applicationId,
  });

export const useUploadDocument = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => uploadDocument(applicationId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents', applicationId] });
      toast.success('Document uploaded');
    },
    onError: (err) => toast.error(apiMessage(err, 'Document upload failed')),
  });
};

export const useVerifyDocument = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ documentId, verificationStatus, notes }) =>
      updateDocumentStatus(documentId, verificationStatus, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents', applicationId] });
      qc.invalidateQueries({ queryKey: ['kyc', applicationId] });
      toast.success('Document status updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update document')),
  });
};
