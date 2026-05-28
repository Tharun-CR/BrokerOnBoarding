package com.broker.onboard.Module_7.Exception;

public class ConsentVersionConflictException extends RuntimeException {

    public ConsentVersionConflictException(String consentId) {
        super("Consent '" + consentId + "' was updated by another request at the same time. "
                + "Please fetch the latest version and resubmit your changes.");
    }
}
