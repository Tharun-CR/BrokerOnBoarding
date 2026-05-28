package com.broker.onboard.Module_2.model;

import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.Enums.Status_Application;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "Application")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Application {

    @Id
    @Column(name = "ApplicationID", length = 36, updatable = false, nullable = false)
    private String applicationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prospectId", nullable = false)
    private Prospect prospect;

    @Enumerated(EnumType.STRING)
    @Column(name = "ApplicantType", length = 50)
    private ApplicantType applicantType;

    @Column(name = "StartDate")
    private LocalDateTime startDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "Status", length = 50)
    private Status_Application statusApplication;

    @PrePersist
    public void generateId() {
        if (this.applicationId == null) {
            this.applicationId = UUID.randomUUID().toString();
        }
        if (this.startDate == null && this.prospect != null) {
            this.startDate = this.prospect.getCreatedDate();
        }
    }
}