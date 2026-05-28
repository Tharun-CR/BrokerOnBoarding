package com.broker.onboard.Module_4.Repository;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_4.Entity.AmlEscalation;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationDecision;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationSeverity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AmlEscalationRepository extends JpaRepository<AmlEscalation, Long> {

    List<AmlEscalation> findByApplication_ApplicationId(String applicationId);

    List<AmlEscalation> findBySeverity(EscalationSeverity severity);

    List<AmlEscalation> findByAssignedTo(Long assignedTo);

    List<AmlEscalation> findByDecision(EscalationDecision decision);

    // Returns true if an open (undecided) escalation already exists for this application
    boolean existsByApplication_ApplicationIdAndDecisionIsNull(String applicationId);


    @Query("SELECT a FROM Application a WHERE a.applicationId = :applicationId")
    Optional<Application> findApplicationById(@Param("applicationId") String applicationId);

    @Query(value = "SELECT Status FROM Application WHERE ApplicationID = :applicationId", nativeQuery = true)
    String findApplicationStatusById(@Param("applicationId") String applicationId);

    @Modifying
    @Query(value = "UPDATE Application SET Status = :status WHERE ApplicationID = :applicationId", nativeQuery = true)
    int updateApplicationStatus(@Param("applicationId") String applicationId, @Param("status") String status);
}
