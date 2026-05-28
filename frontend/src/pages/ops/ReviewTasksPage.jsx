import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import {
  useAllReviewTasks,
  useCompleteReviewTask,
  useReviewTasksByAssignee,
  useReviewTasksByStatus,
} from '../../hooks/useReviewTasks';
import {
  TaskStatus,
  TaskStatusBadgeClass,
  TaskType,
  TaskTypeLabel,
} from '../../utils/approval';

const SCOPE = Object.freeze({
  ALL: 'ALL',
  MINE: 'MINE',
});

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: TaskStatus.Open, label: 'Open' },
  { value: TaskStatus.InProgress, label: 'In progress' },
  { value: TaskStatus.Completed, label: 'Completed' },
];

const TYPE_OPTIONS = [
  { value: 'ALL', label: 'All types' },
  ...Object.values(TaskType).map((t) => ({ value: t, label: TaskTypeLabel[t] })),
];

const fmtDate = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return '—';
  }
};

export default function ReviewTasksPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const assignedTo = user?.email ?? user?.userId;

  const [scope, setScope] = useState(SCOPE.ALL);
  const [status, setStatus] = useState(TaskStatus.Open);
  const [typeFilter, setTypeFilter] = useState('ALL');

  // For ALL scope we hit the status endpoint when a specific status is picked,
  // and the list-all endpoint when status is "ALL". For MINE scope we hit
  // /assigned/{assignedTo} and filter client-side. The disabled queries are
  // gated by `enabled` so only one fires at a time.
  const allByStatus = useReviewTasksByStatus(
    scope === SCOPE.ALL && status !== 'ALL' ? status : null,
  );
  const allTasks = useAllReviewTasks();
  const myTasks = useReviewTasksByAssignee(scope === SCOPE.MINE ? assignedTo : null);

  const activeQuery =
    scope === SCOPE.MINE
      ? myTasks
      : status === 'ALL'
        ? allTasks
        : allByStatus;

  const { data, isLoading, isError } = activeQuery;
  const complete = useCompleteReviewTask();

  const rows = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const filtered = useMemo(() => {
    let out = rows;
    if (scope === SCOPE.MINE && status !== 'ALL') {
      out = out.filter((r) => r.status === status);
    }
    if (typeFilter !== 'ALL') {
      out = out.filter((r) => r.taskType === typeFilter);
    }
    return out;
  }, [rows, scope, status, typeFilter]);

  const counts = useMemo(
    () => ({
      open: rows.filter((r) => r.status === TaskStatus.Open).length,
      inProgress: rows.filter((r) => r.status === TaskStatus.InProgress).length,
      completed: rows.filter((r) => r.status === TaskStatus.Completed).length,
    }),
    [rows],
  );

  return (
    <>
      <h1 className="bo-hero-title">Review tasks</h1>
      <p className="bo-hero-subtitle">
        {scope === SCOPE.MINE
          ? `Tasks assigned to ${assignedTo ?? 'me'}.`
          : 'All review tasks across applications.'}{' '}
        Pick one to open the application&apos;s 360° view.
      </p>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${scope === SCOPE.ALL ? 'active' : ''}`}
            onClick={() => setScope(SCOPE.ALL)}
          >
            All tasks
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${scope === SCOPE.MINE ? 'active' : ''}`}
            onClick={() => setScope(SCOPE.MINE)}
            disabled={!assignedTo}
          >
            My tasks
          </button>
        </li>
      </ul>

      <div className="d-flex gap-2 flex-wrap mb-3">
        <span className="badge bg-warning-subtle text-warning-emphasis">
          Open: {counts.open}
        </span>
        <span className="badge bg-info-subtle text-info-emphasis">
          In progress: {counts.inProgress}
        </span>
        <span className="badge bg-success-subtle text-success-emphasis">
          Completed: {counts.completed}
        </span>
      </div>

      <div className="d-flex gap-3 flex-wrap mb-3">
        <div>
          <label className="form-label small mb-1">Status</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 180 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label small mb-1">Task type</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 200 }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <p className="text-muted">Loading…</p>}
      {isError && (
        <div className="alert alert-danger">Failed to load review tasks.</div>
      )}
      {!isLoading && !isError && filtered.length === 0 && (
        <div className="bo-empty">
          <div className="bo-empty-icon">
            <i className="bi bi-clipboard-check" style={{ fontSize: '2.5rem' }} />
          </div>
          <p className="mb-0">No tasks match these filters.</p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Task</th>
                <th>Application ID</th>
                <th>Assigned to</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Completed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const target = `/ops/applications/${t.applicationId}`;
                const isPendingComplete =
                  complete.isPending && complete.variables === t.taskId;
                return (
                  <tr
                    key={t.taskId}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(target)}
                  >
                    <td className="fw-semibold">
                      {TaskTypeLabel[t.taskType] ?? t.taskType}
                    </td>
                    <td>
                      <span className="bo-mono">{t.applicationId}</span>
                    </td>
                    <td className="small text-body-secondary">
                      {t.assignedTo ?? <em>Unassigned</em>}
                    </td>
                    <td
                      className="small text-body-secondary"
                      style={{ maxWidth: 260 }}
                    >
                      <div className="text-truncate">{t.notes ?? '—'}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          TaskStatusBadgeClass[t.status] ??
                          'bg-secondary-subtle text-secondary-emphasis'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="bo-tabular small text-body-secondary">
                      {fmtDate(t.completedDate)}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="d-flex gap-2">
                        {t.status !== TaskStatus.Completed && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            disabled={isPendingComplete}
                            onClick={() => complete.mutate(t.taskId)}
                          >
                            <i className="bi bi-check2 me-1" />
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => navigate(target)}
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
