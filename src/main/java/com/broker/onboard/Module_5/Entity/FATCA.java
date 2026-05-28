package com.broker.onboard.Module_5.Entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "fatca")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FATCA {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fatca_id")
    private Long fatcaId;

    @Column(name = "application_id", length = 36)
    private String applicationId;

    // Storing JSON as text/strings for database compatibility
    @Column(columnDefinition = "TEXT")
    private String taxResidencyJSON;

    @Column(columnDefinition = "TEXT")
    private String tiNsJSON;

    @Column(columnDefinition = "TEXT")
    private String declarationsJSON;

    private LocalDateTime submittedDate;
}