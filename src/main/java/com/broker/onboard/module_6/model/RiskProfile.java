package com.broker.onboard.module_6.model;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_6.enums.RiskClass;
import jakarta.persistence.*;

//import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "RiskProfile")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RiskProfile {

    @Id
    @Column(name = "risk_Id",length = 36, updatable = false, nullable = false)
    private String riskId;

    // Replaced applicationId with the actual entity mapping
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @Column(columnDefinition = "JSON")
    private String questionnaireJson;

    @Column(nullable = false)
    private Integer score;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RiskClass riskClass;

    @Column(nullable = false)
    private LocalDateTime assessedDate;
}