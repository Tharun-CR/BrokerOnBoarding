import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';

import { useProfile, useSubmitProfile } from '../../hooks/useProfile';
import {
  AnnualIncomeBand,
  AnnualIncomeBandLabel,
  BankVerificationStatus,
  Gender,
  MaritalStatus,
  ResidentialStatus,
  VerificationMethod,
} from '../../utils/profile';

const nomineeSchema = z.object({
  name: z.string().min(1, 'Required'),
  relationship: z.string().min(1, 'Required'),
  sharePct: z.coerce.number().min(0).max(100),
  guardianName: z.string().optional().or(z.literal('')),
});

const schema = z
  .object({
    investorProfile: z.object({
      dob: z.string().min(1, 'DOB required'),
      gender: z.enum(Object.values(Gender)),
      maritalStatus: z.enum(Object.values(MaritalStatus)),
      occupation: z.string().min(1, 'Required'),
      annualIncomeBand: z.enum(Object.values(AnnualIncomeBand)),
      politicallyExposed: z.boolean().optional().default(false),
      residentialStatus: z.enum(Object.values(ResidentialStatus)),
    }),
    fatca: z.object({
      taxResidency: z.string().min(1, 'Required'),
      tin: z.string().optional().or(z.literal('')),
      declaration: z.string().optional().or(z.literal('')),
    }),
    nominees: z.array(nomineeSchema).min(0),
    bankLink: z.object({
      accountNumberMasked: z
        .string()
        .min(4, 'Required')
        .regex(/^[X\d*]+\d{4}$/, 'Use format XXXX1234'),
      ifscIban: z
        .string()
        .min(1, 'Required')
        .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC'),
      verificationMethod: z.enum(Object.values(VerificationMethod)),
    }),
  })
  .refine(
    (data) => {
      if (!data.nominees || data.nominees.length === 0) return true;
      const sum = data.nominees.reduce(
        (acc, n) => acc + (Number(n.sharePct) || 0),
        0,
      );
      return Math.abs(sum - 100) < 0.001;
    },
    {
      message: 'Nominee shares must sum to exactly 100%',
      path: ['nominees'],
    },
  );

const defaultProfile = {
  investorProfile: {
    dob: '',
    gender: Gender.Unspecified,
    maritalStatus: MaritalStatus.Single,
    occupation: '',
    annualIncomeBand: AnnualIncomeBand.LT_2L,
    politicallyExposed: false,
    residentialStatus: ResidentialStatus.Resident,
  },
  fatca: { taxResidency: 'IN', tin: '', declaration: '' },
  nominees: [],
  bankLink: {
    accountNumberMasked: '',
    ifscIban: '',
    verificationMethod: VerificationMethod.API,
  },
};

