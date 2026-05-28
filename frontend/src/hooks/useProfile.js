import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import { getProfile, submitProfile } from '../services/profileApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useProfile = (applicationId) =>
  useQuery({
    queryKey: ['profile', applicationId],
    queryFn: () => getProfile(applicationId),
    enabled: !!applicationId,
    retry: false,
  });

export const useSubmitProfile = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => submitProfile(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile', applicationId] });
      toast.success('Profile saved');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to save profile')),
  });
};
