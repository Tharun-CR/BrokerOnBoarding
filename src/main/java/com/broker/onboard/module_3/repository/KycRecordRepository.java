package com.broker.onboard.module_3.repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.enums.VerificationStatus;
import com.broker.onboard.module_3.model.KycRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface KycRecordRepository extends JpaRepository<KycRecord, String> {

    Optional<KycRecord> findByApplication_ApplicationId(String applicationId);

    List<KycRecord> findByVerificationStatus(VerificationStatus verificationStatus);

    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);

    @Modifying
    @Transactional
    @Query("UPDATE KycRecord k SET k.verificationStatus = :status, k.notes = :notes WHERE k.application.applicationId = :applicationId")
    int updateStatusAndNotes(@Param("applicationId") String applicationId,
                             @Param("status") VerificationStatus status,
                             @Param("notes") String notes);

    @Modifying
    @Transactional
    @Query("UPDATE KycRecord k SET k.verifiedDate = :date WHERE k.application.applicationId = :applicationId")
    int updateVerifiedDate(@Param("applicationId") String applicationId,
                           @Param("date") LocalDateTime date);
}
