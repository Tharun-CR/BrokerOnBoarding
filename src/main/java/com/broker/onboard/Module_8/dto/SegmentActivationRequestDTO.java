package com.broker.onboard.Module_8.dto;

import com.broker.onboard.Module_8.Enums.SegmentActivationEnums;
import lombok.Data;

@Data
public class SegmentActivationRequestDTO {
    private String applicationId;
    private String segment;
}
