package com.broker.onboard.module_3.controller;

import com.broker.onboard.module_3.dto.DocumentResponseDTO;
import com.broker.onboard.module_3.enums.DocType;
import com.broker.onboard.module_3.enums.VerificationStatus;
import com.broker.onboard.module_3.model.Document;
import com.broker.onboard.module_3.service.DocumentService;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;


@Slf4j
@RestController
@RequestMapping("/api/kyc/documents")
@CrossOrigin(origins = "*") // Allow frontend Angular/React to connect
public class DocumentController {
    @Autowired
    private DocumentService documentService;
    // Define your local storage folder for Phase-1
    private static final String UPLOAD_DIR = "C:/BrokerOnboard/uploads/";

    private DocumentResponseDTO toResponseDTO(Document doc) {
        DocumentResponseDTO dto = new DocumentResponseDTO();
        dto.setDocumentId(doc.getDocumentId());
        dto.setApplicationId(doc.getApplication().getApplicationId());
        dto.setDocType(doc.getDocType());
        dto.setFileUri(doc.getFileUri());
        dto.setUploadedDate(doc.getUploadedDate());
        dto.setVerificationStatus(doc.getVerificationStatus());
        dto.setNotes(doc.getNotes());
        return dto;
    }

    // 1. Upload a Document (Applicant Action)
    @PostMapping("/{applicationId}/upload")
    public ResponseEntity<?> uploadDocument(
            @PathVariable String applicationId,
            @RequestParam("docType") DocType docType,
            @RequestParam("file") MultipartFile file) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty");
        }

        try {
            // Ensure directory exists
            File directory = new File(UPLOAD_DIR);
            if (!directory.exists()) {
                directory.mkdirs();
            }

            // Generate a secure filename to prevent overwriting
            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(UPLOAD_DIR, fileName);

            // Save the physical file
            Files.copy(file.getInputStream(), filePath);

            // Save the Document entity to the database
            Document savedDocument = documentService.saveDocument(applicationId, docType, filePath.toString());

            return ResponseEntity.ok(toResponseDTO(savedDocument));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Could not upload the file: " + e.getMessage());
        }
    }

    // 2. Fetch all Documents for an Application (Ops Maker Action)
    @GetMapping("/{applicationId}")
    public ResponseEntity<?> getApplicationDocuments(@PathVariable String applicationId) {
        List<Document> documents = documentService.getDocumentsByApplicationId(applicationId);
        List<DocumentResponseDTO> responseDTOs = documents.stream().map(this::toResponseDTO).toList();
        return ResponseEntity.ok(responseDTOs);
    }

    @GetMapping("/status")
    public ResponseEntity<?> getDocumentsByStatus(@RequestParam VerificationStatus status) {
        List<Document> documents = documentService.getDocumentsByVerificationStatus(status);
        if (documents.isEmpty()) {
            throw new EntityNotFoundException("No documents found with status: " + status);
        }
        List<DocumentResponseDTO> responseDTOs = documents.stream().map(this::toResponseDTO).toList();
        return ResponseEntity.ok(responseDTOs);
    }

    @GetMapping("/{applicationId}/type")
    public ResponseEntity<?> getDocumentsByApplicationIdAndDocType(@PathVariable String applicationId, @RequestParam DocType docType) {
        List<Document> documents = documentService.getDocumentsByApplicationIdAndDocType(applicationId, docType);
        List<DocumentResponseDTO> responseDTOs = documents.stream().map(this::toResponseDTO).toList();
        return ResponseEntity.ok(responseDTOs);
    }

    // 3. Stream the raw uploaded file so Ops can preview it in the browser.
    // Reads the bytes directly (avoiding UrlResource path quirks on Windows)
    // and returns them with the right Content-Type so <img>/<iframe> works
    // when the frontend fetches as a blob via the authenticated axios client.
    //
    // Path is /file/{documentId} (NOT /{documentId}/file) to avoid Spring
    // ambiguity with the sibling GET /{applicationId} that already maps the
    // first segment as an application id.
    @GetMapping("/file/{documentId}")
    public ResponseEntity<byte[]> getDocumentFile(@PathVariable String documentId) {
        Document document = documentService.getDocumentById(documentId);
        String fileUri = document.getFileUri();
        log.info("Streaming document {} from {}", documentId, fileUri);

        Path path;
        try {
            path = Paths.get(fileUri);
        } catch (RuntimeException e) {
            log.error("Invalid stored file path '{}' for document {}", fileUri, documentId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

        if (!Files.exists(path)) {
            throw new EntityNotFoundException("File missing on disk for document " + documentId);
        }

        byte[] bytes;
        try {
            bytes = Files.readAllBytes(path);
        } catch (IOException e) {
            log.error("Failed to read document {} from disk at {}", documentId, path, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

        String contentType = null;
        try {
            contentType = Files.probeContentType(path);
        } catch (IOException e) {
            log.warn("Could not probe content type for {}", path, e);
        }
        if (contentType == null) {
            contentType = guessContentTypeFromName(path.getFileName().toString());
        }

        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(contentType);
        } catch (RuntimeException e) {
            log.warn("Bad content-type '{}' for {}, falling back to octet-stream", contentType, path);
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + path.getFileName().toString() + "\"")
                .body(bytes);
    }

    private static String guessContentTypeFromName(String name) {
        String lower = name.toLowerCase();
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".gif")) return "image/gif";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".pdf")) return "application/pdf";
        return MediaType.APPLICATION_OCTET_STREAM_VALUE;
    }

    // 4. Update Verification Status (Ops Maker Action)
    @PutMapping("/{documentId}/status")
    public ResponseEntity<?> updateDocumentStatus(
            @PathVariable String documentId,
            @RequestParam VerificationStatus verificationStatus,
            @RequestParam(required = false) String notes) {

        Document updatedDocument = documentService.updateDocumentStatus(documentId, verificationStatus, notes);

        return ResponseEntity.ok(toResponseDTO(updatedDocument));
    }
}
