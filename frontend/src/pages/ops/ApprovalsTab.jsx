import { useOutletContext } from 'react-router-dom';

import { useApprovals, useDeleteApproval } from '../../hooks/useApproval';
import ApprovalDecisionForm from '../../components/approval/ApprovalDecisionForm';
import ApprovalHistoryTable from '../../components/approval/ApprovalHistoryTable';
import { Decision } from '../../utils/approval';
import {
  ApplicationStatus,
  ApplicationStatusLabel,
} from '../../utils/applicationStatus';

// Final approve/reject is Admin's authority. Ops and Compliance see history only.
export default function ApprovalsTab() {
  const { application, terminal, viewerRole } = useOutletContext();
  const { data: list = [], isLoading } = useApprovals(application.applicationId);
  const del = useDeleteApproval(application.applicationId);

  const isAdmin = viewerRole === 'ADMIN';
  const allowed = [Decision.Approve, Decision.Reject, Decision.Query];

  return (
    <div className="row g-3">
      <div className="col-md-7">
        <div className="bo-upload-card">
          <h3 className="bo-upload-card-title">Decisions</h3>
          {isLoading ? (
            <div className="spinner-border text-primary" />
          ) : (
            <ApprovalHistoryTable approvals={list} />
          )}
          {isAdmin && !terminal && list.length > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-link text-danger mt-2 p-0"
              disabled={del.isPending}
              onClick={() => del.mutate(list[list.length - 1].approvalId)}
            >
              <i className="bi bi-trash me-1" />
              Delete most recent
            </button>
          )}
        </div>
      </div>
      <div className="col-md-5">
        {terminal ? (
          <div className="bo-upload-card">
            <h3 className="bo-upload-card-title">
              <i
                className={`bi me-2 ${
                  application.statusApplication === ApplicationStatus.APPROVED
                    ? 'bi-check-circle-fill text-success'
                    : 'bi-slash-circle text-body-secondary'
                }`}
              />
              {ApplicationStatusLabel[application.statusApplication] ??
                application.statusApplication}
            </h3>
            <p className="bo-upload-card-desc mb-0">
              This application has reached a terminal state — no further
              decisions can be recorded. The history on the left captures the
              full audit trail.
            </p>
          </div>
        ) : isAdmin ? (
          <ApprovalDecisionForm
            applicationId={application.applicationId}
            allowedDecisions={allowed}
          />
        ) : (
          <div className="bo-upload-card">
            <h3 className="bo-upload-card-title">Final approval</h3>
            <p className="bo-upload-card-desc mb-0">
              Only Admin can approve, reject, or query the application. This
              tab is read-only for your role.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
