package com.broker.onboard.Module_7.Exception;

public class ConsentFieldRequiredException extends RuntimeException {

    public ConsentFieldRequiredException(String fieldName) {
        super("'" + fieldName + "' is required and must be provided in the request body. "
                + "Valid values — consentType: [Communication, Research, TPP, Sharing], granted: [Yes, No].");
    }
}
