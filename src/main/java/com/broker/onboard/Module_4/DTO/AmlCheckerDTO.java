package com.broker.onboard.Module_4.DTO;

import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AmlCheckerDTO {
    private Long id;
    private String name;
    private Integer riskFactor;
    private AmlCheckType involvedIn;
    private String country;
    private String remarks;
    private LocalDateTime createdAt;
}

