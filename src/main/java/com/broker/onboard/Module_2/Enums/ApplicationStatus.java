package com.broker.onboard.Module_2.Enums;

public enum ApplicationStatus {
    DRAFT,
    SUBMITTED,
    UNDER_REVIEW,
    APPROVED,
    REJECTED,
    WITHDRAWN;

    public boolean canTransitionTo(ApplicationStatus target) {
        if (this == target) return true;
        switch (this) {
            case DRAFT:
                return target == SUBMITTED || target == WITHDRAWN;
            case SUBMITTED:
                return target == UNDER_REVIEW || target == WITHDRAWN;
            case UNDER_REVIEW:
                return target == APPROVED || target == REJECTED || target == WITHDRAWN;
            case APPROVED:
            case REJECTED:
            case WITHDRAWN:
            default:
                return false; // terminal
        }
    }

    public boolean isTerminal() {
        return this == APPROVED || this == REJECTED || this == WITHDRAWN;
    }
}