import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { VerificationStatus } from '../../utils/verificationStatus';

const schema = z.object({
  verificationStatus: z.enum([
    VerificationStatus.VERIFIED,
    VerificationStatus.REJECTED,
  ]),
  notes: z
    .string()
    .min(10, 'Notes must be at least 10 characters')
    .max(500, 'Notes must be 500 characters or fewer'),
});

export default function ComplianceDecisionForm({
  onSubmit,
  isSubmitting,
  disabled,
  disabledReason,
  // Verify-specific gate: even when the form is overall enabled (all docs
  // reviewed), Compliance can only flip KYC to VERIFIED when every
  // pre-decision check has passed. Reject stays available regardless.
  verifyAllowed = true,
  verifyBlockedReason,
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      verificationStatus: verifyAllowed
        ? VerificationStatus.VERIFIED
        : VerificationStatus.REJECTED,
      notes: '',
    },
  });

  const selected = watch('verificationStatus');
  const submittingVerify = selected === VerificationStatus.VERIFIED;
  const blockSubmit = submittingVerify && !verifyAllowed;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card shadow-sm">
      <div className="card-body">
        <h5 className="card-title">
          <i className="bi bi-shield-check me-2" />
          Compliance Decision
        </h5>

        <fieldset disabled={disabled} className="mb-3">
          <legend className="form-label fw-semibold fs-6">Decision</legend>
          <div className="form-check">
            <input
              id="status-verified"
              type="radio"
              className="form-check-input"
              value={VerificationStatus.VERIFIED}
              disabled={!verifyAllowed}
              {...register('verificationStatus')}
            />
            <label
              className={`form-check-label ${verifyAllowed ? '' : 'text-body-secondary'}`}
              htmlFor="status-verified"
            >
              Mark as Verified
              {!verifyAllowed && (
                <i
                  className="bi bi-lock-fill ms-1 small"
                  title={verifyBlockedReason ?? 'Verify blocked'}
                />
              )}
            </label>
          </div>
          <div className="form-check">
            <input
              id="status-rejected"
              type="radio"
              className="form-check-input"
              value={VerificationStatus.REJECTED}
              {...register('verificationStatus')}
            />
            <label className="form-check-label" htmlFor="status-rejected">
              Reject
            </label>
          </div>
        </fieldset>

        <div className="mb-3">
          <label htmlFor="notes" className="form-label fw-semibold">
            Notes <span className="text-danger">*</span>
          </label>
          <textarea
            id="notes"
            rows="4"
            disabled={disabled}
            className={`form-control ${errors.notes ? 'is-invalid' : ''}`}
            placeholder="Explain the decision (min 10 characters)"
            {...register('notes')}
          />
          {errors.notes && (
            <div className="invalid-feedback">{errors.notes.message}</div>
          )}
        </div>

        {disabled && disabledReason && (
          <div className="alert alert-warning py-2">
            <i className="bi bi-exclamation-triangle me-1" />
            {disabledReason}
          </div>
        )}

        {!disabled && blockSubmit && verifyBlockedReason && (
          <div className="alert alert-warning py-2">
            <i className="bi bi-exclamation-triangle me-1" />
            {verifyBlockedReason}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={disabled || isSubmitting || blockSubmit}
        >
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-1" />
              Submitting…
            </>
          ) : (
            'Submit Decision'
          )}
        </button>
      </div>
    </form>
  );
}
