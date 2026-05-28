import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  createAgreement,
  deleteAgreement,
  getAgreementsByApplication,
  setConsent,
  updateESign,
} from '../services/agreementApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useAgreements = (applicationId) =>
  useQuery({
    queryKey: ['agreements', applicationId],
    queryFn: () => getAgreementsByApplication(applicationId),
    enabled: !!applicationId,
  });

export const useCreateAgreement = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ agreementType, version }) =>
      createAgreement({ applicationId, agreementType, version }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['agreements', applicationId] });
      toast.success('Agreement created');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to create agreement')),
  });
};

export const useSetConsent = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ agreementId, consentFlag, consentDate }) =>
      setConsent(agreementId, { consentFlag, consentDate }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['agreements', applicationId] });
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update consent')),
  });
};

export const useUpdateESign = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ agreementId, eSignStatus, eSignRef }) =>
      updateESign(agreementId, { eSignStatus, eSignRef }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['agreements', applicationId] });
      toast.success('e-Sign status updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update e-sign')),
  });
};

export const useDeleteAgreement = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (agreementId) => deleteAgreement(agreementId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['agreements', applicationId] });
      toast.success('Agreement deleted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to delete agreement')),
  });
};
