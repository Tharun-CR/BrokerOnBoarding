package com.broker.onboard.Module_4.Exception;

public class EscalationDeleteNotAllowedException extends RuntimeException {

    public EscalationDeleteNotAllowedException(Long id, Object decision) {
        super("AML Escalation with ID '" + id + "' cannot be deleted because a decision of '" + decision
                + "' has already been recorded. Decided escalations are permanent audit records.");
    }
}
