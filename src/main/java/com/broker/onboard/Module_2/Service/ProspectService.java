package com.broker.onboard.Module_2.Service;

import com.broker.onboard.Module_2.DTO.ProspectRequestDTO;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_2.model.Prospect;
import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.Enums.Status_Prospect;
import com.broker.onboard.Module_2.Enums.Status_Application;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_2.Repository.ProspectRepository;
import com.broker.onboard.Module_2.exception.DuplicateResourceException;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class ProspectService {

    @Autowired
    private ProspectRepository prospectRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    @Transactional
    public Application createProspectAndApplication(ProspectRequestDTO request, ApplicantType applicantType) {

        Optional<Prospect> existingProspect = prospectRepository.findByEmailOrPhone(request.getEmail(), request.getPhone());
        if (existingProspect.isPresent()) {
            throw new DuplicateResourceException("A prospect with the email " + request.getEmail() + " or phone " + request.getPhone() + " already exists in the system.");
        }

        Prospect newProspect = Prospect.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .referralCode(request.getReferralCode())
                .channel(request.getChannel())
                .createdDate(LocalDateTime.now())
                .statusProspect(Status_Prospect.NEW)
                .build();

        Prospect savedProspect = prospectRepository.save(newProspect);

        Application newApplication = Application.builder()
                .prospect(savedProspect)
                .applicantType(applicantType)
                .startDate(LocalDateTime.now())
                .statusApplication(Status_Application.DRAFT)
                .build();

        Application savedApplication = applicationRepository.save(newApplication);
        workflowNotifier.notifyByApplicationId(
                savedApplication.getApplicationId(),
                "Your application " + savedApplication.getApplicationId()
                        + " has been created. Please complete KYC to continue.",
                NotificationCategory.PENDENCY);
        return savedApplication;
    }
}