package com.broker.onboard.Module_8.Controller;

import com.broker.onboard.Module_8.Exception.ApprovalApplicationNotFoundException;
import com.broker.onboard.Module_8.Exception.ApprovalFieldRequiredException;
import com.broker.onboard.Module_8.Exception.ApprovalMismatchException;
import com.broker.onboard.Module_8.Exception.ApprovalNotFoundException;
import com.broker.onboard.Module_8.Exception.ApprovalTerminalStatusException;
import com.broker.onboard.Module_8.Service.ApprovalService;
import com.broker.onboard.Module_8.dto.ApprovalRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/applications/{applicationId}/approvals")
@CrossOrigin(origins = "*")
public class ApprovalController {

    @Autowired
    private ApprovalService approvalService;

    // ── Endpoints ─────────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<?> create(@PathVariable String applicationId,
                                    @RequestBody ApprovalRequestDTO request) {
        var saved = approvalService.create(applicationId, request);
        return ResponseEntity.ok(Map.of(
                "message", "Approval recorded successfully",
                "approvalId", saved.getApprovalId(),
                "applicationId", saved.getApplicationId(),
                "decision", saved.getDecision()
        ));
    }

    @GetMapping
    public ResponseEntity<?> list(@PathVariable String applicationId) {
        return ResponseEntity.ok(approvalService.list(applicationId));
    }

    @GetMapping("/{approvalId}")
    public ResponseEntity<?> get(@PathVariable String applicationId,
                                 @PathVariable Long approvalId) {
        return ResponseEntity.ok(approvalService.get(applicationId, approvalId));
    }

    @PutMapping("/{approvalId}")
    public ResponseEntity<?> update(@PathVariable String applicationId,
                                    @PathVariable Long approvalId,
                                    @RequestBody ApprovalRequestDTO request) {
        return ResponseEntity.ok(approvalService.update(applicationId, approvalId, request));
    }

    @DeleteMapping("/{approvalId}")
    public ResponseEntity<?> delete(@PathVariable String applicationId,
                                    @PathVariable Long approvalId) {
        approvalService.delete(applicationId, approvalId);
        return ResponseEntity.ok(Map.of("message", "Approval deleted successfully"));
    }

    // ── Exception Handlers ────────────────────────────────────────────────────

    // 400 – a required field is missing in the request
    @ExceptionHandler(ApprovalFieldRequiredException.class)
    public ResponseEntity<Map<String, String>> handleFieldRequired(ApprovalFieldRequiredException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(error(ex.getMessage()));
    }

    // 404 – applicationId does not exist in the system
    @ExceptionHandler(ApprovalApplicationNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleApplicationNotFound(ApprovalApplicationNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error(ex.getMessage()));
    }

    // 404 – approvalId does not exist in the system
    @ExceptionHandler(ApprovalNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleApprovalNotFound(ApprovalNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error(ex.getMessage()));
    }

    // 409 – application is in a terminal state (APPROVED, REJECTED, WITHDRAWN), cannot record approval
    @ExceptionHandler(ApprovalTerminalStatusException.class)
    public ResponseEntity<Map<String, String>> handleTerminalStatus(ApprovalTerminalStatusException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 409 – the approval does not belong to the given application
    @ExceptionHandler(ApprovalMismatchException.class)
    public ResponseEntity<Map<String, String>> handleApprovalMismatch(ApprovalMismatchException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Map<String, String> error(String message) {
        return Map.of("error", message);
    }
}
