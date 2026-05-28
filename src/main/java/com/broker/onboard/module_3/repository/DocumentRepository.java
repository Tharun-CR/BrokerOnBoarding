package com.broker.onboard.module_3.repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.enums.DocType;
import com.broker.onboard.module_3.enums.VerificationStatus;
import com.broker.onboard.module_3.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentRepository extends JpaRepository<Document, String> {

    List<Document> findByApplication_ApplicationId(String applicationId);

    List<Document> findByApplication_ApplicationIdAndDocType(String applicationId, DocType docType);

    List<Document> findByVerificationStatus(VerificationStatus verificationStatus);

    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);
}
