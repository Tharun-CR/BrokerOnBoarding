import { useMemo, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import {
  useOnboardReports,
  useFunnelSummary,
  useDropOffSummary,
  useTATSummary,
  useGenerateOnboardReport,
  usePublishOnboardReport,
  useDeleteOnboardReport,
} from '../../hooks/useOnboardReports';
import {
  ScopeType,
  ScopeTypeLabel,
  ReportStatus,
  ReportStatusLabel,
  ReportStatusBadgeClass,
  DropOffStageLabel,
  DropOffStageBadgeClass,
} from '../../utils/onboardReport';

const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const fmtPct = (n) => (typeof n === 'number' ? `${n.toFixed(1)}%` : '—');
const fmtNum = (n) => (typeof n === 'number' ? n.toFixed(1) : '—');

const SCOPE_VALUE_OPTIONS = {
  [ScopeType.CHANNEL]: ['DIRECT', 'PARTNER', 'BRANCH'],
  [ScopeType.PRODUCT]: ['INDIVIDUAL', 'MINOR', 'NRI', 'HUF', 'CORPORATE'],
};

const SCOPE_VALUE_HINT = {
  [ScopeType.CHANNEL]: 'Where the prospect signed up.',
  [ScopeType.PRODUCT]: 'Applicant type.',
  [ScopeType.PERIOD]: 'Calendar quarter (e.g. 2026-Q2).',
};

const SCOPE_ICON = {
  [ScopeType.CHANNEL]: 'bi-broadcast',
  [ScopeType.PERIOD]: 'bi-calendar3',
  [ScopeType.PRODUCT]: 'bi-box-seam',
};

const isValidPeriod = (value) => /^\d{4}-Q[1-4]$/.test(String(value).trim());

function KpiCard({ label, value, icon, hint }) {
  return (
    <div className="bo-stat-card h-100">
      <div
        className="bo-dropzone-icon"
        style={{ width: 44, height: 44, marginBottom: '0.875rem' }}
      >
        <i className={`bi ${icon}`} />
      </div>
      <div className="bo-stat-value">{value ?? '—'}</div>
      <p className="bo-stat-label mb-0">{label}</p>
      {hint && (
        <div className="small text-body-secondary mt-2" style={{ minHeight: 0 }}>
          {hint}
        </div>
      )}
    </div>
  );
}

function CardHeader({ title, subtitle, right }) {
  return (
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
      <div style={{ minWidth: 0 }}>
        <h3 className="bo-upload-card-title mb-1">{title}</h3>
        {subtitle && (
          <p className="bo-upload-card-desc mb-0" style={{ marginBottom: 0 }}>
            {subtitle}
          </p>
        )}
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="col-6 col-lg-3">
      <div
        className="rounded p-3 h-100"
        style={{
          background: 'var(--bo-bg-surface)',
          border: '1px solid var(--bo-border-subtle)',
          minWidth: 0,
        }}
      >
        <div className="text-body-secondary small text-truncate">{label}</div>
        <div
          className="fs-3 fw-semibold mt-1"
          style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--bo-text-primary)' }}
        >
          {value ?? 0}
        </div>
      </div>
    </div>
  );
}

