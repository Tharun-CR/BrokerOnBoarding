package com.broker.onboard.module_6.repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_6.model.RiskProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RiskProfileRepository extends JpaRepository<RiskProfile, String> {

    Optional<RiskProfile> findByApplication_ApplicationId(String applicationId);

    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);
}