package com.broker.onboard.Module_8.Entity;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_8.Enums.ApprovalEnums;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "approvals")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Approval {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "approval_id")
    private Long approvalId;

    @Column(name = "application_id", nullable = false, length = 64)
    private String applicationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", insertable = false, updatable = false)
    private Application application;

    // Legacy column kept to satisfy the NOT NULL DB constraint — use `decision` instead.
    @Column(name = "approval_status", nullable = false, length = 20)
    private String approvalStatus = "PENDING";

    @Enumerated(EnumType.STRING)
    @Column(name = "decision", length = 20)
    private ApprovalEnums.Decision decision;

    @Column(name = "decision_by", length = 255)
    private String decisionBy;

    @Column(name = "decision_date")
    private LocalDate decisionDate;

    @Column(name = "remarks", length = 500)
    private String remarks;

    @Column(name = "approval_type", length = 20)
    private String approvalType;

    @Column(name = "approval_level", length = 5)
    private String approvalLevel;

    @PrePersist
    public void prePersist() {
        if (approvalStatus == null) {
            approvalStatus = "PENDING";
        }
        if (decisionDate == null) {
            decisionDate = LocalDate.now();
        }
        if (remarks != null) {
            remarks = remarks.trim();
        }
    }
}