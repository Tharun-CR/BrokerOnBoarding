// Values match the Java enum names (Spring/Jackson serialize enums as name()).
export const VerificationStatus = Object.freeze({
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
});

export const VerificationStatusLabel = {
  [VerificationStatus.PENDING]: 'Pending',
  [VerificationStatus.VERIFIED]: 'Verified',
  [VerificationStatus.REJECTED]: 'Rejected',
};

export const VerificationStatusBadgeClass = {
  [VerificationStatus.PENDING]: 'bg-warning-subtle',
  [VerificationStatus.VERIFIED]: 'bg-success-subtle',
  [VerificationStatus.REJECTED]: 'bg-danger-subtle',
};
