package com.broker.onboard.Module_4.Exception;

public class ApplicationNotSubmittedException extends RuntimeException {

    public ApplicationNotSubmittedException(String applicationId, String currentStatus) {
        super("Application '" + applicationId + "' is currently in '" + currentStatus + "' status and cannot be escalated. "
                + "The application must be in SUBMITTED or UNDER_REVIEW status before an AML escalation can be raised.");
    }
}
