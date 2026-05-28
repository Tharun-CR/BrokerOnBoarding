package com.broker.onboard.Module_5.Entity;

import com.broker.onboard.Module_5.Enums.ProfileEnums.GenericStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "nominee")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Nominee {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "nominee_id")
    private Long nomineeId;

    @Column(name = "application_id", length = 36)
    private String applicationId;

    private String name;
    private String relationship;

    @Column(name = "share_pct")
    private Double sharePct;

    private String guardianName;

    @Enumerated(EnumType.STRING)
    private GenericStatus status;

    // Explicit getter for the Stream API in ProfileService (Lombok fallback)
    public Double getSharePct() {
        return this.sharePct != null ? this.sharePct : 0.0;
    }
}