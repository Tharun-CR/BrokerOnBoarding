package com.broker.onboard.Module_7.Exception;

public class ConsentDeleteNotAllowedException extends RuntimeException {

    public ConsentDeleteNotAllowedException(String consentId, Object consentType) {
        super("Cannot delete the '" + consentType + "' consent (ID: '" + consentId + "') because it is the only granted "
                + "consent of this type for the application. "
                + "This consent is required for the application to proceed to submission.");
    }
}
