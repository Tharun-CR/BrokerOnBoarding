import { Link, useLocation } from 'react-router-dom';

import { useApplicantProgress } from '../../hooks/useApplicantProgress';
import { stepFromPath } from '../../utils/applicantSteps';

export { STEPS } from '../../utils/applicantSteps';

export default function ApplicantStepper({ applicationId }) {
  const { pathname } = useLocation();
  const { stepId: currentStepId } = stepFromPath(pathname);
  const progress = useApplicantProgress(applicationId);

  if (!applicationId) return null;

  const stateForStep = (id) => {
    if (progress.completion[id]) return 'done';
    if (id === currentStepId) return 'active';
    return 'pending';
  };

  return (
    <div className="bo-stepper">
      {progress.steps.map((step, idx) => {
        const state = stateForStep(step.id);
        const unlocked = progress.isStepUnlocked(step.id);
        const isLast = idx === progress.steps.length - 1;

        const body = (
          <>
            {!isLast && <span className="bo-step-connector" />}
            <div className="bo-step-marker">
              {state === 'done' ? <i className="bi bi-check-lg" /> : idx + 1}
            </div>
            <div className="bo-step-body">
              <div className="bo-step-name">{step.name}</div>
              {state === 'active' && (
                <div className="bo-step-status">In progress</div>
              )}
              {state === 'done' && (
                <div className="bo-step-status">Completed</div>
              )}
              {!unlocked && state === 'pending' && (
                <div className="bo-step-status">
                  <i className="bi bi-lock-fill me-1" />
                  Locked
                </div>
              )}
            </div>
          </>
        );

        const className = `bo-step ${state}${unlocked ? ' clickable' : ''}`;

        if (unlocked) {
          return (
            <Link
              key={step.id}
              to={progress.pathFor(step.id)}
              className={className}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {body}
            </Link>
          );
        }

        return (
          <div
            key={step.id}
            className={className}
            aria-disabled="true"
            title="Complete the previous steps to unlock this"
          >
            {body}
          </div>
        );
      })}
    </div>
  );
}
