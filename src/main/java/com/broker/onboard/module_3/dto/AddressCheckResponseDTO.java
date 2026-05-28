package com.broker.onboard.module_3.dto;

import com.broker.onboard.module_3.enums.MatchResult;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressCheckResponseDTO {

    private String addressCheckId;
    private String applicationId;
    private String addressJson;
    private MatchResult matchResult;
    private LocalDateTime checkedDate;
}
