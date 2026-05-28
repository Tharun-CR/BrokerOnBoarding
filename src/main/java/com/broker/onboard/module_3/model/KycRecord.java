package com.broker.onboard.module_3.model;


import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import com.broker.onboard.module_3.enums.KycMode;
import com.broker.onboard.module_3.enums.VerificationStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "KYCRecord")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KycRecord {

    @Id
    @Column(name = "KYCID", length = 36, updatable = false, nullable = false)
    private String kycId;

    // Foreign Key Mapping
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ApplicationID", nullable = false)
    private Application application;

    @Enumerated(EnumType.STRING)
    @Column(name = "KYCMode", columnDefinition = "varchar(50)")
    private KycMode kycMode; // eKYC, Offline, VideoIPV

    @Enumerated(EnumType.STRING)
    @Column(name = "VerificationStatus", columnDefinition = "varchar(50)")
    private VerificationStatus verificationStatus; // Pending, Verified, Rejected

    @Column(name = "VerifiedDate")
    private LocalDateTime verifiedDate;

    @Column(name = "Notes", columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "involvement_category", columnDefinition = "varchar(50)")
    private AmlCheckType involvementCategory;

    @PrePersist
    public void generateId() {
        if (this.kycId == null) {
            this.kycId = UUID.randomUUID().toString();
        }
    }


}