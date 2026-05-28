package com.broker.onboard.Module_8.Enums;

/**
 * Holder for Approval-related enums.
 */
public final class ApprovalEnums {

    private ApprovalEnums() {
        // utility class; prevent instantiation
    }

    /** Decision taken on the application. */
    public enum Decision {
        Approve,
        Reject,
        Query
    }
}