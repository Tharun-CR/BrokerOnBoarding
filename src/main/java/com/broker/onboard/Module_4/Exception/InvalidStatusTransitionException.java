package com.broker.onboard.Module_4.Exception;

public class InvalidStatusTransitionException extends RuntimeException {

    public InvalidStatusTransitionException(String applicationId, String fromStatus, String toStatus) {
        super("Cannot transition application '" + applicationId + "' from status '" + fromStatus
                + "' to '" + toStatus + "'.");
    }
}
