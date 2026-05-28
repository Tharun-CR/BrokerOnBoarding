package com.broker.onboard.Module_7.Repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_7.Entity.Consent;
import com.broker.onboard.Module_7.Enums.ConsentEnums;
import com.broker.onboard.Module_7.Enums.ConsentEnums.ConsentType;
import com.broker.onboard.Module_7.Enums.ConsentEnums.YesNo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface ConsentRepository extends JpaRepository<Consent, String> {

    List<Consent> findByApplication_ApplicationId(String applicationId);

    boolean existsByApplication_ApplicationIdAndConsentType(String applicationId, ConsentType type);

    Optional<Consent> findByApplication_ApplicationIdAndConsentType(String applicationId, ConsentType type);

    long countByApplication_ApplicationIdAndGranted(String applicationId, YesNo granted);

    @Query("""
        select c.consentType from Consent c
        where c.application.applicationId = :applicationId
          and c.granted = com.broker.onboard.Module_7.Enums.ConsentEnums$YesNo.Yes
    """)
    Set<ConsentEnums.ConsentType> findGrantedTypesByApplicationId(String applicationId);

    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);
}
