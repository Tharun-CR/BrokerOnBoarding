package com.broker.onboard.Module_9.dto;

import com.broker.onboard.Module_9.enums.BackOfficeExportStatus;
//import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Map;

public class BackOfficeExportDTO {

    @Data
    public static class CreateRequest {

        @NotBlank(message = "Application ID is required")
        private String applicationId;

        @NotNull(message = "Payload JSON cannot be null")
        private Map<String,Object> payloadJSON;
    }

    @Data
    public static class StatusUpdateRequest {

        @NotBlank(message = "Status is required (e.g., POSTED, FAILED)")
        private BackOfficeExportStatus status;
    }

    @Data
    public static class Response {
        private String exportId;
        private String applicationId;
        private Map<String,Object> payloadJSON;
        private LocalDateTime exportDate;
        private BackOfficeExportStatus status;
    }
}