package com.broker.onboard.Module_2.model;

import com.broker.onboard.Module_2.Enums.Channel;
import com.broker.onboard.Module_2.Enums.Status_Prospect;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "prospect",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_prospect_email_phone",
                columnNames = {"email", "phone"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Prospect {

    @Id
    @Column(name = "prospect_id", length = 36, updatable = false, nullable = false)
    private String prospectId;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(nullable = false, length = 25)
    private String phone;

    @Column(name = "referral_code", length = 50)
    private String referralCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Channel channel;

    @Column(name = "created_date", nullable = false)
    private LocalDateTime createdDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status_Prospect statusProspect;

    @PrePersist
    public void generateId() {
        if (this.prospectId == null) {
            this.prospectId = UUID.randomUUID().toString();
        }
        if (this.createdDate == null) {
            this.createdDate = LocalDateTime.now();
        }
    }
}