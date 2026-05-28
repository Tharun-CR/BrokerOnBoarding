export const Decision = Object.freeze({
  Approve: 'Approve',
  Reject: 'Reject',
  Query: 'Query',
});

export const DecisionLabel = {
  [Decision.Approve]: 'Approve',
  [Decision.Reject]: 'Reject',
  [Decision.Query]: 'Query',
};

export const DecisionBadgeClass = {
  [Decision.Approve]: 'bg-success-subtle text-success-emphasis',
  [Decision.Reject]: 'bg-danger-subtle text-danger-emphasis',
  [Decision.Query]: 'bg-warning-subtle text-warning-emphasis',
};

export const TaskType = Object.freeze({
  KYCReview: 'KYCReview',
  AMLReview: 'AMLReview',
  ComplianceReview: 'ComplianceReview',
  VideoIPV: 'VideoIPV',
  BankVerify: 'BankVerify',
});

export const TaskTypeLabel = {
  [TaskType.KYCReview]: 'KYC review',
  [TaskType.AMLReview]: 'AML review',
  [TaskType.ComplianceReview]: 'Compliance review',
  [TaskType.VideoIPV]: 'Video IPV',
  [TaskType.BankVerify]: 'Bank verify',
};

export const TaskStatus = Object.freeze({
  Open: 'Open',
  InProgress: 'InProgress',
  Completed: 'Completed',
});

export const TaskStatusBadgeClass = {
  [TaskStatus.Open]: 'bg-warning-subtle text-warning-emphasis',
  [TaskStatus.InProgress]: 'bg-info-subtle text-info-emphasis',
  [TaskStatus.Completed]: 'bg-success-subtle text-success-emphasis',
};

export const Segment = Object.freeze({
  Equity: 'Equity',
  Cash: 'Cash',
  FO: 'FO',
  Currency: 'Currency',
  Commodity: 'Commodity',
  MF: 'MF',
  Bonds: 'Bonds',
});

export const ActivationStatus = Object.freeze({
  Active: 'Active',
  Inactive: 'Inactive',
});

export const ActivationStatusBadgeClass = {
  [ActivationStatus.Active]: 'bg-success-subtle text-success-emphasis',
  [ActivationStatus.Inactive]: 'bg-secondary-subtle text-secondary-emphasis',
};
