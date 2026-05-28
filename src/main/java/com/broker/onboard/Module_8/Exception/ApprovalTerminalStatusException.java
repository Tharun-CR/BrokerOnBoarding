package com.broker.onboard.Module_8.Exception;

public class ApprovalTerminalStatusException extends RuntimeException {

    public ApprovalTerminalStatusException(String status) {
        super("Cannot record an approval for an application in '" + status + "' status. "
                + "Approvals are only allowed for applications that are not yet in a terminal state (APPROVED, REJECTED, WITHDRAWN).");
    }
}
