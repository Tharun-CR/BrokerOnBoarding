package com.broker.onboard.Module_4.DTO;

import com.broker.onboard.Module_4.Entity.AmlEscalation;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationDecision;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationSeverity;
import lombok.Data;

import java.time.Instant;

@Data
public class AmlEscalationResponseDTO {

    private Long escalationId;
    private String applicationId;
    private EscalationSeverity severity;
    private Long assignedTo;
    private EscalationDecision decision;
    private Instant decisionDate;
    private String notes;

    public static AmlEscalationResponseDTO from(AmlEscalation e) {
        AmlEscalationResponseDTO dto = new AmlEscalationResponseDTO();
        dto.setEscalationId(e.getEscalationId());
        dto.setApplicationId(e.getApplication() != null ? e.getApplication().getApplicationId() : null);
        dto.setSeverity(e.getSeverity());
        dto.setAssignedTo(e.getAssignedTo());
        dto.setDecision(e.getDecision());
        dto.setDecisionDate(e.getDecisionDate());
        dto.setNotes(e.getNotes());
        return dto;
    }
}
