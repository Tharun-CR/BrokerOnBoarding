package com.broker.onboard.Module_4.Entity;

import com.broker.onboard.Module_4.Enums.AmlEnums.*;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.*;

import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "aml_check")
public class AmlCheck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "AMLID")
    private Long id;

    @Column(name = "ApplicationID", nullable = false, length = 36)
    private String applicationId;

    @Enumerated(EnumType.STRING)
    @Column(name = "CheckType", nullable = false)
    private AmlCheckType checkType;

    @Enumerated(EnumType.STRING)
    @Column(name = "Result", nullable = false)
    private AmlResult result;

    @Column(name = "CheckedDate", nullable = false)
    private LocalDateTime checkedDate;
}