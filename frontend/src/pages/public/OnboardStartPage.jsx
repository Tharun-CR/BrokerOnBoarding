import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';

import { useCreateProspect } from '../../hooks/useApplications';
import { Channel, ChannelLabel } from '../../utils/channel';
import {
  ApplicantType,
  ApplicantTypeLabel,
} from '../../utils/applicantType';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be exactly 10 digits'),
  referralCode: z.string().optional(),
  channel: z.enum(Object.values(Channel)),
  applicantType: z.enum(Object.values(ApplicantType)),
});

export default function OnboardStartPage() {
  const navigate = useNavigate();
  const createProspect = useCreateProspect();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      channel: Channel.DIRECT,
      applicantType: ApplicantType.INDIVIDUAL,
    },
  });

  const onSubmit = async (values) => {
    const { applicantType, ...payload } = values;
    const result = await createProspect.mutateAsync({ payload, applicantType });
    if (result?.applicationId) {
      navigate(`/kyc/${result.applicationId}/init`, { replace: true });
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 720 }}>
      <div className="bo-upload-card">
        <span className="bo-hero-pill mb-3">
          <i className="bi bi-stars" />
          Start onboarding
        </span>
        <h1 className="bo-hero-title">Open your account</h1>
        <p className="bo-hero-subtitle">
          Tell us a few details to start your application. You&apos;ll continue
          with KYC, profile, and signature steps.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="vstack gap-3 mt-3">
          <div>
            <label className="form-label">Full name</label>
            <input
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              placeholder="As per PAN"
              {...register('name')}
            />
            {errors.name && (
              <div className="invalid-feedback">{errors.name.message}</div>
            )}
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                {...register('email')}
              />
              {errors.email && (
                <div className="invalid-feedback">{errors.email.message}</div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label">Phone</label>
              <input
                inputMode="numeric"
                maxLength={10}
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                {...register('phone')}
              />
              {errors.phone && (
                <div className="invalid-feedback">{errors.phone.message}</div>
              )}
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Channel</label>
              <select className="form-select" {...register('channel')}>
                {Object.values(Channel).map((c) => (
                  <option key={c} value={c}>
                    {ChannelLabel[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Applicant type</label>
              <select className="form-select" {...register('applicantType')}>
                {Object.values(ApplicantType).map((t) => (
                  <option key={t} value={t}>
                    {ApplicantTypeLabel[t]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Referral code (optional)</label>
            <input className="form-control" {...register('referralCode')} />
          </div>

          <button
            type="submit"
            className="bo-btn-dark"
            disabled={isSubmitting || createProspect.isPending}
          >
            {createProspect.isPending ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Creating…
              </>
            ) : (
              <>
                Continue
                <i className="bi bi-arrow-right" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
