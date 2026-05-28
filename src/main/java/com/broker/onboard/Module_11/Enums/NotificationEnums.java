package com.broker.onboard.Module_11.Enums;

public final class NotificationEnums {

    public enum NotificationCategory {
        PENDENCY,
        ESIGN,
        AML,
        APPROVAL
    }

    // Do NOT make this public
     public enum NotificationStatus {
        UNREAD,
        READ,
        DISMISSED
    }
}