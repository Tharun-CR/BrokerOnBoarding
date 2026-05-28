import {
  ApplicationStatus,
  ApplicationStatusLabel,
} from '../../utils/applicationStatus';
import {
  ApplicantType,
  ApplicantTypeLabel,
} from '../../utils/applicantType';

export default function ApplicationFilters({
  status,
  onStatusChange,
  applicantType,
  onApplicantTypeChange,
}) {
  return (
    <div className="d-flex gap-3 flex-wrap mb-3">
      <div>
        <label className="form-label small text-body-secondary mb-1">
          Status
        </label>
        <select
          className="form-select form-select-sm"
          value={status ?? ''}
          onChange={(e) => onStatusChange?.(e.target.value || null)}
        >
          <option value="">All</option>
          {Object.values(ApplicationStatus).map((s) => (
            <option key={s} value={s}>
              {ApplicationStatusLabel[s]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="form-label small text-body-secondary mb-1">
          Applicant type
        </label>
        <select
          className="form-select form-select-sm"
          value={applicantType ?? ''}
          onChange={(e) => onApplicantTypeChange?.(e.target.value || null)}
        >
          <option value="">All</option>
          {Object.values(ApplicantType).map((t) => (
            <option key={t} value={t}>
              {ApplicantTypeLabel[t]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
