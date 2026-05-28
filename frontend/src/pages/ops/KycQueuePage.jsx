import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueries } from '@tanstack/react-query';

import KycModeBadge from '../../components/broker/KycModeBadge';
import VerificationStatusPill from '../../components/broker/VerificationStatusPill';
import { useKycByStatus } from '../../hooks/useKycRecord';
import { getApplication } from '../../services/applicationApi';
import {
  VerificationStatus,
  VerificationStatusLabel,
} from '../../utils/verificationStatus';
import { KycMode, KycModeLabel } from '../../utils/kycMode';
import { RequiredDocsByMode } from '../../utils/docType';

const STATUS_OPTIONS = [
  VerificationStatus.PENDING,
  VerificationStatus.VERIFIED,
  VerificationStatus.REJECTED,
];

const MODE_OPTIONS = [
  { value: 'ALL', label: 'All modes' },
  { value: KycMode.EKYC, label: KycModeLabel[KycMode.EKYC] },
  { value: KycMode.OFFLINE, label: KycModeLabel[KycMode.OFFLINE] },
  { value: KycMode.VIDEO_IPV, label: KycModeLabel[KycMode.VIDEO_IPV] },
];

const TIME_OPTIONS = [
  { value: 'ALL', label: 'Any time' },
  { value: 'TODAY', label: 'Today', hours: 24, todayOnly: true },
  { value: '24H', label: 'Last 24h', hours: 24 },
  { value: '7D', label: 'Last 7 days', hours: 24 * 7 },
];

const relativeTime = (iso) => {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  const diffMs = Date.now() - then;
  const mins = Math.round(diffMs / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

const docCountText = (record) => {
  const required = RequiredDocsByMode[record.kycMode] ?? [];
  const uploaded = Array.isArray(record.documents)
    ? record.documents.length
    : (record.uploadedDocCount ?? 0);
  return `${uploaded} of ${required.length} uploaded`;
};

export default function KycQueuePage({
  title = 'KYC review queue',
  subtitle = 'Pick an application to verify documents and run address checks.',
  rowTarget = (applicationId) => `/ops/kyc/${applicationId}/review`,
  actionLabel = 'Review',
}) {
  const navigate = useNavigate();
  const [status, setStatus] = useState(VerificationStatus.PENDING);
  const [modeFilter, setModeFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('ALL');

  const { data, isLoading, isError } = useKycByStatus(status);

  const rows = Array.isArray(data) ? data : [];

  const filtered = useMemo(() => {
    let out = rows;
    if (modeFilter !== 'ALL') {
      out = out.filter((r) => r.kycMode === modeFilter);
    }
    if (timeFilter !== 'ALL') {
      const opt = TIME_OPTIONS.find((t) => t.value === timeFilter);
      const cutoff = Date.now() - opt.hours * 3_600_000;
      out = out.filter((r) => {
        if (!r.submittedAt) return false;
        const t = new Date(r.submittedAt).getTime();
        if (opt.todayOnly) {
          const today = new Date();
          const start = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
          ).getTime();
          return t >= start;
        }
        return t >= cutoff;
      });
    }
    return out;
  }, [rows, modeFilter, timeFilter]);

  // Backfill applicant identity from the application/prospect endpoint —
  // the KYC list response only carries kycMode/status/applicationId. Queries
  // share keys with useApplication so the cache is reused everywhere.
  const appQueries = useQueries({
    queries: filtered.map((r) => ({
      queryKey: ['application', r.applicationId],
      queryFn: () => getApplication(r.applicationId),
      enabled: !!r.applicationId,
      staleTime: 60_000,
    })),
  });
  const applicantByAppId = useMemo(() => {
    const out = {};
    appQueries.forEach((q, i) => {
      const appId = filtered[i]?.applicationId;
      if (!appId) return;
      const prospect = q.data?.prospect;
      out[appId] = {
        name: prospect?.fullName ?? prospect?.name ?? null,
        email: prospect?.email ?? null,
        loading: q.isLoading,
      };
    });
    return out;
  }, [appQueries, filtered]);

  return (
    <>
      <h1 className="bo-hero-title">{title}</h1>
      <p className="bo-hero-subtitle">{subtitle}</p>

      <div className="d-flex gap-3 flex-wrap mb-3">
        <div>
          <label className="form-label small mb-1">Status</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 160 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {VerificationStatusLabel[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label small mb-1">Mode</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 180 }}
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
          >
            {MODE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label small mb-1">Submitted</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 180 }}
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            {TIME_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <p className="text-muted">Loading…</p>}
      {isError && (
        <div className="alert alert-danger">Failed to load queue.</div>
      )}
      {!isLoading && !isError && filtered.length === 0 && (
        <div className="bo-empty">
          <div className="bo-empty-icon">
            <i className="bi bi-inbox" style={{ fontSize: '2.5rem' }} />
          </div>
          <p className="mb-0">No applications match these filters.</p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Applicant</th>
                <th>Mode</th>
                <th>Documents</th>
                <th>Status</th>
                <th>Submitted</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.applicationId}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(rowTarget(r.applicationId))}
                >
                  <td>
                    <span className="bo-mono">{r.applicationId}</span>
                  </td>
                  <td>
                    {(() => {
                      const info = applicantByAppId[r.applicationId];
                      const name = r.applicantName ?? info?.name;
                      const email = info?.email;
                      if (info?.loading && !name && !email) {
                        return <span className="text-muted small">…</span>;
                      }
                      if (!name && !email) return '—';
                      return (
                        <div className="d-flex flex-column">
                          {name && <span>{name}</span>}
                          {email && (
                            <span
                              className="small text-muted"
                              style={{ wordBreak: 'break-all' }}
                            >
                              {email}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </td>
                  <td>
                    <KycModeBadge mode={r.kycMode} />
                  </td>
                  <td className="small text-muted">{docCountText(r)}</td>
                  <td>
                    <VerificationStatusPill status={r.verificationStatus} />
                  </td>
                  <td className="bo-tabular small text-muted">
                    {relativeTime(r.submittedAt)}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(rowTarget(r.applicationId));
                      }}
                    >
                      {actionLabel}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
