import { useNavigate, useParams } from 'react-router-dom';

import {
  useApplication,
  useUpdateApplicationStatus,
} from '../../hooks/useApplications';
import { ApplicationStatus } from '../../utils/applicationStatus';
import ApplicationStateTimeline from '../../components/intake/ApplicationStateTimeline';

export default function SubmitApplicationPage() {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  const { data: app, isLoading } = useApplication(applicationId);
  const update = useUpdateApplicationStatus(applicationId);

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="vstack gap-3">
      <div className="bo-upload-card text-center">
        <div className="bo-dropzone-icon mx-auto mb-3" style={{ width: 56, height: 56 }}>
          <i className="bi bi-send-check" style={{ fontSize: '1.5rem' }} />
        </div>
        <h2 className="bo-hero-title" style={{ fontSize: '1.4rem' }}>
          Submit application
        </h2>
        <p className="bo-hero-subtitle">
          Your KYC, profile, risk, and agreements are complete. Submit to send
          to our review team.
        </p>
        <button
          type="button"
          className="bo-btn-dark"
          disabled={update.isPending || app?.statusApplication !== ApplicationStatus.SUBMITTED}
          onClick={async () => {
            await update.mutateAsync(ApplicationStatus.UNDER_REVIEW);
            navigate(`/onboard/${applicationId}/status`);
          }}
        >
          {update.isPending ? 'Submitting…' : 'Submit for review'}
        </button>
      </div>
      <div className="bo-upload-card">
        <ApplicationStateTimeline status={app?.statusApplication} />
      </div>
    </div>
  );
}
