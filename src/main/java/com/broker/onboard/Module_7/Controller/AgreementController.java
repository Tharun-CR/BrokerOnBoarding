package com.broker.onboard.Module_7.Controller;

import com.broker.onboard.Module_7.DTO.AgreementRequestDTO;
import com.broker.onboard.Module_7.DTO.AgreementResponseDTO;
import com.broker.onboard.Module_7.DTO.ConsentUpdateDTO;
import com.broker.onboard.Module_7.DTO.ESignUpdateDTO;
import com.broker.onboard.Module_7.Service.AgreementService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agreements")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class AgreementController {

    private final AgreementService agreementService;

    @PostMapping
    public ResponseEntity<AgreementResponseDTO> create(@RequestBody AgreementRequestDTO request) {
        return ResponseEntity.ok(agreementService.create(request));
    }

    @GetMapping("/{agreementId}")
    public ResponseEntity<AgreementResponseDTO> getById(@PathVariable String agreementId) {
        return ResponseEntity.ok(agreementService.getById(agreementId));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<List<AgreementResponseDTO>> getByApplication(@PathVariable String applicationId) {
        return ResponseEntity.ok(agreementService.listByApplication(applicationId));
    }

    @PutMapping("/{agreementId}/consent")
    public ResponseEntity<AgreementResponseDTO> setConsent(@PathVariable String agreementId,
                                                           @RequestBody ConsentUpdateDTO dto) {
        return ResponseEntity.ok(agreementService.setConsent(agreementId, dto));
    }

    @PutMapping("/{agreementId}/esign")
    public ResponseEntity<AgreementResponseDTO> updateESign(@PathVariable String agreementId,
                                                            @RequestBody ESignUpdateDTO dto) {
        return ResponseEntity.ok(agreementService.updateESign(agreementId, dto));
    }

    @DeleteMapping("/{agreementId}")
    public ResponseEntity<Void> deleteById(@PathVariable String agreementId) {
        agreementService.deleteById(agreementId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/application/{applicationId}/type/{agreementType}")
    public ResponseEntity<Void> deleteByApplicationAndType(@PathVariable String applicationId,
                                                           @PathVariable String agreementType) {
        agreementService.deleteByApplicationAndType(applicationId, agreementType);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/application/{applicationId}")
    public ResponseEntity<String> deleteAllByApplication(@PathVariable String applicationId) {
        long deleted = agreementService.deleteAllByApplication(applicationId);
        return ResponseEntity.ok("Deleted " + deleted + " agreements for applicationId=" + applicationId);
    }
}
