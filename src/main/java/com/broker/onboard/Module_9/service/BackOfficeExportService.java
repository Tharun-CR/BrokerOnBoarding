package com.broker.onboard.Module_9.service;

import com.broker.onboard.Module_9.dto.BackOfficeExportDTO;
import com.broker.onboard.Module_9.enums.BackOfficeExportStatus;
import com.broker.onboard.Module_9.model.BackOfficeExport;
import com.broker.onboard.Module_9.repository.BackOfficeExportRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BackOfficeExportService {

    private final ObjectMapper objectMapper= new ObjectMapper();

    private final BackOfficeExportRepository repository;
    // Inject the Mock Service
    private final BackOfficeMockIntegrationService backOfficeMockService;

    // ─── CREATE ────────────────────────────────────────────────────────
    @Transactional
    public BackOfficeExportDTO.Response createBackOfficeExport(BackOfficeExportDTO.CreateRequest request) {
        return convertToResponse(persistGeneratedFor(request.getApplicationId(), request.getPayloadJSON()));
    }

    // Primitive-arg overload used by post-approval automation (Module 8).
    // Avoids touching the validated DTO classes so the approval workflow
    // doesn't depend on jakarta.validation being resolvable in the IDE
    // build output.
    @Transactional
    public BackOfficeExport createBackOfficeExportForApplication(String applicationId, Map<String, Object> payload) {
        return persistGeneratedFor(applicationId, payload);
    }

    private BackOfficeExport persistGeneratedFor(String applicationId, Map<String, Object> payload) {
        BackOfficeExport model = new BackOfficeExport();
        model.setExportId("EXP-" + UUID.randomUUID().toString().substring(0, 8));
        model.setApplicationId(applicationId);
        JsonNode jsonNode = objectMapper.valueToTree(payload);
        model.setPayloadJSON(jsonNode);
        model.setStatus(BackOfficeExportStatus.GENERATED);

        BackOfficeExport savedModel = repository.save(model);
        scheduleBackOfficeMock(savedModel.getExportId());
        return savedModel;
    }

    // The async mock starts a parallel thread that re-reads the export row.
    // If we invoke it directly from inside this @Transactional method the row
    // hasn't committed yet, so the async thread throws "Export record not
    // found". Register an after-commit hook so the async only fires once the
    // outer transaction is durable (and so it works whether or not we're
    // inside a transaction at the call site).
    private void scheduleBackOfficeMock(String exportId) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    backOfficeMockService.submitToBackOfficeMock(exportId);
                }
            });
        } else {
            backOfficeMockService.submitToBackOfficeMock(exportId);
        }
    }

    // ─── READ: by primary key ──────────────────────────────────────────
    public BackOfficeExportDTO.Response getByExportId(String id) {
        BackOfficeExport model = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Export record not found with ID: " + id));
        return convertToResponse(model);
    }

    // ─── READ: all exports for a given application ─────────────────────
    public List<BackOfficeExportDTO.Response> getByApplicationId(String applicationId) {
        return repository.findByApplicationId(applicationId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // ─── UPDATE STATUS ─────────────────────────────────────────────────
    @Transactional
    public BackOfficeExportDTO.Response updateBackOfficeExportStatus(String id, BackOfficeExportDTO.StatusUpdateRequest request) {
        BackOfficeExport model = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Export record not found with ID: " + id));

        model.setStatus(request.getStatus());
        if (request.getStatus() == BackOfficeExportStatus.POSTED) {
            model.setExportDate(LocalDateTime.now());
        }

        return convertToResponse(repository.save(model));
    }

    // ─── DELETE ─────────────────────────────────────────────────────────
    @Transactional
    public void deleteBackOfficeExport(String id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Export record not found with ID: " + id);
        }
        repository.deleteById(id);
    }

    // ─── ENTITY → RESPONSE DTO ─────────────────────────────────────────
    private BackOfficeExportDTO.Response convertToResponse(BackOfficeExport model) {
        BackOfficeExportDTO.Response res = new BackOfficeExportDTO.Response();
        res.setExportId(model.getExportId());
        res.setApplicationId(model.getApplicationId());
        if (model.getPayloadJSON() != null)
        {
            Map<String, Object> cleanMap = objectMapper.convertValue(
                    model.getPayloadJSON(),
                    new TypeReference<Map<String, Object>>() {} );
            res.setPayloadJSON(cleanMap);
        }
        res.setExportDate(model.getExportDate());
        if (model.getStatus() != null) {
            res.setStatus(model.getStatus());
        }
        return res;
    }
}