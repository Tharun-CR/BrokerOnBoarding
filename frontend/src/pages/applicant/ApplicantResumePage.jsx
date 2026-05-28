import { Navigate, useParams } from 'react-router-dom';

import { useApplicantProgress } from '../../hooks/useApplicantProgress';

export default function ApplicantResumePage() {
  const { applicationId } = useParams();
  const progress = useApplicantProgress(applicationId);

  if (progress.isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-2 text-body-secondary small">Loading your application…</p>
      </div>
    );
  }

  if (progress.approved) {
    return <Navigate to={`/onboard/${applicationId}/activated`} replace />;
  }

  if (progress.submitted || progress.terminal) {
    return <Navigate to={`/onboard/${applicationId}/status`} replace />;
  }

  if (progress.allComplete) {
    return <Navigate to={`/onboard/${applicationId}/submit`} replace />;
  }

  return (
    <Navigate
      to={progress.pathFor(progress.currentStep.id)}
      replace
    />
  );
}
