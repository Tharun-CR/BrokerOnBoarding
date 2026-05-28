package com.broker.onboard.module_3.controller;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import com.broker.onboard.module_3.dto.DocumentRequestDTO;
import com.broker.onboard.module_3.dto.DocumentResponseDTO;
import com.broker.onboard.module_3.dto.KycRecordRequestDTO;
import com.broker.onboard.module_3.enums.DocType;
import com.broker.onboard.module_3.enums.KycMode;
import com.broker.onboard.module_3.enums.VerificationStatus;
import com.broker.onboard.module_3.model.Document;
import com.broker.onboard.module_3.model.KycRecord;
import com.broker.onboard.module_3.repository.DocumentRepository;
import com.broker.onboard.module_3.repository.KycRecordRepository;
import com.broker.onboard.module_3.service.KycService;
import com.broker.onboard.module_3.service.OcrService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Paths;
import java.util.Map;
import java.util.Map;

@RestController
@RequestMapping("/api/kyc")
@CrossOrigin(origins = "*")
public class KycController {
    @Autowired
    private KycService kycService;
    @Autowired
    private DocumentRepository documentRepository;
    @Autowired
    private ApplicationRepository applicationRepository;
    @Autowired
    private KycRecordRepository kycRecordRepository;
    @Autowired
    private OcrService ocrService;
    // 1. Trigger Address Match (Simulated External Call)
    @PostMapping("/{applicationId}/init")
    public ResponseEntity<?> initializeKYC(
            @PathVariable String applicationId,
            @RequestParam("kycMode") KycMode kycMode) {

        // Phase 1 Simulation: Instead of calling KRA/UIDAI APIs, we instantly return a simulated Exact Match.
//        MatchResult simulatedMatchResult = MatchResult.EXACT;

        // TODO: Save the AddressCheck entity to the database with the result
        KycRecordRequestDTO requestDTO = new KycRecordRequestDTO();
        requestDTO.setApplicationId(applicationId);
        requestDTO.setKycMode(kycMode);

        return ResponseEntity.ok(kycService.initializeKYC(requestDTO));
    }

    // 2. Update Overall KYC Status (Compliance Maker Action)
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<?> updateKYCStatus(
            @PathVariable String applicationId,
            @RequestBody Map<String, String> payload) {

        VerificationStatus finalStatus = VerificationStatus.valueOf(payload.get("status").toUpperCase());
        String notes = payload.get("notes");

        // TODO: Fetch the KYCRecord, apply the finalStatus and notes, and save
        kycService.updateOverallKYCStatus(applicationId,finalStatus,notes);

        return ResponseEntity.ok(Map.of(
                "message", "Overall KYC Status updated to " + finalStatus
        ));
    }

    @GetMapping("/{applicationId}")
    public ResponseEntity<?> getKycRecord(@PathVariable String applicationId) {
        return ResponseEntity.ok(kycService.getKycRecordByApplicationId(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("KYC Record not found for Application ID: " + applicationId)));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getKycRecordsByStatus(@PathVariable VerificationStatus status) {
        return ResponseEntity.ok(kycService.getKycRecordsByStatus(status));
    }

    // ---------------------------------------------------------
    // NEW FEATURE: Video IPV (Ref) Capture
    // ---------------------------------------------------------
    @PostMapping("/{applicationId}/video-ipv")
    public ResponseEntity<?> captureVideoIPVReference(
            @PathVariable String applicationId,
            @RequestBody DocumentRequestDTO requestDTO) {

        String videoReferenceId = requestDTO.getFileUri();

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Application not found: " + applicationId));

        Document ipvDocument = new Document();
        ipvDocument.setApplication(application);
        ipvDocument.setDocType(DocType.IPV);
        ipvDocument.setFileUri(videoReferenceId);
        ipvDocument.setVerificationStatus(VerificationStatus.PENDING);
        Document savedDocument = documentRepository.save(ipvDocument);

        DocumentResponseDTO responseDTO = new DocumentResponseDTO();
        responseDTO.setDocumentId(savedDocument.getDocumentId());
        responseDTO.setApplicationId(applicationId);
        responseDTO.setDocType(savedDocument.getDocType());
        responseDTO.setFileUri(savedDocument.getFileUri());
        responseDTO.setUploadedDate(savedDocument.getUploadedDate());
        responseDTO.setVerificationStatus(savedDocument.getVerificationStatus());

        return ResponseEntity.ok(responseDTO);
    }

    // ---------------------------------------------------------
    // AML involvement category (applicant self-declares during doc upload)
    // ---------------------------------------------------------
    @PatchMapping("/{applicationId}/involvement")
    public ResponseEntity<?> updateInvolvement(
            @PathVariable String applicationId,
            @RequestParam("involvementCategory") AmlCheckType involvementCategory) {
        KycRecord record = kycRecordRepository.findByApplication_ApplicationId(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("KYC record not found for: " + applicationId));
        record.setInvolvementCategory(involvementCategory);
        kycRecordRepository.save(record);
        return ResponseEntity.ok(Map.of("message", "Involvement updated to " + involvementCategory));
    }

    // ---------------------------------------------------------
    // OCR via OpenRouter (Qwen 2.5 VL 72B Instruct, free tier)
    // ---------------------------------------------------------
    @PostMapping("/simulate-ocr")
    public ResponseEntity<?> runOCR(@RequestParam("documentId") String documentId) {
        Document doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new EntityNotFoundException("Document not found: " + documentId));
        try {
            Map<String, Object> data = ocrService.extractFields(
                    doc.getDocType(), Paths.get(doc.getFileUri()));
            return ResponseEntity.ok(Map.of(
                    "message", "OCR completed",
                    "docType", doc.getDocType(),
                    "data", data
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "message", "OCR failed: " + e.getMessage()
            ));
        }
    }
}
