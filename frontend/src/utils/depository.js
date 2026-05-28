export const DepositoryStatus = Object.freeze({
  PENDING: 'PENDING',
  MAPPED: 'MAPPED',
  FAILED: 'FAILED',
  ACTIVE: 'ACTIVE',
});

export const DepositoryStatusLabel = {
  [DepositoryStatus.PENDING]: 'Pending',
  [DepositoryStatus.MAPPED]: 'Mapped',
  [DepositoryStatus.FAILED]: 'Failed',
  [DepositoryStatus.ACTIVE]: 'Active',
};

export const DepositoryStatusBadgeClass = {
  [DepositoryStatus.PENDING]: 'bg-warning-subtle text-warning-emphasis',
  [DepositoryStatus.MAPPED]: 'bg-info-subtle text-info-emphasis',
  [DepositoryStatus.FAILED]: 'bg-danger-subtle text-danger-emphasis',
  [DepositoryStatus.ACTIVE]: 'bg-success-subtle text-success-emphasis',
};

export const BackOfficeExportStatus = Object.freeze({
  GENERATED: 'GENERATED',
  POSTED: 'POSTED',
  FAILED: 'FAILED',
});

export const BackOfficeExportStatusBadgeClass = {
  [BackOfficeExportStatus.GENERATED]: 'bg-info-subtle text-info-emphasis',
  [BackOfficeExportStatus.POSTED]: 'bg-success-subtle text-success-emphasis',
  [BackOfficeExportStatus.FAILED]: 'bg-danger-subtle text-danger-emphasis',
};
