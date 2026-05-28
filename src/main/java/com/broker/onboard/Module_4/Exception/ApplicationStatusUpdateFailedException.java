package com.broker.onboard.Module_4.Exception;

public class ApplicationStatusUpdateFailedException extends RuntimeException {

    public ApplicationStatusUpdateFailedException(String applicationId, String targetStatus) {
        super("Failed to update status of application '" + applicationId + "' to '" + targetStatus
                + "'. The application may no longer exist.");
    }
}
