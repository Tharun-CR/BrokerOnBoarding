import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { useCreateEscalation } from '../../hooks/useAml';
import { EscalationSeverity } from '../../utils/aml';

const schema = z.object({
  applicationId: z.string().min(1, 'Required'),
  severity: z.enum(Object.values(EscalationSeverity)),
  assignedTo: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined)),
  notes: z.string().optional(),
});

export default function AmlNewPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const create = useCreateEscalation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      applicationId: params.get('appId') ?? '',
      severity: EscalationSeverity.Medium,
    },
  });

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      assignedTo: values.assignedTo == null ? null : values.assignedTo,
    };
    const result = await create.mutateAsync(payload);
    if (result?.escalationId) {
      navigate(`/compliance/aml/${result.escalationId}`);
    }
  };

  return (
    <div className="container py-3" style={{ maxWidth: 720 }}>
      <h2 className="bo-hero-title" style={{ fontSize: '1.4rem' }}>
        Raise AML escalation
      </h2>
      <form onSubmit={handleSubmit(onSubmit)} className="bo-upload-card vstack gap-3">
        <div>
          <label className="form-label">Application ID</label>
          <input
            className={`form-control ${errors.applicationId ? 'is-invalid' : ''}`}
            {...register('applicationId')}
          />
          {errors.applicationId && (
            <div className="invalid-feedback">{errors.applicationId.message}</div>
          )}
        </div>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Severity</label>
            <select className="form-select" {...register('severity')}>
              {Object.values(EscalationSeverity).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Assigned to (user id)</label>
            <input
              type="number"
              className="form-control"
              {...register('assignedTo')}
            />
          </div>
        </div>
        <div>
          <label className="form-label">Notes</label>
          <textarea className="form-control" rows={3} {...register('notes')} />
        </div>
        <button
          type="submit"
          className="bo-btn-dark align-self-end"
          disabled={isSubmitting || create.isPending}
        >
          {create.isPending ? 'Saving…' : 'Raise escalation'}
        </button>
      </form>
    </div>
  );
}
