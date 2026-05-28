package com.broker.onboard.Module_9.service;

import com.broker.onboard.Module_9.model.DepositoryRef;
import com.broker.onboard.Module_9.repository.DepositoryRefRepository;
import lombok.RequiredArgsConstructor;
import com.broker.onboard.Module_9.enums.DepositoryStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.time.LocalDateTime;
import java.util.Random;
 
@Slf4j
@Service
@RequiredArgsConstructor
public class CdslMockIntegrationService {
 
    private final DepositoryRefRepository repository;
    private final Random random = new Random();
 
    // The DP ID assigned to your broker by CDSL (Standard CDSL DP IDs start with 12)
    private static final String BROKER_DP_ID = "12099999";
 
    /**
     * @Async runs this method in a background thread so the REST API responds immediately.
     * Ensure you have @EnableAsync on your main Spring Boot Application class.
     */
    @Async
    @Transactional
    public void submitToCdslMock(String dpRefId) {
        log.info("Initiating mock CDSL account opening for DP Ref ID: {}", dpRefId);
 
        try {
            // 1. Simulate network latency and CDSL processing time (2 seconds)
            Thread.sleep(2000);
 
            // 2. Fetch the pending record from the database
            DepositoryRef entity = repository.findById(dpRefId)
                    .orElseThrow(() -> new RuntimeException("Depository Reference not found"));
 
            if (DepositoryStatus.PENDING!=entity.getStatus()) {
                log.warn("DP Ref ID {} is not in PENDING state. Current state: {}", dpRefId, entity.getStatus());
                return;
            }
 
            // 3. Generate a mock 8-digit Beneficial Owner ID (BOID)
            String clientPortion = String.format("%08d", random.nextInt(99999999));
            String full16DigitBoId = BROKER_DP_ID + clientPortion;
            // 4. Update the entity with the mock response data
            entity.setDpId(BROKER_DP_ID);
            entity.setBoId(full16DigitBoId);
            entity.setStatus(DepositoryStatus.MAPPED);
            entity.setMappingDate(LocalDateTime.now());
 
            // 5. Save the updated record
            repository.save(entity);
            log.info("Successfully mapped CDSL Demat Account. DPID: {}, BOID: {} for DP Ref ID: {}", 
                     BROKER_DP_ID, clientPortion, dpRefId);
 
        } catch (InterruptedException e) {
            log.error("CDSL Mock Integration was interrupted", e);
            Thread.currentThread().interrupt(); // Restore interrupted state
        } catch (Exception e) {
            log.error("Failed to process CDSL mock integration for DP Ref ID: {}", dpRefId, e);
            // In a real scenario, you would update the entity status to "FAILED" here
        }
    }
}