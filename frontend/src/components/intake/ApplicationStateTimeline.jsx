import { ApplicationStatus } from '../../utils/applicationStatus';

const ORDER = [
  ApplicationStatus.DRAFT,
  ApplicationStatus.SUBMITTED,
  ApplicationStatus.UNDER_REVIEW,
  ApplicationStatus.APPROVED,
];

const LABELS = {
  [ApplicationStatus.DRAFT]: 'Draft',
  [ApplicationStatus.SUBMITTED]: 'Submitted',
  [ApplicationStatus.UNDER_REVIEW]: 'Under review',
  [ApplicationStatus.APPROVED]: 'Approved',
};

export default function ApplicationStateTimeline({ status }) {
  const currentIndex = ORDER.indexOf(status);
  const isApproved = status === ApplicationStatus.APPROVED;
  const isRejected = status === ApplicationStatus.REJECTED;
  const isWithdrawn = status === ApplicationStatus.WITHDRAWN;

  return (
    <div className="bo-stepper bo-stepper-horizontal">
      {ORDER.map((step, idx) => {
        let state = 'pending';
        if (currentIndex >= 0 && idx < currentIndex) {
          state = 'done';
        } else if (currentIndex >= 0 && idx === currentIndex) {
          // Approved is terminal — render the final marker as done, not active.
          state = isApproved ? 'done' : 'active';
        }
        const isLast = idx === ORDER.length - 1;
        return (
          <div
            key={step}
            className={`bo-step ${state}`}
            style={{ flex: 1 }}
          >
            {!isLast && <span className="bo-step-connector" />}
            <div className="bo-step-marker">
              {state === 'done' ? <i className="bi bi-check-lg" /> : idx + 1}
            </div>
            <div className="bo-step-body">
              <div className="bo-step-name">{LABELS[step]}</div>
            </div>
          </div>
        );
      })}
      {(isRejected || isWithdrawn) && (
        <div className="ms-3 align-self-center">
          <span className="badge bg-danger-subtle text-danger-emphasis">
            <i className="bi bi-x-circle me-1" />
            {isRejected ? 'Rejected' : 'Withdrawn'}
          </span>
        </div>
      )}
    </div>
  );
}
