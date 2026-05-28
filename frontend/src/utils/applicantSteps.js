// Single source of truth for the applicant wizard.
// Used by useApplicantProgress, ApplicantStepper, WizardHeader,
// ApplicantLayout, and ApplicantResumePage.

export const STEPS = [
  {
    id: 'documents',
    name: 'Verification',
    subtitle: 'Choose KYC mode and upload your documents.',
  },
  {
    id: 'profile',
    name: 'Profile',
    subtitle: 'Personal info, FATCA, nominees, and bank account.',
  },
  {
    id: 'risk',
    name: 'Risk',
    subtitle: 'A short suitability questionnaire.',
  },
  {
    id: 'agreements',
    name: 'Agreements',
    subtitle: 'Review consent and complete e-sign.',
  },
  {
    id: 'submit',
    name: 'Submit',
    subtitle: 'Send your application for review.',
  },
];

// Anchor each rule to its URL prefix. The KYC flow has its own status page at
// /kyc/:id/status which is part of step 1 (Verification); the wizard's
// post-submit landing is at /onboard/:id/status which is step 5. Without the
// prefix the loose /status$ rule classified BOTH as step 5 and made the
// middle steps appear locked after KYC verification.
const PATH_RULES = [
  { match: /\/kyc\/[^/]+\/init$/,        stepId: 'documents',  crumb: 'KYC mode' },
  { match: /\/kyc\/[^/]+\/documents$/,   stepId: 'documents',  crumb: 'Documents' },
  { match: /\/kyc\/[^/]+\/video-ipv$/,   stepId: 'documents',  crumb: 'Video IPV' },
  { match: /\/kyc\/[^/]+\/status$/,      stepId: 'documents',  crumb: 'KYC status' },
  { match: /\/onboard\/[^/]+\/profile$/, stepId: 'profile',    crumb: 'Profile' },
  { match: /\/onboard\/[^/]+\/risk$/,    stepId: 'risk',       crumb: 'Risk' },
  { match: /\/onboard\/[^/]+\/agreements$/, stepId: 'agreements', crumb: 'Agreements' },
  { match: /\/onboard\/[^/]+\/submit$/,  stepId: 'submit',     crumb: 'Submit' },
  { match: /\/onboard\/[^/]+\/status$/,  stepId: 'submit',     crumb: 'Status' },
  { match: /\/onboard\/[^/]+\/activated$/, stepId: 'submit',   crumb: 'Activated' },
];

export const stepFromPath = (pathname) => {
  for (const rule of PATH_RULES) {
    if (rule.match.test(pathname)) return rule;
  }
  return { stepId: 'documents', crumb: 'Onboarding' };
};

export const pathForStep = (stepId, applicationId, { hasKycMode = false } = {}) => {
  switch (stepId) {
    case 'documents':
      return hasKycMode
        ? `/kyc/${applicationId}/documents`
        : `/kyc/${applicationId}/init`;
    case 'profile':
      return `/onboard/${applicationId}/profile`;
    case 'risk':
      return `/onboard/${applicationId}/risk`;
    case 'agreements':
      return `/onboard/${applicationId}/agreements`;
    case 'submit':
      return `/onboard/${applicationId}/submit`;
    default:
      return `/onboard/${applicationId}`;
  }
};

export const stepIndex = (stepId) => STEPS.findIndex((s) => s.id === stepId);
