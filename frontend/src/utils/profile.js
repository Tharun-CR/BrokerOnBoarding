export const Gender = Object.freeze({
  Male: 'Male',
  Female: 'Female',
  Other: 'Other',
  Unspecified: 'Unspecified',
});

export const MaritalStatus = Object.freeze({
  Single: 'Single',
  Married: 'Married',
  Divorced: 'Divorced',
  Widowed: 'Widowed',
  Other: 'Other',
});

export const ResidentialStatus = Object.freeze({
  Resident: 'Resident',
  NRI: 'NRI',
});

export const AnnualIncomeBand = Object.freeze({
  LT_2L: 'LT_2L',
  BETWEEN_2L_5L: 'BETWEEN_2L_5L',
  BETWEEN_5L_10L: 'BETWEEN_5L_10L',
  BETWEEN_10L_25L: 'BETWEEN_10L_25L',
  GT_25L: 'GT_25L',
});

export const AnnualIncomeBandLabel = {
  [AnnualIncomeBand.LT_2L]: '< 2L',
  [AnnualIncomeBand.BETWEEN_2L_5L]: '2L – 5L',
  [AnnualIncomeBand.BETWEEN_5L_10L]: '5L – 10L',
  [AnnualIncomeBand.BETWEEN_10L_25L]: '10L – 25L',
  [AnnualIncomeBand.GT_25L]: '> 25L',
};

export const VerificationMethod = Object.freeze({
  MicroDeposit: 'MicroDeposit',
  API: 'API',
  Manual: 'Manual',
});

export const BankVerificationStatus = Object.freeze({
  Pending: 'Pending',
  Verified: 'Verified',
  Failed: 'Failed',
});

export const GenericStatus = Object.freeze({
  Active: 'Active',
  Inactive: 'Inactive',
  Pending: 'Pending',
});
