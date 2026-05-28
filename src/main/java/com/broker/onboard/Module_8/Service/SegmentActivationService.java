package com.broker.onboard.Module_8.Service;

import com.broker.onboard.Module_2.Enums.Status_Application;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_8.Entity.SegmentActivation;
import com.broker.onboard.Module_8.Enums.SegmentActivationEnums;
import com.broker.onboard.Module_8.Repository.SegmentActivationRepository;
import com.broker.onboard.Module_8.dto.SegmentActivationRequestDTO;
import com.broker.onboard.Module_8.dto.SegmentActivationResponseDTO;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import com.broker.onboard.module_6.enums.PermissionStatus;
import com.broker.onboard.module_6.enums.Product;
import com.broker.onboard.module_6.repository.ProductPermissionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SegmentActivationService {

    private final SegmentActivationRepository segmentActivationRepository;
    private final WorkflowNotifier workflowNotifier;
    private final ProductPermissionRepository productPermissionRepository;


    @Transactional
    public SegmentActivationResponseDTO activate(SegmentActivationRequestDTO request) {
        if (request.getApplicationId() == null || request.getApplicationId().isBlank()) {
            throw new IllegalArgumentException("applicationId is required");
        }
        if (request.getSegment() == null || request.getSegment().isBlank()) {
            throw new IllegalArgumentException("segment is required. Allowed: "
                    + Arrays.toString(SegmentActivationEnums.Segment.values()));
        }

        SegmentActivationEnums.Segment segmentEnum = parseSegment(request.getSegment());
        Application app = findApplicationOrThrow(request.getApplicationId());
        validateApplicationApproved(app);

        Optional<SegmentActivation> existing = segmentActivationRepository
                .findByApplication_ApplicationIdAndSegment(request.getApplicationId(), segmentEnum);

        SegmentActivation sa;
        if (existing.isPresent()) {
            sa = existing.get();
            sa.setActivationStatus(SegmentActivationEnums.ActivationStatus.Active);
            sa.setActivatedDate(LocalDateTime.now());
        } else {
            sa = SegmentActivation.builder()
                    .application(app)
                    .segment(segmentEnum)
                    .activationStatus(SegmentActivationEnums.ActivationStatus.Active)
                    .activatedDate(LocalDateTime.now())
                    .build();
        }

        SegmentActivation saved = segmentActivationRepository.save(sa);
        log.info("Activated segment={} for applicationId={}", segmentEnum, request.getApplicationId());
        workflowNotifier.notifyByApplicationId(
                request.getApplicationId(),
                "Trading segment " + segmentEnum + " activated.",
                NotificationCategory.APPROVAL);
        return SegmentActivationResponseDTO.from(saved);
    }


    @Transactional
    public List<SegmentActivationResponseDTO> activateAll(String applicationId) {
        Application app = findApplicationOrThrow(applicationId);
        validateApplicationApproved(app);

        Set<SegmentActivationEnums.Segment> allowed = resolveAllowedSegments(applicationId);
        if (allowed.isEmpty()) {
            log.warn("No ALLOWED ProductPermissions for applicationId={} — no segments activated. "
                    + "Did the applicant complete the risk assessment?", applicationId);
            return List.of();
        }

        List<SegmentActivation> activations = allowed.stream()
                .map(segment -> {
                    Optional<SegmentActivation> existing = segmentActivationRepository
                            .findByApplication_ApplicationIdAndSegment(applicationId, segment);
                    if (existing.isPresent()) {
                        SegmentActivation sa = existing.get();
                        sa.setActivationStatus(SegmentActivationEnums.ActivationStatus.Active);
                        sa.setActivatedDate(LocalDateTime.now());
                        return sa;
                    }
                    return SegmentActivation.builder()
                            .application(app)
                            .segment(segment)
                            .activationStatus(SegmentActivationEnums.ActivationStatus.Active)
                            .activatedDate(LocalDateTime.now())
                            .build();
                })
                .collect(Collectors.toList());

        List<SegmentActivation> saved = segmentActivationRepository.saveAll(activations);
        log.info("Activated {} segments for applicationId={} (allowed by ProductPermission): {}",
                saved.size(), applicationId, allowed);
        return saved.stream().map(SegmentActivationResponseDTO::from).collect(Collectors.toList());
    }

    /**
     * Reads ProductPermission rows for the application, keeps only the ALLOWED
     * products, and maps each one to the matching trading segment(s). EQUITY
     * activates both Equity and Cash because the cash market is the venue for
     * equity orders — they are not tracked separately as a Product.
     */
    private Set<SegmentActivationEnums.Segment> resolveAllowedSegments(String applicationId) {
        List<Product> allowedProducts = productPermissionRepository
                .findByApplication_ApplicationIdAndPermissionStatus(applicationId, PermissionStatus.ALLOWED)
                .stream()
                .map(p -> p.getProduct())
                .collect(Collectors.toList());

        Set<SegmentActivationEnums.Segment> segments = EnumSet.noneOf(SegmentActivationEnums.Segment.class);
        for (Product p : allowedProducts) {
            switch (p) {
                case EQUITY:
                    segments.add(SegmentActivationEnums.Segment.Equity);
                    segments.add(SegmentActivationEnums.Segment.Cash);
                    break;
                case FO:
                    segments.add(SegmentActivationEnums.Segment.FO);
                    break;
                case CURRENCY:
                    segments.add(SegmentActivationEnums.Segment.Currency);
                    break;
                case COMMODITY:
                    segments.add(SegmentActivationEnums.Segment.Commodity);
                    break;
                case MF:
                    segments.add(SegmentActivationEnums.Segment.MF);
                    break;
                case BONDS:
                    segments.add(SegmentActivationEnums.Segment.Bonds);
                    break;
            }
        }
        return segments;
    }


    @Transactional
    public SegmentActivationResponseDTO deactivate(String applicationId, String segmentRaw) {
        SegmentActivationEnums.Segment segmentEnum = parseSegment(segmentRaw);

        SegmentActivation sa = segmentActivationRepository
                .findByApplication_ApplicationIdAndSegment(applicationId, segmentEnum)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Segment " + segmentEnum + " not found for applicationId=" + applicationId));

        sa.setActivationStatus(SegmentActivationEnums.ActivationStatus.Inactive);
        SegmentActivation saved = segmentActivationRepository.save(sa);
        log.info("Deactivated segment={} for applicationId={}", segmentEnum, applicationId);
        workflowNotifier.notifyByApplicationId(
                applicationId,
                "Trading segment " + segmentEnum + " deactivated.",
                NotificationCategory.APPROVAL);
        return SegmentActivationResponseDTO.from(saved);
    }

    @Transactional(readOnly = true)
    public List<SegmentActivationResponseDTO> listByApplicationId(String applicationId) {
        return segmentActivationRepository.findByApplication_ApplicationId(applicationId)
                .stream().map(SegmentActivationResponseDTO::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SegmentActivationResponseDTO> listActiveByApplicationId(String applicationId) {
        return segmentActivationRepository
                .findByApplication_ApplicationIdAndActivationStatus(
                        applicationId, SegmentActivationEnums.ActivationStatus.Active)
                .stream().map(SegmentActivationResponseDTO::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SegmentActivationResponseDTO getById(String segmentId) {
        return SegmentActivationResponseDTO.from(findOrThrow(segmentId));
    }

    @Transactional
    public void delete(String segmentId) {
        SegmentActivation sa = findOrThrow(segmentId);
        segmentActivationRepository.delete(sa);
        log.info("Deleted SegmentActivation segmentId={}", segmentId);
    }

    // Helpers

    private SegmentActivation findOrThrow(String segmentId) {
        return segmentActivationRepository.findById(segmentId)
                .orElseThrow(() -> new IllegalArgumentException("SegmentActivation not found: " + segmentId));
    }

    private Application findApplicationOrThrow(String applicationId) {
        return segmentActivationRepository.findApplicationById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found: " + applicationId));
    }

    private void validateApplicationApproved(Application app) {
        Status_Application status = app.getStatusApplication();
        if (status != Status_Application.APPROVED && status != Status_Application.SUBMITTED) {
            throw new IllegalStateException(
                    "Segments can only be activated for APPROVED or SUBMITTED applications. Current status: "
                            + status);
        }
    }

    private SegmentActivationEnums.Segment parseSegment(String raw) {
        for (SegmentActivationEnums.Segment s : SegmentActivationEnums.Segment.values()) {
            if (s.name().equalsIgnoreCase(raw.trim())) return s;
        }
        throw new IllegalArgumentException("Invalid segment '" + raw + "'. Allowed: "
                + Arrays.toString(SegmentActivationEnums.Segment.values()));
    }
}
