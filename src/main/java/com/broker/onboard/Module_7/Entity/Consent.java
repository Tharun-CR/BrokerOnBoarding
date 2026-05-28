package com.broker.onboard.Module_7.Entity;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_7.Enums.ConsentEnums;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(
        name = "consent",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_consent_app_type",
                columnNames = {"application_id", "consent_type"}
        )
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "consentId")
public class Consent {

    @Id
    @Column(name = "consent_id", length = 36, updatable = false, nullable = false)
    private String consentId; // String ID (UUID or your long hash)

    @Version
    private Long version;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    @JsonBackReference // avoid infinite recursion on serialization
    private Application application;

    @Enumerated(EnumType.STRING)
    @Column(name = "consent_type", nullable = false, length = 30)
    private ConsentEnums.ConsentType consentType;

    @Enumerated(EnumType.STRING)
    @Column(name = "granted", nullable = false, length = 3)
    private ConsentEnums.YesNo granted;

    @Column(name = "granted_date")
    private LocalDate grantedDate;

    @PrePersist
    public void prePersist() {
        if (this.consentId == null || this.consentId.isBlank()) {
            this.consentId = java.util.UUID.randomUUID().toString();
        }
        // Normalize date rules
        if (this.granted == ConsentEnums.YesNo.Yes && this.grantedDate == null) {
            this.grantedDate = LocalDate.now();
        }
        if (this.granted == ConsentEnums.YesNo.No) {
            this.grantedDate = null;
        }
    }

    @PreUpdate
    public void preUpdate() {
        // Normalize date rules
        if (this.granted == ConsentEnums.YesNo.Yes && this.grantedDate == null) {
            this.grantedDate = LocalDate.now();
        }
        if (this.granted == ConsentEnums.YesNo.No) {
            this.grantedDate = null;
        }
    }

    public boolean isGrantedYes() {
        return this.granted == ConsentEnums.YesNo.Yes;
    }
}
