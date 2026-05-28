package com.broker.onboard.Module_7.Repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_7.Entity.Agreement;
import com.broker.onboard.Module_7.Enums.AgreementEnums.AgreementType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AgreementRepository extends JpaRepository<Agreement, String> {

    List<Agreement> findByApplication_ApplicationId(String applicationId);

    List<Agreement> findByAgreementType(AgreementType type);

    boolean existsByApplication_ApplicationIdAndAgreementType(String applicationId, AgreementType type);

    Optional<Agreement> findByApplication_ApplicationIdAndAgreementType(String applicationId, AgreementType type);

    long deleteByApplication_ApplicationId(String applicationId);

    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);
}
