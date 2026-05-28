package com.broker.onboard.Module_4.Exception;

public class DuplicateEscalationException extends RuntimeException {

    public DuplicateEscalationException(String applicationId) {
        super("An open (undecided) escalation already exists for application '" + applicationId + "'. "
                + "Resolve or close the existing escalation before creating a new one.");
    }
}
