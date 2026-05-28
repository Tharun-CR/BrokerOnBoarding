package com.broker.onboard.Module_4.Exception;

public class AmlEscalationNotFoundException extends RuntimeException {

    // GET – looking up a record by ID
    public AmlEscalationNotFoundException(Long id) {
        super("AML Escalation with ID '" + id + "' was not found. "
                + "Please verify the ID and try again.");
    }

    // PUT – tried to update a non-existent record
    public static AmlEscalationNotFoundException forUpdate(Long id) {
        return new AmlEscalationNotFoundException(
                "Cannot update — AML Escalation with ID '" + id + "' does not exist. "
                        + "Please check the ID before attempting an update.");
    }

    // DELETE – tried to delete a non-existent record
    public static AmlEscalationNotFoundException forDelete(Long id) {
        return new AmlEscalationNotFoundException(
                "Cannot delete — AML Escalation with ID '" + id + "' does not exist. "
                        + "It may have already been deleted.");
    }

    // DECIDE – tried to record a decision on a non-existent record
    public static AmlEscalationNotFoundException forDecide(Long id) {
        return new AmlEscalationNotFoundException(
                "Cannot record decision — AML Escalation with ID '" + id + "' does not exist. "
                        + "Please verify the escalation ID.");
    }

    private AmlEscalationNotFoundException(String message) {
        super(message);
    }
}
