export const RiskClass = Object.freeze({
  CONSERVATIVE: 'CONSERVATIVE',
  MODERATE: 'MODERATE',
  AGGRESSIVE: 'AGGRESSIVE',
});

export const RiskClassLabel = {
  [RiskClass.CONSERVATIVE]: 'Conservative',
  [RiskClass.MODERATE]: 'Moderate',
  [RiskClass.AGGRESSIVE]: 'Aggressive',
};

export const RiskClassBadgeClass = {
  [RiskClass.CONSERVATIVE]: 'bg-info-subtle text-info-emphasis',
  [RiskClass.MODERATE]: 'bg-warning-subtle text-warning-emphasis',
  [RiskClass.AGGRESSIVE]: 'bg-danger-subtle text-danger-emphasis',
};

export const Product = Object.freeze({
  EQUITY: 'EQUITY',
  FO: 'FO',
  CURRENCY: 'CURRENCY',
  COMMODITY: 'COMMODITY',
  MF: 'MF',
  BONDS: 'BONDS',
});

export const ProductLabel = {
  [Product.EQUITY]: 'Equity',
  [Product.FO]: 'F&O',
  [Product.CURRENCY]: 'Currency',
  [Product.COMMODITY]: 'Commodity',
  [Product.MF]: 'Mutual Funds',
  [Product.BONDS]: 'Bonds',
};

export const PermissionStatus = Object.freeze({
  ALLOWED: 'ALLOWED',
  RESTRICTED: 'RESTRICTED',
});

export const PermissionStatusBadgeClass = {
  [PermissionStatus.ALLOWED]: 'bg-success-subtle text-success-emphasis',
  [PermissionStatus.RESTRICTED]: 'bg-secondary-subtle text-secondary-emphasis',
};

export const normalizeRiskClass = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.toUpperCase();
  return RiskClass[upper] ?? null;
};
