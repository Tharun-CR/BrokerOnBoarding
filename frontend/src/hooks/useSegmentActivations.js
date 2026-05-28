import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  activateAllSegments,
  deactivateSegment,
  getActiveSegments,
  getSegmentsByApplication,
} from '../services/segmentActivationApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useSegmentActivations = (applicationId) =>
  useQuery({
    queryKey: ['segments', applicationId],
    queryFn: () => getSegmentsByApplication(applicationId),
    enabled: !!applicationId,
  });

export const useActiveSegments = (applicationId) =>
  useQuery({
    queryKey: ['segments', 'active', applicationId],
    queryFn: () => getActiveSegments(applicationId),
    enabled: !!applicationId,
  });

export const useActivateAllSegments = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => activateAllSegments(applicationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['segments', applicationId] });
      qc.invalidateQueries({ queryKey: ['segments', 'active', applicationId] });
      toast.success('Segments activated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to activate segments')),
  });
};

export const useDeactivateSegment = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (segment) => deactivateSegment(applicationId, segment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['segments', applicationId] });
      qc.invalidateQueries({ queryKey: ['segments', 'active', applicationId] });
      toast.success('Segment deactivated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to deactivate segment')),
  });
};
