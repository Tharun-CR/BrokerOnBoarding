package com.broker.onboard.Module_2.Repository;

import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.Enums.Status_Application;
import com.broker.onboard.Module_2.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, String> {
    Optional<Application> findById(String applicationId);
    List<Application> findByProspect_ProspectId(String prospectId);
    List<Application> findByStatusApplication(Status_Application statusApplication);
    List<Application> findByApplicantTypeAndStatusApplication(ApplicantType applicantType, Status_Application statusApplication);
    Optional<Application> findFirstByProspect_ProspectIdOrderByStartDateDesc(String prospectId);
}