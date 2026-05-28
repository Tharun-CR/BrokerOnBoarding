package com.broker.onboard.Module_7.Enums;

public final class AgreementEnums {

    private AgreementEnums() {
    }

    public enum AgreementType {
        AccountTnC,
        POA,
        RightsAndObligations,
        RiskDisclosure,
        KRA
    }

    public enum YesNo {
        Yes,
        No
    }

    public enum ESignStatus {
        Pending,
        Completed,
        Failed
    }
}