package com.broker.onboard.Module_2.Service;

import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.Enums.Status_Application;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_2.exception.ResourceNotFoundException;
import com.broker.onboard.Module_2.exception.InvalidWorkflowTransitionException;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    public Optional<Application> getApplicationById(String applicationId) {
        return applicationRepository.findById(applicationId);
    }

    public List<Application> getApplicationsByProspectId(String prospectId) {
        return applicationRepository.findByProspect_ProspectId(prospectId);
    }

    public List<Application> getApplicationsByStatus(Status_Application statusApplication) {
        return applicationRepository.findByStatusApplication(statusApplication);
    }

    public List<Application> getApplicationsByApplicantTypeAndStatus(ApplicantType applicantType, Status_Application statusApplication) {
        return applicationRepository.findByApplicantTypeAndStatusApplication(applicantType, statusApplication);
    }

    @Transactional
    public void deleteApplication(String applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));
        applicationRepository.delete(application);
    }

    @Transactional
    public Application updateApplicationStatus(String applicationId, Status_Application newStatus) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));


        if (application.getStatusApplication() == Status_Application.DRAFT && newStatus == Status_Application.APPROVED) {
            throw new InvalidWorkflowTransitionException("Compliance Violation: Cannot move directly from DRAFT to APPROVED.");
        }

        application.setStatusApplication(newStatus);
        Application saved = applicationRepository.save(application);
        workflowNotifier.notifyByApplicationId(
                applicationId,
                "Application " + applicationId + " status updated to " + newStatus + ".",
                NotificationCategory.APPROVAL);
        return saved;
    }
}