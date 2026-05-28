package com.broker.onboard.Module_9.service;
 
import com.broker.onboard.Module_9.enums.BackOfficeExportStatus;
import com.broker.onboard.Module_9.model.BackOfficeExport;
import com.broker.onboard.Module_9.repository.BackOfficeExportRepository;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.time.LocalDateTime;
import java.util.Random;
 
@Slf4j
@Service
@RequiredArgsConstructor
public class BackOfficeMockIntegrationService {
 
    private final BackOfficeExportRepository repository;
    private final Random random = new Random();
 
    @Async
    @Transactional
    public void submitToBackOfficeMock(String exportId) {
        log.info("Transmitting payload to Mock Back-Office for Export ID: {}", exportId);
 
        try {
            // 1. Simulate legacy back-office processing time (3 seconds)
            Thread.sleep(3000);
 
            // 2. Fetch the pending record
            BackOfficeExport entity = repository.findById(exportId)
                    .orElseThrow(() -> new RuntimeException("Export record not found"));
 
            // Check against your Enum
            if (entity.getStatus() != BackOfficeExportStatus.GENERATED) {
                log.warn("Export ID {} is already processed. Current status: {}", exportId, entity.getStatus());
                return;
            }
 
            // 3. Generate a mock UCC (Unique Client Code) e.g., CLI8392
            String mockUcc = "CLI" + (1000 + random.nextInt(9000));
 
            // 4. Enrich the JSON payload to simulate a successful response
            if (entity.getPayloadJSON() != null && entity.getPayloadJSON().isObject()) {
                ObjectNode updatedPayload = (ObjectNode) entity.getPayloadJSON();
                updatedPayload.put("backOfficeStatus", "SUCCESS");
                updatedPayload.put("assignedUcc", mockUcc);
                updatedPayload.put("processedAt", LocalDateTime.now().toString());
                entity.setPayloadJSON(updatedPayload);
            }
 
            // 5. Update the status and export date
            entity.setStatus(BackOfficeExportStatus.POSTED);
            entity.setExportDate(LocalDateTime.now());
 
            repository.save(entity);
            log.info("Successfully posted to Back-Office. Assigned UCC: {} for Export ID: {}", mockUcc, exportId);
 
        } catch (InterruptedException e) {
            log.error("Back-Office Mock Integration was interrupted", e);
            Thread.currentThread().interrupt(); 
        } catch (Exception e) {
            log.error("Failed to process Back-Office mock integration for Export ID: {}", exportId, e);
            // Optionally update entity status to ExportStatus.FAILED here
        }
    }
}