export default function ProfileFormPage() {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  const existing = useProfile(applicationId);
  const submit = useSubmitProfile(applicationId);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultProfile,
  });

  useEffect(() => {
    if (existing.data) {
      reset({
        investorProfile: {
          ...defaultProfile.investorProfile,
          ...(existing.data.investorProfile ?? {}),
        },
        fatca: { ...defaultProfile.fatca, ...(existing.data.fatca ?? {}) },
        nominees: existing.data.nominees ?? [],
        bankLink: { ...defaultProfile.bankLink, ...(existing.data.bankLink ?? {}) },
      });
    }
  }, [existing.data, reset]);

  const { fields, append, remove } = useFieldArray({ control, name: 'nominees' });
  const watchedNominees = watch('nominees') ?? [];
  const shareSum = watchedNominees.reduce(
    (acc, n) => acc + (Number(n?.sharePct) || 0),
    0,
  );

  const onSubmit = async (values) => {
    const payload = {
      applicationId,
      investorProfile: { ...values.investorProfile, applicationId },
      fatca: {
        applicationId,
        taxResidencyJSON: JSON.stringify({ country: values.fatca.taxResidency }),
        tiNsJSON: values.fatca.tin
          ? JSON.stringify({ tin: values.fatca.tin })
          : null,
        declarationsJSON: values.fatca.declaration
          ? JSON.stringify({ declaration: values.fatca.declaration })
          : null,
      },
      nominees: values.nominees.map((n) => ({ ...n, applicationId })),
      bankLink: {
        ...values.bankLink,
        applicationId,
        verificationStatus: BankVerificationStatus.Pending,
      },
    };
    await submit.mutateAsync(payload);
    navigate(`/onboard/${applicationId}/risk`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="vstack gap-3">
      <div className="bo-upload-card">
        <h3 className="bo-upload-card-title">Investor information</h3>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Date of birth</label>
            <input
              type="date"
              className={`form-control ${errors.investorProfile?.dob ? 'is-invalid' : ''}`}
              {...register('investorProfile.dob')}
            />
            {errors.investorProfile?.dob && (
              <div className="invalid-feedback">
                {errors.investorProfile.dob.message}
              </div>
            )}
          </div>
          <div className="col-md-4">
            <label className="form-label">Gender</label>
            <select className="form-select" {...register('investorProfile.gender')}>
              {Object.values(Gender).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Marital status</label>
            <select
              className="form-select"
              {...register('investorProfile.maritalStatus')}
            >
              {Object.values(MaritalStatus).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Occupation</label>
            <input
              className={`form-control ${errors.investorProfile?.occupation ? 'is-invalid' : ''}`}
              {...register('investorProfile.occupation')}
            />
            {errors.investorProfile?.occupation && (
              <div className="invalid-feedback">
                {errors.investorProfile.occupation.message}
              </div>
            )}
          </div>
          <div className="col-md-3">
            <label className="form-label">Income band</label>
            <select
              className="form-select"
              {...register('investorProfile.annualIncomeBand')}
            >
              {Object.values(AnnualIncomeBand).map((b) => (
                <option key={b} value={b}>
                  {AnnualIncomeBandLabel[b]}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Residential status</label>
            <select
              className="form-select"
              {...register('investorProfile.residentialStatus')}
            >
              {Object.values(ResidentialStatus).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="pep"
                {...register('investorProfile.politicallyExposed')}
              />
              <label htmlFor="pep" className="form-check-label">
                Politically exposed person
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="bo-upload-card">
        <h3 className="bo-upload-card-title">FATCA</h3>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Tax residency</label>
            <input
              className={`form-control ${errors.fatca?.taxResidency ? 'is-invalid' : ''}`}
              {...register('fatca.taxResidency')}
            />
            {errors.fatca?.taxResidency && (
              <div className="invalid-feedback">
                {errors.fatca.taxResidency.message}
              </div>
            )}
          </div>
          <div className="col-md-4">
            <label className="form-label">TIN (optional)</label>
            <input className="form-control" {...register('fatca.tin')} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Declaration (optional)</label>
            <input className="form-control" {...register('fatca.declaration')} />
          </div>
        </div>
      </div>

      <div className="bo-upload-card">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h3 className="bo-upload-card-title mb-0">Nominees</h3>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() =>
              append({
                name: '',
                relationship: '',
                sharePct: 0,
                guardianName: '',
              })
            }
          >
            <i className="bi bi-plus-lg me-1" />
            Add nominee
          </button>
        </div>
        {fields.length === 0 ? (
          <p className="bo-upload-card-desc mb-0">
            You can skip nominees, or add one or more — total share must equal 100%.
          </p>
        ) : (
          <div className="vstack gap-3">
            {fields.map((field, idx) => (
              <div key={field.id} className="border rounded p-3">
                <div className="row g-2">
                  <div className="col-md-4">
                    <label className="form-label small">Name</label>
                    <input
                      className={`form-control ${errors.nominees?.[idx]?.name ? 'is-invalid' : ''}`}
                      {...register(`nominees.${idx}.name`)}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small">Relationship</label>
                    <input
                      className={`form-control ${errors.nominees?.[idx]?.relationship ? 'is-invalid' : ''}`}
                      {...register(`nominees.${idx}.relationship`)}
                    />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small">Share %</label>
                    <input
                      type="number"
                      step="0.01"
                      className={`form-control ${errors.nominees?.[idx]?.sharePct ? 'is-invalid' : ''}`}
                      {...register(`nominees.${idx}.sharePct`)}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small">Guardian (if minor)</label>
                    <input
                      className="form-control"
                      {...register(`nominees.${idx}.guardianName`)}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-danger mt-2"
                  onClick={() => remove(idx)}
                >
                  <i className="bi bi-trash me-1" />
                  Remove
                </button>
              </div>
            ))}
            <div className="d-flex justify-content-between small">
              <span>Total share</span>
              <strong
                className={
                  Math.abs(shareSum - 100) < 0.001
                    ? 'text-success'
                    : 'text-danger'
                }
              >
                {shareSum.toFixed(2)} %
              </strong>
            </div>
            {errors.nominees?.message && (
              <div className="alert alert-danger py-2 mb-0">
                {errors.nominees.message}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bo-upload-card">
        <h3 className="bo-upload-card-title">Bank account</h3>
        <div className="row g-3">
          <div className="col-md-5">
            <label className="form-label">Account number (masked)</label>
            <input
              className={`form-control ${errors.bankLink?.accountNumberMasked ? 'is-invalid' : ''}`}
              placeholder="XXXX1234"
              {...register('bankLink.accountNumberMasked')}
            />
            {errors.bankLink?.accountNumberMasked && (
              <div className="invalid-feedback">
                {errors.bankLink.accountNumberMasked.message}
              </div>
            )}
          </div>
          <div className="col-md-4">
            <label className="form-label">IFSC</label>
            <input
              className={`form-control ${errors.bankLink?.ifscIban ? 'is-invalid' : ''}`}
              placeholder="HDFC0001234"
              {...register('bankLink.ifscIban')}
            />
            {errors.bankLink?.ifscIban && (
              <div className="invalid-feedback">
                {errors.bankLink.ifscIban.message}
              </div>
            )}
          </div>
          <div className="col-md-3">
            <label className="form-label">Verification</label>
            <select
              className="form-select"
              {...register('bankLink.verificationMethod')}
            >
              {Object.values(VerificationMethod).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button
          type="submit"
          className="bo-btn-dark"
          disabled={isSubmitting || submit.isPending}
        >
          {submit.isPending ? 'Saving…' : 'Save & continue'}
          <i className="bi bi-arrow-right" />
        </button>
      </div>
    </form>
  );
}
