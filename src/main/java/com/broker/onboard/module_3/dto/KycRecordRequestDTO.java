package com.broker.onboard.module_3.dto;

import com.broker.onboard.module_3.enums.KycMode;
import com.broker.onboard.module_3.enums.VerificationStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KycRecordRequestDTO {

    private String applicationId;
    private KycMode kycMode;
    private VerificationStatus verificationStatus;
    private String notes;
}
