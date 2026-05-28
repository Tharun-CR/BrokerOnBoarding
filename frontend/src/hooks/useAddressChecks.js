import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import { getAddressCheck, runAddressCheck } from '../services/addressCheckApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

// Backend stores one AddressCheck per application (upsert). The hook returns
// either the single normalized record or null.
export const useAddressCheck = (applicationId) =>
  useQuery({
    queryKey: ['address-check', applicationId],
    queryFn: () => getAddressCheck(applicationId),
    enabled: !!applicationId,
  });

export const useRunAddressCheck = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (address) => runAddressCheck(applicationId, address),
    onSuccess: (data) => {
      qc.setQueryData(['address-check', applicationId], data);
      qc.invalidateQueries({ queryKey: ['address-check', applicationId] });
      toast.success('Address check completed');
    },
    onError: (err) => toast.error(apiMessage(err, 'Address check failed')),
  });
};

// Backwards-compatible alias for callers still importing the plural name.
export const useAddressChecks = useAddressCheck;
