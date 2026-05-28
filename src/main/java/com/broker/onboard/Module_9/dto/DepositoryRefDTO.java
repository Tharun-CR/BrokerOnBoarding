package com.broker.onboard.Module_9.dto;

import com.broker.onboard.Module_9.enums.DepositoryStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

public class DepositoryRefDTO {

    @Data
    public static class CreateRequest {

        @NotBlank(message = "Application ID is required")
        private String applicationId;

    }

    @Data
    public static class StatusUpdateRequest {

        @NotBlank(message = "Status is required")
        private DepositoryStatus status;

        private String dpId;

        private String boId;
    }

    @Data
    public static class Response {
        private String dpRefId;
        private String applicationId;
        private String dpId;
        private String boId;
        private LocalDateTime mappingDate;
        private DepositoryStatus status;
    }
}