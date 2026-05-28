package com.broker.onboard.module_3.dto;

import com.broker.onboard.module_3.enums.KycMode;
import com.broker.onboard.module_3.enums.VerificationStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KycRecordResponseDTO {

    private String kycId;
    private String applicationId;
    private KycMode kycMode;
    private VerificationStatus verificationStatus;
    private LocalDateTime verifiedDate;
    private String notes;
}
