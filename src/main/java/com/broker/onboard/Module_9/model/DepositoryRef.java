package com.broker.onboard.Module_9.model;

import com.broker.onboard.Module_9.enums.DepositoryStatus;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "depository_ref")
@Data
public class DepositoryRef {

    @Id
    @Column(name = "dp_ref_id", length = 50)
    private String dpRefId;

    @Column(name = "application_id", length = 50, nullable = false)
    private String applicationId;

    @Column(name = "dpid", length = 50)
    private String dpId;

    @Column(name = "boid", length = 50)
    private String boId;

    @Column(name = "mapping_date")
    private LocalDateTime mappingDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    private DepositoryStatus status;


}