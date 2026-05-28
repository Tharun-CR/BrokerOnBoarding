import { useApplication } from './useApplications';
import { useKycRecord } from './useKycRecord';
import { useProfile } from './useProfile';
import { useRiskProfile } from './useRisk';
import { useAgreements } from './useAgreements';
import { ApplicationStatus, isTerminalStatus } from '../utils/applicationStatus';
import { VerificationStatus } from '../utils/verificationStatus';
import { ESignStatus } from '../utils/legal';
import { STEPS, pathForStep } from '../utils/applicantSteps';

const REQUIRED_AGREEMENT_COUNT = 3;

export function useApplicantProgress(applicationId) {
  const app = useApplication(applicationId);
  const kyc = useKycRecord(applicationId);
  const profile = useProfile(applicationId);
  const risk = useRiskProfile(applicationId);
  const agreements = useAgreements(applicationId);

  const status = app.data?.statusApplication;
  const terminal = !!status && isTerminalStatus(status);
  // "submitted" means the application is locked for editing — either under
  // final admin review (UNDER_REVIEW) or in a terminal state.
  // SUBMITTED alone is NOT enough: the applicant may still need to fill
  // profile/risk/agreements after AML is cleared and the status bounces back
  // to SUBMITTED.
  const submitted =
    !!status &&
    (status === ApplicationStatus.UNDER_REVIEW || terminal);

  const profileSaved =
    !!profile.data?.investorProfile &&
    (profile.data.investorProfile.investorId != null ||
      !!profile.data.investorProfile.dob ||
      !!profile.data.investorProfile.occupation);

  const agreementList = Array.isArray(agreements.data) ? agreements.data : [];
  const agreementsSigned =
    agreementList.length >= REQUIRED_AGREEMENT_COUNT &&
    agreementList.every((a) => a.eSignStatus === ESignStatus.Completed);

  // KYC must be explicitly VERIFIED by Compliance before the wizard advances.
  // Compliance, in turn, can only flip the status once all documents are
  // VERIFIED and the address check is completed (enforced on the decision
  // page). Anything else (PENDING / REJECTED) keeps the applicant on step 1.
  const kycInitialized = !!kyc.data?.kycMode;
  const kycVerified =
    kyc.data?.verificationStatus === VerificationStatus.VERIFIED;
  const kycRejected =
    kyc.data?.verificationStatus === VerificationStatus.REJECTED;

  const completion = {
    documents: kycVerified,
    profile: profileSaved,
    risk: !!risk.data?.riskClass,
    agreements: agreementsSigned,
    submit: submitted,
  };

  const firstIncomplete = STEPS.findIndex((s) => !completion[s.id]);
  const allComplete = firstIncomplete === -1;
  const currentStepIdx = allComplete ? STEPS.length - 1 : firstIncomplete;
  const currentStep = STEPS[currentStepIdx];

  const completedCount = Object.values(completion).filter(Boolean).length;
  const completionRatio = completedCount / STEPS.length;

  const isStepUnlocked = (stepId) => {
    if (terminal) return false;
    if (submitted && stepId !== 'submit') return false;
    const idx = STEPS.findIndex((s) => s.id === stepId);
    if (idx < 0) return false;
    if (completion[stepId]) return true;
    return STEPS.slice(0, idx).every((s) => completion[s.id]);
  };

  const pathFor = (stepId) =>
    pathForStep(stepId, applicationId, { hasKycMode: !!kyc.data?.kycMode });

  return {
    application: app.data,
    statusApplication: status,
    submitted,
    terminal,
    approved: status === ApplicationStatus.APPROVED,
    rejected: status === ApplicationStatus.REJECTED,
    kycInitialized,
    kycVerified,
    kycRejected,
    steps: STEPS,
    completion,
    currentStep,
    currentStepIdx,
    allComplete,
    completionRatio,
    isStepUnlocked,
    pathFor,
    isLoading: app.isLoading,
  };
}
