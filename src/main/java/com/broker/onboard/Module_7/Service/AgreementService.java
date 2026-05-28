package com.broker.onboard.Module_7.Service;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_7.DTO.AgreementRequestDTO;
import com.broker.onboard.Module_7.DTO.AgreementResponseDTO;
import com.broker.onboard.Module_7.DTO.ConsentUpdateDTO;
import com.broker.onboard.Module_7.DTO.ESignUpdateDTO;
import com.broker.onboard.Module_7.Entity.Agreement;
import com.broker.onboard.Module_7.Enums.AgreementEnums;
import com.broker.onboard.Module_7.Repository.AgreementRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AgreementService {

    private final AgreementRepository agreementRepository;
    private final WorkflowNotifier workflowNotifier;

    @Transactional
    public AgreementResponseDTO create(AgreementRequestDTO request) {
        if (request.getApplicationId() == null || request.getApplicationId().isBlank()) {
            throw new IllegalArgumentException("applicationId is required.");
        }
        if (request.getAgreementType() == null || request.getAgreementType().isBlank()) {
            throw new IllegalArgumentException("agreementType is required. Allowed: "
                    + Arrays.toString(AgreementEnums.AgreementType.values()));
        }
        if (request.getVersion() == null || request.getVersion().isBlank()) {
            request.setVersion("1.0");
        }

        AgreementEnums.AgreementType type = parseEnumIgnoreCase(
                AgreementEnums.AgreementType.class, request.getAgreementType());

        Application app = agreementRepository.findApplicationById(request.getApplicationId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Application not found: " + request.getApplicationId()));

        if (agreementRepository.existsByApplication_ApplicationIdAndAgreementType(
                request.getApplicationId(), type)) {
            throw new IllegalArgumentException("Agreement of type " + type
                    + " already exists for application " + request.getApplicationId());
        }

        Agreement agreement = Agreement.builder()
                .application(app)
                .agreementType(type)
                .version(request.getVersion().trim())
                .consentFlag(AgreementEnums.YesNo.No)
                .eSignStatus(AgreementEnums.ESignStatus.Pending)
                .build();

        Agreement saved = agreementRepository.save(agreement);
        log.info("Created Agreement id={} appId={} type={}", saved.getAgreementId(),
                request.getApplicationId(), type);
        workflowNotifier.notifyByApplicationId(
                request.getApplicationId(),
                "Agreement (" + type + ", v" + saved.getVersion()
                        + ") created. Please review and e-sign.",
                NotificationCategory.ESIGN);
        return AgreementResponseDTO.from(saved);
    }

    @Transactional(readOnly = true)
    public AgreementResponseDTO getById(String agreementId) {
        return AgreementResponseDTO.from(findOrThrow(agreementId));
    }

    @Transactional(readOnly = true)
    public List<AgreementResponseDTO> listByApplication(String applicationId) {
        return agreementRepository.findByApplication_ApplicationId(applicationId)
                .stream()
                .map(AgreementResponseDTO::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public AgreementResponseDTO setConsent(String agreementId, ConsentUpdateDTO dto) {
        if (dto.getConsentFlag() == null || dto.getConsentFlag().isBlank()) {
            throw new IllegalArgumentException("consentFlag is required. Allowed: "
                    + Arrays.toString(AgreementEnums.YesNo.values()));
        }
        AgreementEnums.YesNo flag = parseEnumIgnoreCase(AgreementEnums.YesNo.class, dto.getConsentFlag());

        Agreement ag = findOrThrow(agreementId);
        ag.setConsentFlag(flag);
        ag.setConsentDate(flag == AgreementEnums.YesNo.Yes
                ? (dto.getConsentDate() != null ? dto.getConsentDate() : LocalDate.now())
                : null);
        Agreement saved = agreementRepository.save(ag);
        workflowNotifier.notifyByApplicationId(
                saved.getApplication().getApplicationId(),
                "Consent for agreement " + saved.getAgreementType() + " set to " + flag + ".",
                NotificationCategory.ESIGN);
        return AgreementResponseDTO.from(saved);
    }

    @Transactional
    public AgreementResponseDTO updateESign(String agreementId, ESignUpdateDTO dto) {
        if (dto.getESignStatus() == null || dto.getESignStatus().isBlank()) {
            throw new IllegalArgumentException("eSignStatus is required. Allowed: "
                    + Arrays.toString(AgreementEnums.ESignStatus.values()));
        }
        AgreementEnums.ESignStatus status = parseEnumIgnoreCase(
                AgreementEnums.ESignStatus.class, dto.getESignStatus());

        Agreement ag = findOrThrow(agreementId);
        ag.setESignStatus(status);
        ag.setESignRef(dto.getESignRef());
        Agreement saved = agreementRepository.save(ag);
        workflowNotifier.notifyByApplicationId(
                saved.getApplication().getApplicationId(),
                "E-sign status for " + saved.getAgreementType() + " is now " + status + ".",
                NotificationCategory.ESIGN);
        return AgreementResponseDTO.from(saved);
    }

    @Transactional
    public void deleteById(String agreementId) {
        if (!agreementRepository.existsById(agreementId)) {
            throw new IllegalArgumentException("Agreement not found: " + agreementId);
        }
        agreementRepository.deleteById(agreementId);
        log.info("Deleted Agreement id={}", agreementId);
    }

    @Transactional
    public void deleteByApplicationAndType(String applicationId, String agreementTypeRaw) {
        AgreementEnums.AgreementType type = parseEnumIgnoreCase(
                AgreementEnums.AgreementType.class, agreementTypeRaw);
        Agreement ag = agreementRepository
                .findByApplication_ApplicationIdAndAgreementType(applicationId, type)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Agreement not found for applicationId=" + applicationId + " type=" + type));
        agreementRepository.delete(ag);
        log.info("Deleted Agreement id={} appId={} type={}", ag.getAgreementId(), applicationId, type);
    }

    @Transactional
    public long deleteAllByApplication(String applicationId) {
        long count = agreementRepository.deleteByApplication_ApplicationId(applicationId);
        log.info("Deleted {} agreements for applicationId={}", count, applicationId);
        return count;
    }

    // helpers

    private Agreement findOrThrow(String agreementId) {
        return agreementRepository.findById(agreementId)
                .orElseThrow(() -> new IllegalArgumentException("Agreement not found: " + agreementId));
    }

    private static <E extends Enum<E>> E parseEnumIgnoreCase(Class<E> enumClass, String raw) {
        for (E v : enumClass.getEnumConstants()) {
            if (v.name().equalsIgnoreCase(raw.trim())) return v;
        }
        try { return Enum.valueOf(enumClass, raw.trim()); }
        catch (Exception ex) {
            throw new IllegalArgumentException("Invalid value '" + raw + "'. Allowed: "
                    + Arrays.toString(enumClass.getEnumConstants()));
        }
    }
}
