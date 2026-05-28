export const ApplicationStatus = Object.freeze({
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  WITHDRAWN: 'WITHDRAWN',
});

export const ApplicationStatusLabel = {
  [ApplicationStatus.DRAFT]: 'Draft',
  [ApplicationStatus.SUBMITTED]: 'Submitted',
  [ApplicationStatus.UNDER_REVIEW]: 'Under review',
  [ApplicationStatus.APPROVED]: 'Approved',
  [ApplicationStatus.REJECTED]: 'Rejected',
  [ApplicationStatus.WITHDRAWN]: 'Withdrawn',
};

export const ApplicationStatusBadgeClass = {
  [ApplicationStatus.DRAFT]: 'bg-secondary-subtle text-secondary-emphasis',
  [ApplicationStatus.SUBMITTED]: 'bg-info-subtle text-info-emphasis',
  [ApplicationStatus.UNDER_REVIEW]: 'bg-warning-subtle text-warning-emphasis',
  [ApplicationStatus.APPROVED]: 'bg-success-subtle text-success-emphasis',
  [ApplicationStatus.REJECTED]: 'bg-danger-subtle text-danger-emphasis',
  [ApplicationStatus.WITHDRAWN]: 'bg-secondary-subtle text-secondary-emphasis',
};

export const TERMINAL_APPLICATION_STATUSES = Object.freeze([
  ApplicationStatus.APPROVED,
  ApplicationStatus.REJECTED,
  ApplicationStatus.WITHDRAWN,
]);

export const isTerminalStatus = (status) =>
  TERMINAL_APPLICATION_STATUSES.includes(status);

export const normalizeApplicationStatus = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return ApplicationStatus[upper] ?? null;
};
