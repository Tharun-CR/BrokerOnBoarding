import { useMemo, useState } from 'react';

import { useAuditLogs } from '../../hooks/useAuditLogs';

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
    second: '2-digit',
  });
};

const ACTION_BADGE = (action) => {
  if (!action) return 'bg-light';
  const up = action.toUpperCase();
  if (up.includes('SUCCESS') || up.includes('REGISTERED') || up.includes('CREATED')) {
    return 'bg-success-subtle text-success-emphasis';
  }
  if (up.includes('FAILED') || up.includes('ERROR') || up.includes('REJECT')) {
    return 'bg-danger-subtle text-danger-emphasis';
  }
  if (up.includes('LOGIN')) {
    return 'bg-info-subtle text-info-emphasis';
  }
  return 'bg-secondary-subtle';
};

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

function KpiCard({ label, value, icon }) {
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
    </div>
  );
}

function Row({ log }) {
  return (
    <tr>
      <td className="text-nowrap text-body-secondary small">
        {formatDate(log.timestamp)}
      </td>
      <td>
        <div className="fw-semibold" style={{ color: 'var(--bo-text-primary)' }}>
          {log.userName ?? (log.userId ? `User #${log.userId}` : 'System')}
        </div>
        {log.userEmail && (
          <div className="text-body-secondary small">{log.userEmail}</div>
        )}
        {log.userRole && (
          <span
            className="badge mt-1"
            style={{
              background: 'var(--bo-text-primary)',
              color: 'var(--bs-body-bg)',
              fontWeight: 600,
              letterSpacing: '0.02em',
            }}
          >
            {log.userRole}
          </span>
        )}
      </td>
      <td>
        <span className={`badge ${ACTION_BADGE(log.action)}`}>{log.action}</span>
      </td>
      <td className="text-body-secondary">{log.resource ?? '—'}</td>
      <td
        className="small"
        style={{ maxWidth: 360, wordBreak: 'break-word' }}
      >
        {log.metadata ?? <span className="text-body-secondary">—</span>}
      </td>
    </tr>
  );
}

export default function AdminAuditLogsPage() {
  const { data, isLoading, isError } = useAuditLogs();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const list = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const actions = useMemo(
    () => Array.from(new Set(list.map((l) => l.action).filter(Boolean))).sort(),
    [list],
  );

  const roles = useMemo(
    () => Array.from(new Set(list.map((l) => l.userRole).filter(Boolean))).sort(),
    [list],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((l) => {
      if (actionFilter && l.action !== actionFilter) return false;
      if (roleFilter && l.userRole !== roleFilter) return false;
      if (q) {
        const haystack = [
          l.userName,
          l.userEmail,
          l.action,
          l.resource,
          l.metadata,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [list, search, actionFilter, roleFilter]);

  const counts = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();
    const todayCount = list.filter(
      (l) => new Date(l.timestamp).getTime() >= todayMs,
    ).length;
    const failures = list.filter((l) =>
      (l.action ?? '').toUpperCase().includes('FAILED'),
    ).length;
    const successes = list.filter((l) =>
      (l.action ?? '').toUpperCase().includes('SUCCESS'),
    ).length;
    return { total: list.length, today: todayCount, failures, successes };
  }, [list]);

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
          Audit logs
        </h2>
        <p className="bo-hero-subtitle mb-0" style={{ fontSize: '0.95rem' }}>
          Every authentication, registration, and identity event captured by the
          system.
        </p>
      </div>

      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <KpiCard label="Total events" value={counts.total} icon="bi-journal-text" />
        </div>
        <div className="col-6 col-lg-3">
          <KpiCard label="Today" value={counts.today} icon="bi-clock-history" />
        </div>
        <div className="col-6 col-lg-3">
          <KpiCard
            label="Logins succeeded"
            value={counts.successes}
            icon="bi-check-circle"
          />
        </div>
        <div className="col-6 col-lg-3">
          <KpiCard
            label="Failures"
            value={counts.failures}
            icon="bi-exclamation-octagon"
          />
        </div>
      </div>

      <div className="bo-upload-card" style={{ marginBottom: 0 }}>
        <CardHeader
          title="Activity timeline"
          subtitle={
            list.length === 0
              ? 'No events recorded yet.'
              : `Showing ${filtered.length} of ${list.length}.`
          }
          right={
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <div
                className="input-group input-group-sm"
                style={{ width: 240 }}
              >
                <span className="input-group-text">
                  <i className="bi bi-search" />
                </span>
                <input
                  className="form-control"
                  placeholder="Search user, action, metadata…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                aria-label="Filter by action"
              >
                <option value="">All actions</option>
                {actions.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <select
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by role"
              >
                <option value="">All roles</option>
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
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
          <p className="bo-upload-card-desc mb-0">Failed to load audit logs.</p>
        ) : filtered.length === 0 ? (
          <div className="text-center text-body-secondary py-4">
            <i className="bi bi-inbox" style={{ fontSize: '2rem', opacity: 0.5 }} />
            <p className="mt-2 mb-0">No events match the current filters.</p>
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
                  <th>When</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <Row key={log.auditId} log={log} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
