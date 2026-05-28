import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import AddressMatchBadge from '../../components/broker/AddressMatchBadge';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';
import {
  useAddressCheck,
  useRunAddressCheck,
} from '../../hooks/useAddressChecks';
import { useDocuments } from '../../hooks/useDocuments';
import { DocTypeLabel } from '../../utils/docType';
import {
  MatchResult,
  MatchResultLabel,
} from '../../utils/matchResult';

const schema = z.object({
  line1: z.string().min(1, 'Line 1 required'),
  city: z.string().min(1, 'City required'),
  state: z.string().min(1, 'State required'),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  country: z.string().min(2, 'Country code required').max(3, 'Use ISO code'),
  matchResult: z.enum([
    MatchResult.EXACT,
    MatchResult.PARTIAL,
    MatchResult.NO_MATCH,
  ]),
});

export default function AddressCheckPage() {
  const { applicationId } = useParams();
  const check = useAddressCheck(applicationId);
  const docsQuery = useDocuments(applicationId);
  const run = useRunAddressCheck(applicationId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { country: 'IN', matchResult: MatchResult.EXACT },
  });

  const onSubmit = (values) => {
    run.mutate(values, {
      onSuccess: () =>
        reset({ country: 'IN', matchResult: MatchResult.EXACT }),
    });
  };

  const latest = check.data;
  const addr = latest?.address ?? null;
  const documents = Array.isArray(docsQuery.data) ? docsQuery.data : [];

  return (
    <div className="container py-4">
      <h2 className="h4 mb-1">Address verification</h2>
      <p className="text-muted small">
        Compare the address declared by the applicant against the supporting
        documents below, then record your verdict.
      </p>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6 className="card-title mb-2">
                <i className="bi bi-file-earmark-text me-2" />
                Supporting documents
              </h6>
              {docsQuery.isLoading ? (
                <p className="text-muted small mb-0">Loading documents…</p>
              ) : documents.length === 0 ? (
                <p className="text-muted small mb-0">
                  No documents have been uploaded yet — there is nothing to
                  cross-check against.
                </p>
              ) : (
                <ul className="list-group list-group-flush">
                  {documents.map((d) => (
                    <li
                      key={d.documentId ?? d.id}
                      className="list-group-item d-flex justify-content-between align-items-center px-0"
                    >
                      <div>
                        <div className="fw-semibold small">
                          {DocTypeLabel[d.docType] ?? d.docType}
                        </div>
                        <small className="text-muted">
                          {d.fileName ?? d.fileUri?.split(/[\\/]/).pop() ?? '—'}
                        </small>
                      </div>
                      <VerificationStatusPill status={d.verificationStatus} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <h6>Latest verdict</h6>
          {check.isLoading ? (
            <p className="text-muted">Loading…</p>
          ) : !latest ? (
            <div className="text-center py-4 text-muted">
              <i className="bi bi-inbox fs-3 d-block mb-2" />
              No address check has been recorded yet.
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="fw-semibold">
                      {addr
                        ? `${addr.line1 ?? '—'}, ${addr.city ?? ''} ${addr.pincode ?? ''}${
                            addr.country ? ` (${addr.country})` : ''
                          }`
                        : 'Stored address (raw)'}
                    </div>
                    {addr?.state && (
                      <small className="text-muted">{addr.state}</small>
                    )}
                  </div>
                  <AddressMatchBadge result={latest.matchResult} />
                </div>
                <small className="text-muted bo-tabular d-block">
                  Checked at:{' '}
                  {latest.checkedAt
                    ? new Date(latest.checkedAt).toLocaleString()
                    : '—'}
                </small>
                <p className="small text-muted mt-2 mb-0">
                  Re-running the check overwrites this record — the backend
                  stores one address check per application.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="col-12 col-lg-5">
          <form
            className="card shadow-sm"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="card-body">
              <h6 className="card-title">
                <i className="bi bi-pencil-square me-2" />
                Record verdict
              </h6>
              <p className="text-muted small">
                Type the address as it appears on the supporting document, then
                pick how well it matches the applicant&apos;s declared address.
              </p>

              {[
                { name: 'line1', label: 'Address Line 1' },
                { name: 'city', label: 'City' },
                { name: 'state', label: 'State' },
                { name: 'pincode', label: 'Pincode' },
                { name: 'country', label: 'Country (ISO)' },
              ].map(({ name, label }) => (
                <div className="mb-2" key={name}>
                  <label className="form-label small">{label}</label>
                  <input
                    className={`form-control form-control-sm ${
                      errors[name] ? 'is-invalid' : ''
                    }`}
                    {...register(name)}
                  />
                  {errors[name] && (
                    <div className="invalid-feedback">{errors[name].message}</div>
                  )}
                </div>
              ))}

              <div className="mb-2">
                <label className="form-label small">Match result</label>
                <select
                  className={`form-select form-select-sm ${
                    errors.matchResult ? 'is-invalid' : ''
                  }`}
                  {...register('matchResult')}
                >
                  <option value={MatchResult.EXACT}>
                    {MatchResultLabel[MatchResult.EXACT]}
                  </option>
                  <option value={MatchResult.PARTIAL}>
                    {MatchResultLabel[MatchResult.PARTIAL]}
                  </option>
                  <option value={MatchResult.NO_MATCH}>
                    {MatchResultLabel[MatchResult.NO_MATCH]}
                  </option>
                </select>
                {errors.matchResult && (
                  <div className="invalid-feedback">
                    {errors.matchResult.message}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-sm mt-2"
                disabled={run.isPending}
              >
                {run.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" />
                    Saving…
                  </>
                ) : (
                  'Save verdict'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
