package com.broker.onboard.module_3.dto;

import com.broker.onboard.module_3.enums.MatchResult;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressCheckRequestDTO {

    private String applicationId;
    private String addressJson;
    private MatchResult matchResult;
}
