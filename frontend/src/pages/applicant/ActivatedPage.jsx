import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useDepositoryRefs } from '../../hooks/useDepository';
import { useActiveSegments } from '../../hooks/useSegmentActivations';
import { DepositoryStatus } from '../../utils/depository';
import DepositoryStatusPill from '../../components/depository/DepositoryStatusPill';

export default function ActivatedPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { data: dpRefs = [] } = useDepositoryRefs(applicationId);
  const { data: segments = [] } = useActiveSegments(applicationId);
  const ref = dpRefs[0];
  const activationComplete =
    ref?.status === DepositoryStatus.MAPPED && segments.length > 0;

  useEffect(() => {
    if (!activationComplete) return undefined;
    const t = setTimeout(() => navigate('/trade', { replace: true }), 1800);
    return () => clearTimeout(t);
  }, [activationComplete, navigate]);

  return (
    <div className="vstack gap-3">
      <div className="bo-upload-card text-center">
        <div className="bo-dropzone-icon mx-auto mb-3" style={{ width: 56, height: 56 }}>
          <i className="bi bi-stars" style={{ fontSize: '1.5rem' }} />
        </div>
        <h2 className="bo-hero-title" style={{ fontSize: '1.4rem' }}>
          You&apos;re ready to trade
        </h2>
        <p className="bo-hero-subtitle">
          Your account is approved and activated. Save your DP ID and BO ID for
          your records.
        </p>
        <Link
          to="/trade"
          className="btn btn-primary d-inline-flex align-items-center gap-2"
          style={{ marginTop: 8 }}
        >
          Open trading dashboard <i className="bi bi-arrow-right" />
        </Link>
        {activationComplete && (
          <p
            className="mb-0 mt-3"
            style={{
              color: 'var(--bo-text-tertiary)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.75rem',
              letterSpacing: '0.06em',
            }}
          >
            Redirecting you to your dashboard…
          </p>
        )}
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="bo-upload-card">
            <h3 className="bo-upload-card-title">Depository</h3>
            {!ref ? (
              <p className="bo-upload-card-desc mb-0">
                Awaiting depository mapping.
              </p>
            ) : (
              <dl className="row mb-0">
                <dt className="col-4 text-body-secondary">Status</dt>
                <dd className="col-8">
                  <DepositoryStatusPill status={ref.status} />
                </dd>
                <dt className="col-4 text-body-secondary">DP ID</dt>
                <dd className="col-8">{ref.dpId ?? '—'}</dd>
                <dt className="col-4 text-body-secondary">BO ID</dt>
                <dd className="col-8">{ref.boId ?? '—'}</dd>
              </dl>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="bo-upload-card">
            <h3 className="bo-upload-card-title">Active segments</h3>
            {segments.length === 0 ? (
              <p className="bo-upload-card-desc mb-0">
                Segment activation in progress.
              </p>
            ) : (
              <ul className="list-unstyled mb-0">
                {segments.map((s) => (
                  <li key={s.segmentId} className="mb-1">
                    <i className="bi bi-check-circle text-success me-2" />
                    {s.segment}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
