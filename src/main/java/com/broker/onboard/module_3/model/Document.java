package com.broker.onboard.module_3.model;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.enums.DocType;
import com.broker.onboard.module_3.enums.VerificationStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "Document")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Document{

    @Id
    @Column(name = "DocumentID", length = 36, updatable = false, nullable = false)
    private String documentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ApplicationID", nullable = false)
    private Application application;

    @Enumerated(EnumType.STRING)
    @Column(name = "DocType", columnDefinition = "varchar(50)")
    private DocType docType; // POI, POA, PAN, BankProof, IPV

    @Column(name = "FileURI", length = 255)
    private String fileUri; // Path to the uploaded file

    @Column(name = "UploadedDate")
    private LocalDateTime uploadedDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "VerificationStatus", columnDefinition = "varchar(50)")
    private VerificationStatus verificationStatus; // Pending, Verified, Rejected

    @Column(name = "Notes", length = 1000)
    private String notes;

    @PrePersist
    public void generateId() {
        if (this.documentId == null) {
            this.documentId = UUID.randomUUID().toString();
        }
        if (this.uploadedDate == null) {
            this.uploadedDate = LocalDateTime.now();
        }
    }
}