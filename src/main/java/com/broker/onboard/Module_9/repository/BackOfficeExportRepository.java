package com.broker.onboard.Module_9.repository;

import com.broker.onboard.Module_9.model.BackOfficeExport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BackOfficeExportRepository extends JpaRepository<BackOfficeExport, String> {
    List<BackOfficeExport> findByApplicationId(String applicationId);
}
