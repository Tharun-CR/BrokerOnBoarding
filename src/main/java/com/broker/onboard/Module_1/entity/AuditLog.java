package com.broker.onboard.Module_1.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_log")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "audit_id")
    private Long auditId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String action;

    // Added from your architecture document
    private String resource;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    // Added from your architecture document
    @Column(columnDefinition = "TEXT")
    private String metadata;
}