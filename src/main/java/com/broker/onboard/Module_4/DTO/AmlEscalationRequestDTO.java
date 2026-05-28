package com.broker.onboard.Module_4.DTO;

import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationDecision;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationSeverity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AmlEscalationRequestDTO {
    @NotBlank(message = "applicationId is required")
    private String applicationId;

    @NotNull(message = "severity is required")
    private EscalationSeverity severity;

    private Long assignedTo;
    private String notes;
    private EscalationDecision decision;
}
