package com.broker.onboard.Module_4.Service;

import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_4.Entity.AmlCheck;
import com.broker.onboard.Module_4.Entity.AmlChecker;
import com.broker.onboard.Module_4.Enums.AmlEnums.*;
import com.broker.onboard.Module_4.Repository.AmlCheckRepository;
import com.broker.onboard.Module_4.Repository.AmlCheckerRepository;
import com.broker.onboard.Module_4.DTO.AmlCheckDTO;
import com.broker.onboard.Module_4.DTO.AmlCheckerDTO;
import com.broker.onboard.Module_4.DTO.AmlEscalationRequestDTO;
import com.broker.onboard.Module_4.DTO.AmlScreeningResponseDTO;
import com.broker.onboard.module_3.model.KycRecord;
import com.broker.onboard.module_3.repository.KycRecordRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AmlCheckerService {

    @Autowired
    private AmlCheckerRepository amlCheckerRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private KycRecordRepository kycRecordRepository;

    @Autowired
    private AmlCheckRepository amlCheckRepository;

    @Autowired
    private AmlEscalationService amlEscalationService;

    private AmlCheckerDTO toDTO(AmlChecker e) {
        return new AmlCheckerDTO(
                e.getId(), e.getName(), e.getRiskFactor(),
                e.getInvolvedIn(), e.getCountry(), e.getRemarks(), e.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public AmlScreeningResponseDTO screenApplicant(String applicationId) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Application not found: " + applicationId));

        String applicantName = app.getProspect().getName();
        String namePattern = "%" + applicantName.toLowerCase() + "%";

        KycRecord kyc = kycRecordRepository.findByApplication_ApplicationId(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("KYC record not found for: " + applicationId));

        AmlCheckType involvement = kyc.getInvolvementCategory();

        List<AmlChecker> rawMatches = (involvement != null)
                ? amlCheckerRepository.findMatchesByNameAndCategory(namePattern, involvement)
                : amlCheckerRepository.findMatchesByName(namePattern);

        List<AmlCheckerDTO> matches = rawMatches.stream().map(this::toDTO).collect(Collectors.toList());

        return new AmlScreeningResponseDTO(applicationId, applicantName, involvement, matches, !matches.isEmpty());
    }

    @Transactional
    public AmlCheckDTO recordDecision(String applicationId, AmlResult decision, Long matchId) {
        KycRecord kyc = kycRecordRepository.findByApplication_ApplicationId(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("KYC record not found for: " + applicationId));

        AmlCheck check = new AmlCheck();
        check.setApplicationId(applicationId);
        check.setCheckType(kyc.getInvolvementCategory() != null
                ? kyc.getInvolvementCategory() : AmlCheckType.Sanctions);
        check.setResult(decision);
        check.setCheckedDate(LocalDateTime.now());
        AmlCheck saved = amlCheckRepository.save(check);

        if (decision == AmlResult.Review || decision == AmlResult.Match) {
            EscalationSeverity severity = (decision == AmlResult.Match)
                    ? EscalationSeverity.High : EscalationSeverity.Medium;

            String notes = buildEscalationNotes(decision, matchId);

            AmlEscalationRequestDTO req = new AmlEscalationRequestDTO();
            req.setApplicationId(applicationId);
            req.setSeverity(severity);
            req.setNotes(notes);

            try {
                amlEscalationService.create(req);
            } catch (Exception ex) {
                log.warn("Escalation already exists for {}, skipping: {}", applicationId, ex.getMessage());
            }
        }

        return new AmlCheckDTO(saved.getId(), saved.getApplicationId(),
                saved.getCheckType(), saved.getResult(), saved.getCheckedDate());
    }

    private String buildEscalationNotes(AmlResult decision, Long matchId) {
        if (matchId == null) return "AML screening result: " + decision;
        return amlCheckerRepository.findById(matchId)
                .map(m -> "AML screen: " + decision
                        + " — matched: " + m.getName()
                        + " (risk: " + m.getRiskFactor()
                        + ", category: " + m.getInvolvedIn()
                        + (m.getCountry() != null ? ", country: " + m.getCountry() : "") + ")")
                .orElse("AML screening result: " + decision);
    }

    public List<AmlCheckerDTO> getAll() {
        return amlCheckerRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public AmlCheckerDTO create(AmlCheckerDTO dto) {
        AmlChecker e = new AmlChecker();
        e.setName(dto.getName());
        e.setRiskFactor(dto.getRiskFactor());
        e.setInvolvedIn(dto.getInvolvedIn());
        e.setCountry(dto.getCountry());
        e.setRemarks(dto.getRemarks());
        return toDTO(amlCheckerRepository.save(e));
    }

    public void delete(Long id) {
        amlCheckerRepository.deleteById(id);
    }
}
