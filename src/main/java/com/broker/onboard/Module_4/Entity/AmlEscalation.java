package com.broker.onboard.Module_4.Entity;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationDecision;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationSeverity;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(
        name = "aml_escalation",
        indexes = {
                @Index(name = "idx_aml_escalation_application", columnList = "application_id"),
                @Index(name = "idx_aml_escalation_severity", columnList = "severity")
        }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(exclude = {"application"})
@ToString(exclude = {"application"})
public class AmlEscalation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "escalation_id")
    private Long escalationId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    @JsonBackReference
    private Application application;

    @Column(name = "application_id", insertable = false, updatable = false, length = 36)
    private String applicationId;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity", length = 20, nullable = false)
    private EscalationSeverity severity;

    @Column(name = "assigned_to")
    private Long assignedTo;

    @Enumerated(EnumType.STRING)
    @Column(name = "decision", length = 30)
    private EscalationDecision decision;

    @Column(name = "decision_date")
    private Instant decisionDate;

    @Column(name = "notes")
    private String notes;
}