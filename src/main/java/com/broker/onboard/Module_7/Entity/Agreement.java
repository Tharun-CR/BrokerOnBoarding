package com.broker.onboard.Module_7.Entity;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_7.Enums.AgreementEnums;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "agreement")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Agreement {

    @Id
    @Column(name = "agreement_id", length = 64, updatable = false, nullable = false)
    private String agreementId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @Enumerated(EnumType.STRING)
    @Column(name = "agreement_type", nullable = false, length = 100)
    private AgreementEnums.AgreementType agreementType;

    @Column(name = "version", nullable = false, length = 20)
    private String version;

    @Enumerated(EnumType.STRING)
    @Column(name = "consent_flag", nullable = false, length = 10)
    private AgreementEnums.YesNo consentFlag;

    @Column(name = "consent_date")
    private LocalDate consentDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "esign_status", nullable = false, length = 50)
    private AgreementEnums.ESignStatus eSignStatus;

    @Column(name = "esign_ref", length = 100)
    private String eSignRef;

    @PrePersist
    public void prePersist() {
        if (this.agreementId == null) this.agreementId = UUID.randomUUID().toString();
        if (this.consentFlag == null) this.consentFlag = AgreementEnums.YesNo.No;
        if (this.eSignStatus == null) this.eSignStatus = AgreementEnums.ESignStatus.Pending;
    }
}