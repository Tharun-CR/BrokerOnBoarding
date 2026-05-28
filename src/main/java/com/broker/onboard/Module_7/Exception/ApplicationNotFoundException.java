package com.broker.onboard.Module_7.Exception;

public class ApplicationNotFoundException extends RuntimeException {

    public ApplicationNotFoundException(String applicationId) {
        super("No application found with ID '" + applicationId + "'. "
                + "Please verify the applicationId and try again.");
    }
}
