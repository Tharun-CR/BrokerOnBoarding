package com.broker.onboard.module_3.service;

import com.broker.onboard.module_3.dto.KycRecordRequestDTO;
import com.broker.onboard.module_3.dto.KycRecordResponseDTO;
import com.broker.onboard.module_3.enums.VerificationStatus;
import jakarta.persistence.EntityNotFoundException;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.model.KycRecord;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import com.broker.onboard.Module_8.Service.ReviewTaskService;
import com.broker.onboard.module_3.repository.KycRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class KycService {

    @Autowired
    private KycRecordRepository kycRecordRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    @Autowired
    private ReviewTaskService reviewTaskService;

    // 1. Initialize a new KYC flow when the user reaches this step
    @Transactional
    public KycRecordResponseDTO initializeKYC(KycRecordRequestDTO requestDTO) {
        Application app = applicationRepository.findById(requestDTO.getApplicationId())
                .orElseThrow(() -> new EntityNotFoundException("Application not found with ID: " + requestDTO.getApplicationId()));

        Optional<KycRecord> existingCheck = kycRecordRepository.findByApplication_ApplicationId(requestDTO.getApplicationId());

        KycRecord kycRecord = existingCheck.orElse(new KycRecord());
        kycRecord.generateId();
        kycRecord.setApplication(app);
        kycRecord.setKycMode(requestDTO.getKycMode()); // e.g., "eKYC"
        kycRecord.setVerificationStatus(VerificationStatus.PENDING);

        KycRecord savedKycRecord = kycRecordRepository.save(kycRecord);
        workflowNotifier.notifyByApplicationId(
                requestDTO.getApplicationId(),
                "KYC initiated (" + requestDTO.getKycMode() + "). Please complete verification.",
                NotificationCategory.PENDENCY);
        reviewTaskService.autoCreate(
                requestDTO.getApplicationId(),
                ReviewTaskEnums.TaskType.KYCReview,
                "Review KYC submission (" + requestDTO.getKycMode() + ")");
        return convertToResponseDTO(savedKycRecord);
    }

    // 2. Compliance Checker finalizes the overall KYC status
    @Transactional
    public KycRecordResponseDTO updateOverallKYCStatus(String applicationId, VerificationStatus status, String notes) {
        KycRecord kycRecord = kycRecordRepository.findByApplication_ApplicationId(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("KYC Record not found for Application ID: " + applicationId));

        kycRecord.setVerificationStatus(status);
        kycRecord.setNotes(notes);

        if (status == VerificationStatus.VERIFIED) {
            kycRecord.setVerifiedDate(LocalDateTime.now());
        }

        KycRecord savedKycRecord = kycRecordRepository.save(kycRecord);
        workflowNotifier.notifyByApplicationId(
                applicationId,
                "KYC verification " + status + " for application " + applicationId + ".",
                status == VerificationStatus.VERIFIED ? NotificationCategory.APPROVAL : NotificationCategory.PENDENCY);
        return convertToResponseDTO(savedKycRecord);
    }

    public Optional<KycRecordResponseDTO> getKycRecordByApplicationId(String applicationId) {
        return kycRecordRepository.findByApplication_ApplicationId(applicationId)
                .map(this::convertToResponseDTO);
    }

    public List<KycRecordResponseDTO> getKycRecordsByStatus(VerificationStatus status) {
        return kycRecordRepository.findByVerificationStatus(status)
                .stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    private KycRecordResponseDTO convertToResponseDTO(KycRecord kycRecord) {
        return new KycRecordResponseDTO(
                kycRecord.getKycId(),
                kycRecord.getApplication().getApplicationId(),
                kycRecord.getKycMode(),
                kycRecord.getVerificationStatus(),
                kycRecord.getVerifiedDate(),
                kycRecord.getNotes()
        );
    }
}
