package com.broker.onboard.Module_7.DTO;

import com.broker.onboard.Module_7.Entity.Agreement;
import com.broker.onboard.Module_7.Enums.AgreementEnums;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class AgreementResponseDTO {

    private String agreementId;
    private String applicationId;
    private AgreementEnums.AgreementType agreementType;
    private String version;
    private AgreementEnums.YesNo consentFlag;
    private LocalDate consentDate;
    private AgreementEnums.ESignStatus eSignStatus;
    private String eSignRef;

    public static AgreementResponseDTO from(Agreement ag) {
        return AgreementResponseDTO.builder()
                .agreementId(ag.getAgreementId())
                .applicationId(ag.getApplication().getApplicationId())
                .agreementType(ag.getAgreementType())
                .version(ag.getVersion())
                .consentFlag(ag.getConsentFlag())
                .consentDate(ag.getConsentDate())
                .eSignStatus(ag.getESignStatus())
                .eSignRef(ag.getESignRef())
                .build();
    }
}
