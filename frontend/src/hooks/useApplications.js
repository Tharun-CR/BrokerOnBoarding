import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  getAllApplications,
  getApplication,
  getApplicationsByProspect,
  getApplicationsByStatus,
  queryApplications,
  updateApplicationStatus,
} from '../services/applicationApi';
import { createProspect } from '../services/intakeApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useAllApplications = () =>
  useQuery({
    queryKey: ['applications', 'all'],
    queryFn: getAllApplications,
  });

export const useApplication = (applicationId) =>
  useQuery({
    queryKey: ['application', applicationId],
    queryFn: () => getApplication(applicationId),
    enabled: !!applicationId,
  });

export const useApplicationsByStatus = (status) =>
  useQuery({
    queryKey: ['applications', 'status', status],
    queryFn: () => getApplicationsByStatus(status),
    enabled: !!status,
  });

export const useApplicationsByProspect = (prospectId) =>
  useQuery({
    queryKey: ['applications', 'prospect', prospectId],
    queryFn: () => getApplicationsByProspect(prospectId),
    enabled: !!prospectId,
  });

export const useApplicationsQuery = ({ applicantType, statusApplication }) =>
  useQuery({
    queryKey: ['applications', 'query', applicantType, statusApplication],
    queryFn: () => queryApplications({ applicantType, statusApplication }),
    enabled: !!applicantType && !!statusApplication,
  });

export const useUpdateApplicationStatus = (applicationId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status) => updateApplicationStatus(applicationId, status),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['application', applicationId] });
      qc.invalidateQueries({ queryKey: ['applications'] });
      toast.success(`Application status set to ${data.statusApplication}`);
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update status')),
  });
};

export const useCreateProspect = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, applicantType }) =>
      createProspect(payload, applicantType),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['applications'] });
      toast.success('Application created');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to create prospect')),
  });
};