function FunnelCard({ scopeType, onScopeChange }) {
  const { data, isLoading, isError } = useFunnelSummary(scopeType);
  return (
    <div className="bo-upload-card h-100" style={{ marginBottom: 0 }}>
      <CardHeader
        title="Funnel summary"
        subtitle="Totals and rates across all reports in this scope."
        right={
          <div className="d-flex flex-wrap gap-2" role="group">
            {Object.values(ScopeType).map((s) => {
              const active = scopeType === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onScopeChange(s)}
                  className="btn btn-sm d-inline-flex align-items-center gap-1"
                  style={
                    active
                      ? {
                          background: 'var(--bo-aurora-cyan)',
                          color: '#04121a',
                          borderColor: 'var(--bo-aurora-cyan)',
                          fontWeight: 600,
                          borderRadius: 999,
                        }
                      : {
                          background: 'var(--bo-bg-surface)',
                          color: 'var(--bo-text-primary)',
                          borderColor: 'var(--bo-border-default)',
                          borderRadius: 999,
                        }
                  }
                >
                  <i className={`bi ${SCOPE_ICON[s]}`} />
                  {ScopeTypeLabel[s]}
                </button>
              );
            })}
          </div>
        }
      />
      {isLoading ? (
        <div className="d-flex justify-content-center py-4">
          <div className="spinner-border text-primary" />
        </div>
      ) : isError || !data ? (
        <p className="bo-upload-card-desc mb-0">No funnel data.</p>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <Metric label="Starts" value={data.totalStarts} />
            <Metric label="Submissions" value={data.totalSubmissions} />
            <Metric label="Approvals" value={data.totalApprovals} />
            <Metric label="Rejections" value={data.totalRejections} />
          </div>
          <div className="row g-3 small">
            <RateChip label="Submission" value={data.overallSubmissionRate} />
            <RateChip label="Approval" value={data.overallApprovalRate} />
            <RateChip label="Rejection" value={data.overallRejectionRate} />
            <RateChip label="Avg e-sign" value={data.avgESignRate} />
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3 mt-3 small text-body-secondary">
            <span>
              Avg turnaround:{' '}
              <strong className="text-body">{fmtNum(data.avgTAT)} days</strong>
            </span>
            {data.primaryDropOffStage && (
              <span className="d-inline-flex align-items-center gap-2">
                Biggest drop-off at
                <span
                  className={`badge ${
                    DropOffStageBadgeClass[data.primaryDropOffStage] ?? 'bg-light'
                  }`}
                >
                  {DropOffStageLabel[data.primaryDropOffStage] ?? data.primaryDropOffStage}
                </span>
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function RateChip({ label, value }) {
  return (
    <div className="col-6 col-md-3">
      <div
        className="d-flex flex-column rounded p-2"
        style={{
          background: 'var(--bo-bg-surface)',
          border: '1px solid var(--bo-border-subtle)',
          minWidth: 0,
        }}
      >
        <span
          className="text-body-secondary text-truncate"
          style={{ fontSize: '0.75rem' }}
        >
          {label}
        </span>
        <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
          {fmtPct(value)}
        </strong>
      </div>
    </div>
  );
}

function DropOffCard() {
  const { data, isLoading } = useDropOffSummary();
  return (
    <div className="bo-upload-card h-100" style={{ marginBottom: 0 }}>
      <CardHeader
        title="Drop-off mix"
        subtitle="Where applicants are leaving the funnel."
      />
      {isLoading ? (
        <div className="d-flex justify-content-center py-4">
          <div className="spinner-border text-primary" />
        </div>
      ) : !data || data.length === 0 ? (
        <p className="bo-upload-card-desc mb-0">No drop-off data.</p>
      ) : (
        <div className="vstack gap-3">
          {data.map((d) => {
            const pct = typeof d.percentage === 'number' ? d.percentage : 0;
            return (
              <div key={d.dropOffStage}>
                <div className="d-flex justify-content-between align-items-center small mb-1">
                  <span className="d-inline-flex align-items-center gap-2">
                    <span
                      className={`badge ${
                        DropOffStageBadgeClass[d.dropOffStage] ?? 'bg-light'
                      }`}
                    >
                      {DropOffStageLabel[d.dropOffStage] ?? d.dropOffStage}
                    </span>
                    <span className="text-body-secondary">{d.count} reports</span>
                  </span>
                  <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{pct.toFixed(1)}%</strong>
                </div>
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuenow={pct}
                  style={{ height: 8 }}
                >
                  <div className="progress-bar" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TATLookupCard() {
  const [input, setInput] = useState('');
  const [active, setActive] = useState('');
  const { data, isLoading } = useTATSummary(active, !!active);

  return (
    <div className="bo-upload-card" style={{ marginBottom: 0 }}>
      <CardHeader
        title="Turnaround time"
        subtitle="See how long applications take for a specific channel, period, or product."
      />
      <div className="row g-3 align-items-start">
        <div className="col-12 col-md-5">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search" />
            </span>
            <input
              className="form-control"
              placeholder="Scope value (e.g. DIRECT, 2026-Q2)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setActive(input.trim());
                }
              }}
            />
            <button
              type="button"
              className="bo-btn-dark"
              disabled={!input.trim()}
              onClick={() => setActive(input.trim())}
            >
              Lookup
            </button>
          </div>
        </div>
        <div className="col-12 col-md-7">
          {!active ? (
            <p className="bo-upload-card-desc mb-0">
              Enter a value above to see its turnaround stats.
            </p>
          ) : isLoading ? (
            <div className="d-flex justify-content-center py-2">
              <div className="spinner-border spinner-border-sm text-primary" />
            </div>
          ) : !data ? (
            <p className="bo-upload-card-desc mb-0">No TAT data for "{active}".</p>
          ) : (
            <div className="row g-2 small">
              <TATStat label="Scope" value={data.scopeValue} />
              <TATStat label="Reports" value={data.totalReports} />
              <TATStat label="Avg" value={fmtNum(data.averageTAT)} />
              <TATStat label="Min" value={fmtNum(data.minTAT)} />
              <TATStat label="Max" value={fmtNum(data.maxTAT)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TATStat({ label, value }) {
  return (
    <div className="col-6 col-md">
      <div
        className="rounded p-2 h-100"
        style={{
          background: 'var(--bo-bg-surface)',
          border: '1px solid var(--bo-border-subtle)',
          minWidth: 0,
        }}
      >
        <div
          className="text-body-secondary text-truncate"
          style={{ fontSize: '0.75rem' }}
        >
          {label}
        </div>
        <div className="fw-semibold text-truncate" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {value}
        </div>
      </div>
    </div>
  );
}

function GenerateReportCard({ defaultGeneratedBy }) {
  const generate = useGenerateOnboardReport();
  const [scopeType, setScopeType] = useState(ScopeType.CHANNEL);
  const [scopeValue, setScopeValue] = useState(
    SCOPE_VALUE_OPTIONS[ScopeType.CHANNEL][0],
  );
  const [periodInput, setPeriodInput] = useState('');

  const handleScopeTypeChange = (next) => {
    setScopeType(next);
    if (next === ScopeType.PERIOD) {
      setScopeValue(periodInput);
    } else {
      setScopeValue(SCOPE_VALUE_OPTIONS[next][0]);
    }
  };

  const periodInvalid =
    scopeType === ScopeType.PERIOD && periodInput && !isValidPeriod(periodInput);
  const submitDisabled =
    generate.isPending ||
    !scopeValue ||
    (scopeType === ScopeType.PERIOD && !isValidPeriod(scopeValue));

  const handleSubmit = (e) => {
    e.preventDefault();
    generate.mutate({
      scopeType,
      scopeValue: scopeValue.trim(),
      generatedBy: defaultGeneratedBy || 'admin',
    });
  };

  return (
    <form className="bo-upload-card" style={{ marginBottom: 0 }} onSubmit={handleSubmit}>
      <CardHeader
        title={
          <span className="d-inline-flex align-items-center gap-2">
            <i className="bi bi-lightning-charge-fill text-warning" />
            Generate a new report
          </span>
        }
        subtitle="Pick a scope, then create a snapshot from the latest application data."
      />
      <div className="row g-3">
        <div className="col-12 col-md-4">
          <label className="form-label small mb-1">Scope type</label>
          <select
            className="form-select"
            value={scopeType}
            onChange={(e) => handleScopeTypeChange(e.target.value)}
          >
            {Object.values(ScopeType).map((s) => (
              <option key={s} value={s}>
                {ScopeTypeLabel[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12 col-md-5">
          <label className="form-label small mb-1">Scope value</label>
          {scopeType === ScopeType.PERIOD ? (
            <input
              className={`form-control ${periodInvalid ? 'is-invalid' : ''}`}
              placeholder="2026-Q2"
              value={periodInput}
              onChange={(e) => {
                setPeriodInput(e.target.value);
                setScopeValue(e.target.value);
              }}
            />
          ) : (
            <select
              className="form-select"
              value={scopeValue}
              onChange={(e) => setScopeValue(e.target.value)}
            >
              {SCOPE_VALUE_OPTIONS[scopeType].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
          {periodInvalid && (
            <div className="invalid-feedback d-block">
              Expected format YYYY-QN (e.g. 2026-Q2).
            </div>
          )}
          <div className="form-text">{SCOPE_VALUE_HINT[scopeType]}</div>
        </div>
        <div className="col-12 col-md-3">
          <label
            className="form-label small mb-1 d-none d-md-block invisible"
            aria-hidden="true"
          >
            &nbsp;
          </label>
          <button
            type="submit"
            className="bo-btn-dark w-100"
            disabled={submitDisabled}
          >
            {generate.isPending ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Generating…
              </>
            ) : (
              <>
                <i className="bi bi-play-fill me-1" />
                Generate
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

function ReportRow({ report, onPublish, onDelete, busyId }) {
  const isBusy = busyId === report.reportId;
  return (
    <tr>
      <td>
        <div className="font-monospace small">{report.reportId}</div>
        <div className="text-body-secondary" style={{ fontSize: '0.75rem' }}>
          {formatDate(report.generatedDate)}
        </div>
      </td>
      <td className="text-nowrap">
        <span
          className="badge me-1"
          style={{
            background: 'var(--bo-text-primary)',
            color: 'var(--bs-body-bg)',
            fontWeight: 600,
          }}
        >
          {ScopeTypeLabel[report.scopeType] ?? report.scopeType}
        </span>
        <span className="fw-semibold">{report.scopeValue}</span>
      </td>
      <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {report.starts}
      </td>
      <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {report.submissions}
      </td>
      <td className="text-end text-success-emphasis fw-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {report.approvals}
      </td>
      <td className="text-end text-danger-emphasis fw-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {report.rejections}
      </td>
      <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {fmtNum(report.tat)}
      </td>
      <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {fmtPct(report.eSignRate)}
      </td>
      <td className="text-nowrap">
        {report.dropOffStage && (
          <span
            className={`badge ${
              DropOffStageBadgeClass[report.dropOffStage] ?? 'bg-light'
            }`}
          >
            {DropOffStageLabel[report.dropOffStage] ?? report.dropOffStage}
          </span>
        )}
      </td>
      <td className="text-nowrap">
        <span
          className={`badge ${
            ReportStatusBadgeClass[report.reportStatus] ?? 'bg-light'
          }`}
        >
          {ReportStatusLabel[report.reportStatus] ?? report.reportStatus}
        </span>
      </td>
      <td className="text-end text-nowrap">
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={isBusy || report.reportStatus === ReportStatus.PUBLISHED}
            onClick={() => onPublish(report.reportId)}
            title="Publish"
          >
            <i className="bi bi-send-check" />
          </button>
          <button
            type="button"
            className="btn btn-outline-danger"
            disabled={isBusy}
            onClick={() => onDelete(report.reportId)}
            title="Delete"
          >
            <i className="bi bi-trash" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function AdminAuditPage() {
  const { user } = useAuth();
  const [funnelScope, setFunnelScope] = useState(ScopeType.CHANNEL);
  const [filterScopeType, setFilterScopeType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const { data: reports, isLoading, isError } = useOnboardReports();
  const publish = usePublishOnboardReport();
  const remove = useDeleteOnboardReport();

  const list = useMemo(() => (Array.isArray(reports) ? reports : []), [reports]);

  const counts = useMemo(() => {
    const total = list.length;
    const published = list.filter((r) => r.reportStatus === ReportStatus.PUBLISHED).length;
    const generated = list.filter((r) => r.reportStatus === ReportStatus.GENERATED).length;
    const draft = list.filter((r) => r.reportStatus === ReportStatus.DRAFT).length;
    return { total, published, generated, draft };
  }, [list]);

  const filtered = useMemo(
    () =>
      list.filter((r) => {
        if (filterScopeType && r.scopeType !== filterScopeType) return false;
        if (filterStatus && r.reportStatus !== filterStatus) return false;
        return true;
      }),
    [list, filterScopeType, filterStatus],
  );

  const busyId = publish.isPending
    ? publish.variables
    : remove.isPending
      ? remove.variables
      : null;

  const handleDelete = (id) => {
    if (window.confirm(`Delete report ${id}? This cannot be undone.`)) {
      remove.mutate(id);
    }
  };

  return (
    <div
      className="vstack gap-4"
      style={{
        minWidth: 0,
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
      }}
    >
      <div>
        <h2 className="bo-hero-title" style={{ fontSize: '1.75rem' }}>
          Audit &amp; reporting
        </h2>
        <p className="bo-hero-subtitle mb-0" style={{ fontSize: '0.95rem' }}>
          Track onboarding pipeline health and generate snapshot reports.
        </p>
      </div>

      {/* KPI strip */}
      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <KpiCard
            label="Total reports"
            value={counts.total}
            icon="bi-file-earmark-text"
          />
        </div>
        <div className="col-6 col-lg-3">
          <KpiCard
            label="Published"
            value={counts.published}
            icon="bi-send-check"
          />
        </div>
        <div className="col-6 col-lg-3">
          <KpiCard
            label="Ready to publish"
            value={counts.generated}
            icon="bi-lightning"
          />
        </div>
        <div className="col-6 col-lg-3">
          <KpiCard
            label="Drafts"
            value={counts.draft}
            icon="bi-pencil-square"
          />
        </div>
      </div>

      {/* Primary action: generate from live data */}
      <GenerateReportCard
        defaultGeneratedBy={user?.email ?? user?.name ?? 'admin'}
      />

      {/* Funnel + Drop-off side by side */}
      <div className="row g-3">
        <div className="col-12 col-xl-7" style={{ minWidth: 0 }}>
          <FunnelCard scopeType={funnelScope} onScopeChange={setFunnelScope} />
        </div>
        <div className="col-12 col-xl-5" style={{ minWidth: 0 }}>
          <DropOffCard />
        </div>
      </div>

      {/* TAT lookup */}
      <TATLookupCard />

      {/* Reports table */}
      <div className="bo-upload-card" style={{ marginBottom: 0 }}>
        <CardHeader
          title="All reports"
          subtitle={
            list.length === 0
              ? 'No reports yet.'
              : `Showing ${filtered.length} of ${list.length}.`
          }
          right={
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <select
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={filterScopeType}
                onChange={(e) => setFilterScopeType(e.target.value)}
                aria-label="Filter by scope type"
              >
                <option value="">All scopes</option>
                {Object.values(ScopeType).map((s) => (
                  <option key={s} value={s}>
                    {ScopeTypeLabel[s]}
                  </option>
                ))}
              </select>
              <select
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="">All statuses</option>
                {Object.values(ReportStatus).map((s) => (
                  <option key={s} value={s}>
                    {ReportStatusLabel[s]}
                  </option>
                ))}
              </select>
            </div>
          }
        />

        {isLoading ? (
          <div className="d-flex justify-content-center py-4">
            <div className="spinner-border text-primary" />
          </div>
        ) : isError ? (
          <p className="bo-upload-card-desc mb-0">Failed to load reports.</p>
        ) : filtered.length === 0 ? (
          <div className="text-center text-body-secondary py-4">
            <i className="bi bi-inbox" style={{ fontSize: '2rem', opacity: 0.5 }} />
            <p className="mt-2 mb-0">No reports match the current filters.</p>
          </div>
        ) : (
          <div
            className="table-responsive rounded"
            style={{
              border: '1px solid var(--bo-border-subtle)',
              maxWidth: '100%',
            }}
          >
            <table className="table align-middle mb-0">
              <thead>
                <tr
                  className="small text-body-secondary"
                  style={{
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    fontSize: '0.7rem',
                  }}
                >
                  <th>Report</th>
                  <th>Scope</th>
                  <th className="text-end">Starts</th>
                  <th className="text-end">Subm.</th>
                  <th className="text-end">Appr.</th>
                  <th className="text-end">Rej.</th>
                  <th className="text-end">TAT</th>
                  <th className="text-end">E-sign</th>
                  <th>Drop-off</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <ReportRow
                    key={r.reportId}
                    report={r}
                    onPublish={(id) => publish.mutate(id)}
                    onDelete={handleDelete}
                    busyId={busyId}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
