package com.broker.onboard.Module_7.Exception;

public class DuplicateConsentException extends RuntimeException {

    public DuplicateConsentException(String applicationId, Object consentType) {
        super("A '" + consentType + "' consent already exists for application '" + applicationId + "'. "
                + "Each application can only have one consent per type. Use PUT to update the existing one.");
    }
}
