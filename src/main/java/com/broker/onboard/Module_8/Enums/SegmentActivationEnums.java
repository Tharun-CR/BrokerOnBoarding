package com.broker.onboard.Module_8.Enums;

/**
 * Holder for SegmentActivation-related enums.
 */
public final class SegmentActivationEnums {

    private SegmentActivationEnums() {
    }

    /** Trading/investment segment types. */
    public enum Segment {
        Equity,
        Cash,
        FO,
        Currency,
        Commodity,
        MF,
        Bonds
    }

    /** Activation status for a segment. */
    public enum ActivationStatus {
        Active,
        Inactive
    }
}