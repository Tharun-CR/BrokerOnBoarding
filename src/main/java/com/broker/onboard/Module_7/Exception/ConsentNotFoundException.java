package com.broker.onboard.Module_7.Exception;

import com.broker.onboard.Module_7.Enums.ConsentEnums.ConsentType;

public class ConsentNotFoundException extends RuntimeException {

    // GET – looking up a record by ID
    public ConsentNotFoundException(String consentId) {
        super("Consent with ID '" + consentId + "' was not found. "
                + "Please verify the ID and try again.");
    }

    // PUT by type – no consent of this type exists for the application
    public ConsentNotFoundException(String applicationId, ConsentType type) {
        super("No '" + type + "' consent found for application '" + applicationId + "'. "
                + "Use POST /api/consents/applications/" + applicationId + "/consents to create it first.");
    }

    // PUT by ID – tried to update a non-existent record
    public static ConsentNotFoundException forUpdate(String id) {
        return new ConsentNotFoundException(
                "Cannot update — Consent with ID '" + id + "' does not exist. "
                        + "Please check the ID before attempting an update.", true);
    }

    // DELETE – tried to delete a non-existent record
    public static ConsentNotFoundException forDelete(String id) {
        return new ConsentNotFoundException(
                "Cannot delete — Consent with ID '" + id + "' does not exist. "
                        + "It may have already been deleted.", true);
    }

    // Internal constructor used by static factory methods (avoids duplicate String constructor)
    private ConsentNotFoundException(String message, boolean fromFactory) {
        super(message);
    }
}
