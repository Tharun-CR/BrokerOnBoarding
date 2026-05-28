package com.broker.onboard.Module_8.Enums;

/**
 * Holder for ReviewTask-related enums.
 */
public final class ReviewTaskEnums {

    private ReviewTaskEnums() {
        // utility class; prevent instantiation
    }

    /** Type of review task to be performed. */
    public enum TaskType {
        KYCReview,
        AMLReview,
        ComplianceReview,
        VideoIPV,     // In-Person Verification over video
        BankVerify
    }

    /** Current status of a task. */
    public enum TaskStatus {
        Open,
        InProgress,
        Completed
    }
}