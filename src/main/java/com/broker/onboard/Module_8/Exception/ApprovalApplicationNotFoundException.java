package com.broker.onboard.Module_8.Exception;

public class ApprovalApplicationNotFoundException extends RuntimeException {

    public ApprovalApplicationNotFoundException(String applicationId) {
        super("No application found with ID '" + applicationId + "'. "
                + "Please verify the applicationId and try again.");
    }
}
