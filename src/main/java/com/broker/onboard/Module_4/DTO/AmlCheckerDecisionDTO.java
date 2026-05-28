package com.broker.onboard.Module_4.DTO;

import com.broker.onboard.Module_4.Enums.AmlEnums.AmlResult;
import lombok.Data;

@Data
public class AmlCheckerDecisionDTO {
    private AmlResult decision;
    private Long matchId;
}