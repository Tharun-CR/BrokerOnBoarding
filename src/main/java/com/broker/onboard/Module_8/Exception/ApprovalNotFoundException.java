package com.broker.onboard.Module_8.Exception;

public class ApprovalNotFoundException extends RuntimeException {

    public ApprovalNotFoundException(Long approvalId) {
        super("No approval found with ID '" + approvalId + "'. "
                + "Please verify the approvalId and try again.");
    }

    public static ApprovalNotFoundException forUpdate(Long approvalId) {
        return new ApprovalNotFoundException("No approval found with ID '" + approvalId + "' to update. "
                + "Please verify the approvalId and try again.", true);
    }

    public static ApprovalNotFoundException forDelete(Long approvalId) {
        return new ApprovalNotFoundException("No approval found with ID '" + approvalId + "' to delete. "
                + "Please verify the approvalId and try again.", true);
    }

    private ApprovalNotFoundException(String message, boolean fromFactory) {
        super(message);
    }
}
