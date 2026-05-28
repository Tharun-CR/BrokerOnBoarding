package com.broker.onboard.Module_8.Exception;

public class ApprovalFieldRequiredException extends RuntimeException {

    public ApprovalFieldRequiredException(String fieldName) {
        super("'" + fieldName + "' is required to record an approval. "
                + "Please provide a value for this field and try again.");
    }
}
