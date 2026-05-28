export const AgreementType = Object.freeze({
  AccountTnC: 'AccountTnC',
  POA: 'POA',
  RightsAndObligations: 'RightsAndObligations',
  RiskDisclosure: 'RiskDisclosure',
  KRA: 'KRA',
});

export const AgreementTypeLabel = {
  [AgreementType.AccountTnC]: 'Account Terms & Conditions',
  [AgreementType.POA]: 'Power of Attorney',
  [AgreementType.RightsAndObligations]: 'Rights & Obligations',
  [AgreementType.RiskDisclosure]: 'Risk Disclosure',
  [AgreementType.KRA]: 'KRA',
};

export const ESignStatus = Object.freeze({
  Pending: 'Pending',
  Completed: 'Completed',
  Failed: 'Failed',
});

export const ESignStatusBadgeClass = {
  [ESignStatus.Pending]: 'bg-warning-subtle text-warning-emphasis',
  [ESignStatus.Completed]: 'bg-success-subtle text-success-emphasis',
  [ESignStatus.Failed]: 'bg-danger-subtle text-danger-emphasis',
};

export const YesNo = Object.freeze({ Yes: 'Yes', No: 'No' });

export const ConsentType = Object.freeze({
  Communication: 'Communication',
  Research: 'Research',
  TPP: 'TPP',
  Sharing: 'Sharing',
});

export const ConsentTypeLabel = {
  [ConsentType.Communication]: 'Communication',
  [ConsentType.Research]: 'Research',
  [ConsentType.TPP]: 'Third-party processors',
  [ConsentType.Sharing]: 'Data sharing',
};
