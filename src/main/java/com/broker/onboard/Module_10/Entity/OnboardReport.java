package com.broker.onboard.Module_10.Entity;

import com.broker.onboard.Module_10.Enums.DropOffStageEnum.DropOffStage;
import com.broker.onboard.Module_10.Enums.ReportStatusEnum.ReportStatus;
import com.broker.onboard.Module_10.Enums.ScopeTypeEnum.ScopeType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "OnboardReport")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OnboardReport {

    @Id
    @Column(name = "ReportID", length = 50)
    private String reportId;

    @Enumerated(EnumType.STRING)
    @Column(name = "ScopeType", nullable = false)
    private ScopeType scopeType;

    @Column(name = "ScopeValue", nullable = false)
    private String scopeValue;

    @Column(name = "Starts")
    private int starts;

    @Column(name = "Submissions")
    private int submissions;

    @Column(name = "ESignRate")
    private double eSignRate;

    @Column(name = "Approvals")
    private int approvals;

    @Column(name = "Rejections")
    private int rejections;

    @Column(name = "TAT")
    private double tat;

    @Enumerated(EnumType.STRING)
    @Column(name = "DropOffStage")
    private DropOffStage dropOffStage;

    @Column(name = "RejectionReasons", length = 1000)
    private String rejectionReasons;

    @Column(name = "GeneratedDate")
    private LocalDateTime generatedDate;

    @Column(name = "GeneratedBy")
    private String generatedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "ReportStatus", nullable = false)
    private ReportStatus reportStatus;
}
