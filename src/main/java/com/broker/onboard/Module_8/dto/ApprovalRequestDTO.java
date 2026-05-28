package com.broker.onboard.Module_8.dto;

import com.broker.onboard.Module_8.Enums.ApprovalEnums;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ApprovalRequestDTO {
    private ApprovalEnums.Decision decision;
    private String decisionBy;
    private LocalDate decisionDate;
    private String remarks;
    private String approvalType;
    private String approvalLevel;
}
