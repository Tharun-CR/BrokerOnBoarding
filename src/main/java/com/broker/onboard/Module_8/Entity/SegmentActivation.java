package com.broker.onboard.Module_8.Entity;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_8.Enums.SegmentActivationEnums;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "segment_activations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SegmentActivation {

    @Id
    @Column(name = "SegmentID", length = 64, updatable = false, nullable = false)
    private String segmentId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @Enumerated(EnumType.STRING)
    @Column(name = "Segment", nullable = false, length = 100)
    private SegmentActivationEnums.Segment segment;

    @Enumerated(EnumType.STRING)
    @Column(name = "ActivationStatus", nullable = false, length = 50)
    private SegmentActivationEnums.ActivationStatus activationStatus;

    @Column(name = "ActivatedDate")
    private LocalDateTime activatedDate;

    @PrePersist
    public void prePersist() {
        if (this.segmentId == null) {
            this.segmentId = UUID.randomUUID().toString();
        }
        if (this.activationStatus == null) {
            this.activationStatus = SegmentActivationEnums.ActivationStatus.Inactive;
        }
    }
}
