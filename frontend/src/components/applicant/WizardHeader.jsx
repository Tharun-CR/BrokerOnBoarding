import { Link, useLocation, useParams } from 'react-router-dom';

import { useApplicantProgress } from '../../hooks/useApplicantProgress';
import { stepFromPath, stepIndex } from '../../utils/applicantSteps';

export default function WizardHeader() {
  const { applicationId } = useParams();
  const { pathname } = useLocation();
  const progress = useApplicantProgress(applicationId);
  const { stepId } = stepFromPath(pathname);
  const idx = stepIndex(stepId);
  const step = progress.steps[idx];

  if (!step || !applicationId) return null;

  const prev = idx > 0 ? progress.steps[idx - 1] : null;
  const next =
    idx >= 0 && idx < progress.steps.length - 1
      ? progress.steps[idx + 1]
      : null;
  const showBack = prev && progress.isStepUnlocked(prev.id);
  const showNextHint = next && progress.completion[step.id];
  const pct = Math.round(progress.completionRatio * 100);

  const stateBadge = (() => {
    if (progress.terminal) {
      return (
        <span className="badge bg-secondary-subtle text-secondary-emphasis">
          Application closed
        </span>
      );
    }
    if (progress.submitted) {
      return (
        <span className="badge bg-info-subtle text-info-emphasis">
          Submitted · awaiting review
        </span>
      );
    }
    if (progress.completion[step.id]) {
      return (
        <span className="badge bg-success-subtle text-success-emphasis">
          <i className="bi bi-check-circle me-1" />
          Step complete
        </span>
      );
    }
    return (
      <span className="badge bg-primary-subtle text-primary-emphasis">
        In progress
      </span>
    );
  })();

  return (
    <div className="bo-upload-card mb-3" style={{ padding: '1rem 1.25rem' }}>
      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-2">
        <div>
          <div className="bo-stat-label">
            Step {idx + 1} of {progress.steps.length}
          </div>
          <h2
            className="bo-upload-card-title mb-1"
            style={{ fontSize: '1.05rem' }}
          >
            {step.name}
          </h2>
          <div className="small text-body-secondary">{step.subtitle}</div>
        </div>
        <div className="d-flex flex-column align-items-end gap-2">
          {stateBadge}
          <div className="d-flex gap-2">
            {showBack && (
              <Link
                to={progress.pathFor(prev.id)}
                className="btn btn-sm btn-outline-secondary"
              >
                <i className="bi bi-arrow-left me-1" />
                {prev.name}
              </Link>
            )}
            {showNextHint && progress.isStepUnlocked(next.id) && (
              <Link
                to={progress.pathFor(next.id)}
                className="btn btn-sm btn-primary"
              >
                {next.name}
                <i className="bi bi-arrow-right ms-1" />
              </Link>
            )}
          </div>
        </div>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin="0"
        aria-valuemax="100"
        style={{ height: 6 }}
      >
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>
      <div className="d-flex justify-content-between small text-body-secondary mt-1">
        <span>{pct}% complete</span>
        {!progress.allComplete && progress.currentStep?.id !== step.id && (
          <span>
            <i className="bi bi-info-circle me-1" />
            Current step:{' '}
            <Link
              to={progress.pathFor(progress.currentStep.id)}
              className="text-decoration-none"
            >
              {progress.currentStep.name}
            </Link>
          </span>
        )}
      </div>
    </div>
  );
}
