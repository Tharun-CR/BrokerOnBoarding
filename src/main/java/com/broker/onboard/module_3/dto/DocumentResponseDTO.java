package com.broker.onboard.module_3.dto;

import com.broker.onboard.module_3.enums.DocType;
import com.broker.onboard.module_3.enums.VerificationStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentResponseDTO {

    private String documentId;
    private String applicationId;
    private DocType docType;
    private String fileUri;
    private LocalDateTime uploadedDate;
    private VerificationStatus verificationStatus;
    private String notes;
}