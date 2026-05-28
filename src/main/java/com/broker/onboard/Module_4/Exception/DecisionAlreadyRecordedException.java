package com.broker.onboard.Module_4.Exception;

public class DecisionAlreadyRecordedException extends RuntimeException {

    public DecisionAlreadyRecordedException(Object decision) {
        super("A decision of '" + decision + "' has already been recorded for this escalation. "
                + "Once a decision is made, it cannot be changed.");
    }
}
