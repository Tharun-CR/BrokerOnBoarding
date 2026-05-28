package com.broker.onboard.Module_7.Exception;

public class InvalidGrantedDateException extends RuntimeException {

    public InvalidGrantedDateException() {
        super("'grantedDate' cannot be set when 'granted' is 'No'. "
                + "Either remove the date or change 'granted' to 'Yes'.");
    }
}
