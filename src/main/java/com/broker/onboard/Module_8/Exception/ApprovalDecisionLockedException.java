package com.broker.onboard.Module_8.Exception;

public class ApprovalDecisionLockedException extends RuntimeException {

    public ApprovalDecisionLockedException(Object decision) {
        super("A decision of '" + decision + "' has already been recorded for this approval. "
                + "Once a decision is made, it cannot be changed. "
                + "Only the decision maker, date, and remarks can be updated.");
    }
}
