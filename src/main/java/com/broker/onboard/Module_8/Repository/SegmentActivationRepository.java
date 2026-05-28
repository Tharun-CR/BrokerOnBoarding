package com.broker.onboard.Module_8.Repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_8.Entity.SegmentActivation;
import com.broker.onboard.Module_8.Enums.SegmentActivationEnums;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SegmentActivationRepository extends JpaRepository<SegmentActivation, String> {

    List<SegmentActivation> findByApplication_ApplicationId(String applicationId);

    Optional<SegmentActivation> findByApplication_ApplicationIdAndSegment(
            String applicationId, SegmentActivationEnums.Segment segment);

    List<SegmentActivation> findByApplication_ApplicationIdAndActivationStatus(
            String applicationId, SegmentActivationEnums.ActivationStatus status);

    long deleteByApplication_ApplicationId(String applicationId);

    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);
}
