package com.broker.onboard.module_3.dto;

import lombok.Data;
import java.util.List;

public class DigiLockerDTO {

    @Data
    public static class CreateRequestBody {
        private String applicationId;
        private String purpose;
    }

    @Data
    public static class SetuCreateRequest {
        private String redirectUrl;
        private String state;
        private String purpose;
    }

    @Data
    public static class CreateRequestResponse {
        private String requestId;
        private String redirectUrl;
        private String status;
        private String applicationId;
    }

    @Data
    public static class StatusResponse {
        private String requestId;
        private String status;      // PENDING | AUTHORIZED | FAILED
        private List<FetchedDocument> documents;
        private String applicationId;
    }

    @Data
    public static class FetchedDocument {
        private String docType;
        private String name;
        private String issuedTo;
        private String issuedBy;
        private String issueDate;
        private String maskedId;
    }
}
