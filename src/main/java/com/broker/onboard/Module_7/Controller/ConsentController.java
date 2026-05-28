package com.broker.onboard.Module_7.Controller;

import com.broker.onboard.Module_7.Entity.Consent;
import com.broker.onboard.Module_7.Enums.ConsentEnums.ConsentType;
import com.broker.onboard.Module_7.Exception.ApplicationNotFoundException;
import com.broker.onboard.Module_7.Exception.ConsentDeleteNotAllowedException;
import com.broker.onboard.Module_7.Exception.ConsentFieldRequiredException;
import com.broker.onboard.Module_7.Exception.ConsentNotFoundException;
import com.broker.onboard.Module_7.Exception.ConsentVersionConflictException;
import com.broker.onboard.Module_7.Exception.DuplicateConsentException;
import com.broker.onboard.Module_7.Exception.InvalidGrantedDateException;
import com.broker.onboard.Module_7.Service.ConsentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/consents")
@RequiredArgsConstructor
public class ConsentController {

    private final ConsentService consentService;

    // ── Endpoints ─────────────────────────────────────────────────────────────

    @PostMapping("/applications/{applicationId}/consents")
    public ResponseEntity<Consent> createForApplication(@PathVariable String applicationId,
                                                        @RequestBody Consent consent) {
        Consent saved = consentService.create(applicationId, consent);
        return ResponseEntity.created(URI.create("/api/consents/" + saved.getConsentId())).body(saved);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Consent> getById(@PathVariable String id) {
        return ResponseEntity.ok(consentService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<Consent>> getAll(@RequestParam(required = false) String applicationId) {
        if (applicationId != null && !applicationId.isBlank()) {
            return ResponseEntity.ok(consentService.getByApplicationId(applicationId));
        }
        return ResponseEntity.ok(consentService.getAll());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Consent> update(@PathVariable String id,
                                          @RequestParam(required = false) String applicationId,
                                          @RequestBody Consent updated) {
        return ResponseEntity.ok(consentService.update(id, applicationId, updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        consentService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/applications/{applicationId}/summary/submit")
    public ResponseEntity<?> missingForSubmit(@PathVariable String applicationId) {
        return ResponseEntity.ok(consentService.summarizeMissingForSubmit(applicationId));
    }

    @GetMapping("/applications/{applicationId}/summary/approve")
    public ResponseEntity<?> missingForApprove(@PathVariable String applicationId) {
        return ResponseEntity.ok(consentService.summarizeMissingForApprove(applicationId));
    }

    @PutMapping("/applications/{applicationId}/types/{type}")
    public ResponseEntity<?> updateByType(@PathVariable String applicationId,
                                          @PathVariable ConsentType type,
                                          @RequestBody Consent body) {
        Consent current = consentService.getByApplicationId(applicationId).stream()
                .filter(c -> c.getConsentType() == type)
                .findFirst()
                .orElseThrow(() -> new ConsentNotFoundException(applicationId, type));

        if (body.getGranted() == null) {
            throw new ConsentFieldRequiredException("granted");
        }

        Consent patch = new Consent();
        patch.setConsentType(type);
        patch.setGranted(body.getGranted());
        patch.setGrantedDate(body.getGrantedDate() != null ? body.getGrantedDate() : current.getGrantedDate());
        return ResponseEntity.ok(consentService.update(current.getConsentId(), null, patch));
    }

    // ── Exception Handlers ────────────────────────────────────────────────────

    // 400 – required consent field (consentType / granted) is missing from request body
    @ExceptionHandler(ConsentFieldRequiredException.class)
    public ResponseEntity<Map<String, String>> handleConsentFieldRequired(ConsentFieldRequiredException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(error(ex.getMessage()));
    }

    // 404 – consent ID does not exist
    @ExceptionHandler(ConsentNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleConsentNotFound(ConsentNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error(ex.getMessage()));
    }

    // 404 – application ID does not exist
    @ExceptionHandler(ApplicationNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleApplicationNotFound(ApplicationNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error(ex.getMessage()));
    }

    // 403 – trying to delete a required granted consent
    @ExceptionHandler(ConsentDeleteNotAllowedException.class)
    public ResponseEntity<Map<String, String>> handleConsentDeleteNotAllowed(ConsentDeleteNotAllowedException ex) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(error(ex.getMessage()));
    }

    // 409 – same consent type already exists for this application
    @ExceptionHandler(DuplicateConsentException.class)
    public ResponseEntity<Map<String, String>> handleDuplicateConsent(DuplicateConsentException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 422 – grantedDate provided but granted=No
    @ExceptionHandler(InvalidGrantedDateException.class)
    public ResponseEntity<Map<String, String>> handleInvalidGrantedDate(InvalidGrantedDateException ex) {
        return ResponseEntity
                .status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(error(ex.getMessage()));
    }

    // 409 – application-level version conflict detected
    @ExceptionHandler(ConsentVersionConflictException.class)
    public ResponseEntity<Map<String, String>> handleConsentVersionConflict(ConsentVersionConflictException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 409 – JPA-level optimistic lock (@Version conflict)
    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<Map<String, String>> handleOptimisticLock(ObjectOptimisticLockingFailureException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error("The record was updated by another request. Please fetch the latest data and retry."));
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Map<String, String> error(String message) {
        return Map.of("error", message);
    }
}
