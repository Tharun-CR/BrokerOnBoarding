package com.broker.onboard.Module_1.repository;

import com.broker.onboard.Module_1.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}