import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import {
  completeReviewTask,
  createReviewTask,
  deleteReviewTask,
  getAllReviewTasks,
  getReviewTasksByApplication,
  getReviewTasksByAssignee,
  getReviewTasksByStatus,
  updateReviewTask,
} from '../services/reviewTaskApi';

const apiMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const useReviewTasksByAssignee = (assignedTo) =>
  useQuery({
    queryKey: ['review-tasks', 'assigned', assignedTo],
    queryFn: () => getReviewTasksByAssignee(assignedTo),
    enabled: !!assignedTo,
  });

export const useReviewTasksByApplication = (applicationId) =>
  useQuery({
    queryKey: ['review-tasks', 'application', applicationId],
    queryFn: () => getReviewTasksByApplication(applicationId),
    enabled: !!applicationId,
  });

export const useReviewTasksByStatus = (status) =>
  useQuery({
    queryKey: ['review-tasks', 'status', status],
    queryFn: () => getReviewTasksByStatus(status),
    enabled: !!status,
  });

export const useAllReviewTasks = () =>
  useQuery({
    queryKey: ['review-tasks', 'all'],
    queryFn: getAllReviewTasks,
  });

export const useCreateReviewTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReviewTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['review-tasks'] });
      toast.success('Task created');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to create task')),
  });
};

export const useUpdateReviewTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, payload }) => updateReviewTask(taskId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['review-tasks'] });
      toast.success('Task updated');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to update task')),
  });
};

export const useCompleteReviewTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: completeReviewTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['review-tasks'] });
      toast.success('Task completed');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to complete task')),
  });
};

export const useDeleteReviewTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteReviewTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['review-tasks'] });
      toast.success('Task deleted');
    },
    onError: (err) => toast.error(apiMessage(err, 'Failed to delete task')),
  });
};
