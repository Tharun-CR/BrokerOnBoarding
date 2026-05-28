package com.broker.onboard.Module_5.Entity;

import com.broker.onboard.Module_5.Enums.ProfileEnums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bank_link")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BankLink {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bank_link_id")
    private Long bankLinkId;

    @Column(name = "application_id", length = 36)
    private String applicationId;

    private String accountNumberMasked;
    private String ifscIban;

    @Enumerated(EnumType.STRING)
    private VerificationMethod verificationMethod;

    @Enumerated(EnumType.STRING)
    private VerificationStatus verificationStatus;

    private LocalDateTime verifiedDate;
}