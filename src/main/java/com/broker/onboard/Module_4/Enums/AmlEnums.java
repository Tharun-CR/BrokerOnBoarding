package com.broker.onboard.Module_4.Enums;

public final class AmlEnums {
    private AmlEnums() {}

    // AmlCheck enums — match spec: CheckType (Sanctions/PEP/AdverseMedia), Result (Clear/Match/Review)
    public enum AmlCheckType {
        Sanctions,
        PEP,
        AdverseMedia
    }

    public enum AmlResult {
        Clear,
        Match,
        Review
    }

    // AmlEscalation enums — match spec: Severity (Low/Medium/High)
    public enum EscalationSeverity {
        Low,
        Medium,
        High
    }

    public enum EscalationDecision {
        Clear,
        Reject,
        RequestInfo
    }
}
