package com.broker.onboard.Module_4.Exception;

public class TerminalStatusException extends RuntimeException {

    public TerminalStatusException(String status) {
        super("Cannot create an escalation for an application in '" + status + "' status. "
                + "Escalations are only allowed for applications in SUBMITTED or UNDER_REVIEW status.");
    }
}
