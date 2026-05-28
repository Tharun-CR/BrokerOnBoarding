import { useState } from 'react';

import { useCreateApproval } from '../../hooks/useApproval';
import { useAuth } from '../../context/AuthContext';
import { Decision, DecisionLabel } from '../../utils/approval';

export default function ApprovalDecisionForm({
  applicationId,
  allowedDecisions = [Decision.Approve, Decision.Reject, Decision.Query],
  disabled = false,
}) {
  const { user } = useAuth();
  const [decision, setDecision] = useState(allowedDecisions[0]);
  const [remarks, setRemarks] = useState('');
  const create = useCreateApproval(applicationId);

  const onSubmit = async (e) => {
    e.preventDefault();
    await create.mutateAsync({
      decision,
      decisionBy: user?.email ?? user?.name,
      decisionDate: new Date().toISOString().slice(0, 10),
      remarks: remarks || null,
    });
    setRemarks('');
  };

  return (
    <form className="bo-upload-card" onSubmit={onSubmit}>
      <h3 className="bo-upload-card-title">Record decision</h3>
      <div className="d-flex gap-2 flex-wrap mb-3">
        {allowedDecisions.map((d) => (
          <button
            key={d}
            type="button"
            className={`btn btn-sm ${decision === d ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setDecision(d)}
            disabled={disabled}
          >
            {DecisionLabel[d]}
          </button>
        ))}
      </div>
      <div className="mb-3">
        <label className="form-label">Remarks</label>
        <textarea
          rows={3}
          className="form-control"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          disabled={disabled}
        />
      </div>
      <button
        type="submit"
        className="bo-btn-dark"
        disabled={disabled || create.isPending}
      >
        {create.isPending ? 'Saving…' : 'Submit decision'}
      </button>
    </form>
  );
}
