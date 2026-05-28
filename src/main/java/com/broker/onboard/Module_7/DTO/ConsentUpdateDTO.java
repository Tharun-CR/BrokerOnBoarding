package com.broker.onboard.Module_7.DTO;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ConsentUpdateDTO {
    private String consentFlag;
    private LocalDate consentDate;
}
