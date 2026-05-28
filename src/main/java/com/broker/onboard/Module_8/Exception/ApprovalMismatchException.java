package com.broker.onboard.Module_8.Exception;

public class ApprovalMismatchException extends RuntimeException {

    public ApprovalMismatchException(Long approvalId, String applicationId) {
        super("Approval with ID '" + approvalId + "' does not belong to application '" + applicationId + "'. "
                + "Please verify both the approvalId and applicationId.");
    }
}
