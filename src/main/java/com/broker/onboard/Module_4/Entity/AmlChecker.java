package com.broker.onboard.Module_4.Entity;

import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "amlchecker")
public class AmlChecker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "risk_factor", nullable = false)
    private Integer riskFactor;

    @Enumerated(EnumType.STRING)
    @Column(name = "involved_in", nullable = false, length = 50)
    private AmlCheckType involvedIn;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "remarks", columnDefinition = "TEXT")
    private String remarks;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
