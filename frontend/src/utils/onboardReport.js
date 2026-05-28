export const ScopeType = Object.freeze({
  CHANNEL: 'CHANNEL',
  PERIOD: 'PERIOD',
  PRODUCT: 'PRODUCT',
});

export const ScopeTypeLabel = {
  [ScopeType.CHANNEL]: 'Channel',
  [ScopeType.PERIOD]: 'Period',
  [ScopeType.PRODUCT]: 'Product',
};

export const normalizeScopeType = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  return ScopeType[raw.toUpperCase()] ?? null;
};

export const ReportStatus = Object.freeze({
  DRAFT: 'DRAFT',
  GENERATED: 'GENERATED',
  PUBLISHED: 'PUBLISHED',
});

export const ReportStatusLabel = {
  [ReportStatus.DRAFT]: 'Draft',
  [ReportStatus.GENERATED]: 'Generated',
  [ReportStatus.PUBLISHED]: 'Published',
};

export const ReportStatusBadgeClass = {
  [ReportStatus.DRAFT]: 'bg-secondary-subtle text-secondary-emphasis',
  [ReportStatus.GENERATED]: 'bg-info-subtle text-info-emphasis',
  [ReportStatus.PUBLISHED]: 'bg-success-subtle text-success-emphasis',
};

export const normalizeReportStatus = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  return ReportStatus[raw.toUpperCase()] ?? null;
};

export const DropOffStage = Object.freeze({
  START: 'START',
  SUBMISSION: 'SUBMISSION',
  ESIGN: 'ESIGN',
  APPROVAL: 'APPROVAL',
  NONE: 'NONE',
});

export const DropOffStageLabel = {
  [DropOffStage.START]: 'Start',
  [DropOffStage.SUBMISSION]: 'Submission',
  [DropOffStage.ESIGN]: 'E-sign',
  [DropOffStage.APPROVAL]: 'Approval',
  [DropOffStage.NONE]: 'None',
};

export const DropOffStageBadgeClass = {
  [DropOffStage.START]: 'bg-danger-subtle text-danger-emphasis',
  [DropOffStage.SUBMISSION]: 'bg-warning-subtle text-warning-emphasis',
  [DropOffStage.ESIGN]: 'bg-warning-subtle text-warning-emphasis',
  [DropOffStage.APPROVAL]: 'bg-info-subtle text-info-emphasis',
  [DropOffStage.NONE]: 'bg-success-subtle text-success-emphasis',
};

export const normalizeDropOffStage = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  return DropOffStage[raw.toUpperCase()] ?? null;
};
