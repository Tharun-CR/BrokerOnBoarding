package com.broker.onboard.Module_4.DTO;

import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import com.broker.onboard.Module_4.Enums.AmlEnums.AmlResult;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AmlCheckDTO {

    private Long id;

    private String applicationId;

    private AmlCheckType checkType;

    private AmlResult result;

    private LocalDateTime checkedDate;
}