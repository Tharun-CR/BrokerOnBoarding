package com.broker.onboard.Module_4.Exception;

public class EscalationClosedException extends RuntimeException {

    public EscalationClosedException(Long id, Object decision) {
        super("Escalation '" + id + "' is closed with decision '" + decision + "'. "
                + "Closed escalations cannot be modified. Create a new escalation if needed.");
    }
}
