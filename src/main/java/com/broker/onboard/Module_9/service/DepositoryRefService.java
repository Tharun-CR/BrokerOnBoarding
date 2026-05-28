package com.broker.onboard.Module_9.service;

import com.broker.onboard.Module_9.dto.DepositoryRefDTO;
import com.broker.onboard.Module_9.enums.DepositoryStatus;
import com.broker.onboard.Module_9.model.DepositoryRef;
import com.broker.onboard.Module_9.repository.DepositoryRefRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepositoryRefService {

    private final DepositoryRefRepository repository;
    // Inject the Mock Integration Service
    private final CdslMockIntegrationService cdslMockService;

    // ─── CREATE ────────────────────────────────────────────────────────
    @Transactional
    public DepositoryRefDTO.Response createDepositoryRef(DepositoryRefDTO.CreateRequest request) {
        return convertToResponse(persistPendingFor(request.getApplicationId()));
    }

    // Primitive-arg overload used by post-approval automation (Module 8).
    // Avoids touching the validated DTO classes so the approval workflow
    // doesn't depend on jakarta.validation being resolvable in the IDE
    // build output.
    @Transactional
    public DepositoryRef createDepositoryRefForApplication(String applicationId) {
        return persistPendingFor(applicationId);
    }

    private DepositoryRef persistPendingFor(String applicationId) {
        DepositoryRef model = new DepositoryRef();
        model.setDpRefId("DP-" + UUID.randomUUID().toString().substring(0, 8));
        model.setApplicationId(applicationId);
        model.setDpId(null);
        model.setBoId(null);
        model.setStatus(DepositoryStatus.PENDING);
        model.setMappingDate(LocalDateTime.now());

        DepositoryRef savedModel = repository.save(model);
        scheduleCdslMock(savedModel.getDpRefId());
        return savedModel;
    }

    // The CDSL mock async thread re-reads the depository row. If invoked from
    // inside this @Transactional method the row hasn't committed yet, so the
    // async thread throws "Depository Reference not found". Defer to after
    // the outer transaction commits.
    private void scheduleCdslMock(String dpRefId) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    cdslMockService.submitToCdslMock(dpRefId);
                }
            });
        } else {
            cdslMockService.submitToCdslMock(dpRefId);
        }
    }

    // ─── READ: by primary key ──────────────────────────────────────────
    public DepositoryRefDTO.Response getByDpRefId(String id) {
        DepositoryRef model = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Depository Reference not found with ID: " + id));
        return convertToResponse(model);
    }

    // ─── READ: all refs for a given application ────────────────────────
    public List<DepositoryRefDTO.Response> getByApplicationId(String applicationId) {
        return repository.findByApplicationId(applicationId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // ─── UPDATE STATUS ─────────────────────────────────────────────────
    @Transactional
    public DepositoryRefDTO.Response updateDepositoryStatus(String id, DepositoryRefDTO.StatusUpdateRequest request) {
        DepositoryRef model = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Depository Reference not found with ID: " + id));

        if (request.getDpId() != null) {
            model.setDpId(request.getDpId());
        }
        if (request.getBoId() != null) {
            model.setBoId(request.getBoId());
        }

        model.setStatus(request.getStatus());
        model.setMappingDate(LocalDateTime.now());

        return convertToResponse(repository.save(model));
    }

    // ─── DELETE ─────────────────────────────────────────────────────────
    @Transactional
    public void deleteDepository(String id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Depository Reference not found with ID: " + id);
        }
        repository.deleteById(id);
    }

    // ─── ENTITY → RESPONSE DTO ─────────────────────────────────────────
    private DepositoryRefDTO.Response convertToResponse(DepositoryRef model) {
        DepositoryRefDTO.Response res = new DepositoryRefDTO.Response();
        res.setDpRefId(model.getDpRefId());
        res.setApplicationId(model.getApplicationId());
        res.setDpId(model.getDpId());
        res.setBoId(model.getBoId());
        res.setMappingDate(model.getMappingDate());
        // Handle Enum to String conversion safely
        if (model.getStatus() != null) {
            res.setStatus(model.getStatus());
        }
        return res;
    }
}