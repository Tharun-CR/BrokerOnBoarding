package com.broker.onboard.module_6.dto;

import lombok.Data;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;

public class RiskSuitabilityDTOs {
 
    @Data
    public static class AssessmentRequest {
        private String questionnaireJson;
        // Direct fields accepted from the simple applicant risk form
        private Integer riskScore;
        private String riskCategory;
    }
 
    @Data
    public static class RiskProfileResponse {
        private String riskId;
        private Integer score;
        private String riskClass; // Conservative, Moderate, Aggressive
        private LocalDateTime assessedDate;
        // Optionally include the questionnaireJson if the frontend needs to re-render previous answers
    }
 
    @Data
    public static class PermissionResponse {
        private String product; // Equity, FO, Currency, etc.
        private String permissionStatus; // Allowed, Restricted
        private String reason;
    }


}
