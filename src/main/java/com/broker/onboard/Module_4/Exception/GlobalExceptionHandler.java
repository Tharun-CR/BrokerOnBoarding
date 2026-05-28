package com.broker.onboard.Module_4.Exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice(name = "module4GlobalExceptionHandler")
public class GlobalExceptionHandler {

    // ── Business Logic Exceptions ─────────────────────────────────────────────

    // 404 – escalation ID does not exist
    @ExceptionHandler(AmlEscalationNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleEscalationNotFound(AmlEscalationNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error(ex.getMessage()));
    }

    // 404 – applicationId does not exist in the system
    @ExceptionHandler(ApplicationNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleApplicationNotFound(ApplicationNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error(ex.getMessage()));
    }

    // 409 – application is APPROVED / REJECTED / WITHDRAWN, cannot escalate
    @ExceptionHandler(TerminalStatusException.class)
    public ResponseEntity<Map<String, String>> handleTerminalStatus(TerminalStatusException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 409 – a decision has already been recorded on this escalation
    @ExceptionHandler(DecisionAlreadyRecordedException.class)
    public ResponseEntity<Map<String, String>> handleDecisionAlreadyRecorded(DecisionAlreadyRecordedException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 403 – escalation has a decision and is a permanent audit record, cannot be deleted
    @ExceptionHandler(EscalationDeleteNotAllowedException.class)
    public ResponseEntity<Map<String, String>> handleEscalationDeleteNotAllowed(EscalationDeleteNotAllowedException ex) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(error(ex.getMessage()));
    }

    // 409 – escalation is closed (has a decision), no more edits allowed
    @ExceptionHandler(EscalationClosedException.class)
    public ResponseEntity<Map<String, String>> handleEscalationClosed(EscalationClosedException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 422 – application is still in DRAFT, must be SUBMITTED before it can be escalated
    @ExceptionHandler(ApplicationNotSubmittedException.class)
    public ResponseEntity<Map<String, String>> handleApplicationNotSubmitted(ApplicationNotSubmittedException ex) {
        return ResponseEntity
                .status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(error(ex.getMessage()));
    }

    // 409 – an open escalation already exists for this application
    @ExceptionHandler(DuplicateEscalationException.class)
    public ResponseEntity<Map<String, String>> handleDuplicateEscalation(DuplicateEscalationException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error(ex.getMessage()));
    }

    // 422 – the requested status change violates the allowed transition rules
    @ExceptionHandler(InvalidStatusTransitionException.class)
    public ResponseEntity<Map<String, String>> handleInvalidTransition(InvalidStatusTransitionException ex) {
        return ResponseEntity
                .status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(error(ex.getMessage()));
    }

    // 500 – the status update query ran but affected 0 rows (application disappeared mid-transaction)
    @ExceptionHandler(ApplicationStatusUpdateFailedException.class)
    public ResponseEntity<Map<String, String>> handleStatusUpdateFailed(ApplicationStatusUpdateFailedException ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(error(ex.getMessage()));
    }

    // ── Validation Exceptions ─────────────────────────────────────────────────

    // 400 – @NotNull / @NotBlank on request body fields
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> fieldErrors.put(fe.getField(), fe.getDefaultMessage()));

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of("errors", fieldErrors));
    }

    // 400 – invalid enum value in a path variable (e.g. /severity/EXTREME or /decision/INVALID)
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        String allowedValues = "";
        Class<?> requiredType = ex.getRequiredType();
        if (requiredType != null && requiredType.isEnum()) {
            allowedValues = " Allowed values: " +
                    Arrays.stream(requiredType.getEnumConstants())
                          .map(Object::toString)
                          .collect(Collectors.joining(", "));
        }
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(error("Invalid value '" + ex.getValue() + "' for parameter '" + ex.getName() + "'." + allowedValues));
    }

    // 400 – malformed JSON body or invalid enum value inside the JSON body
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableBody(HttpMessageNotReadableException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(error("Request body is missing or contains invalid values. Please check the JSON format and field types."));
    }

    // 400 – a required @RequestParam is missing from the request URL
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, String>> handleMissingParam(MissingServletRequestParameterException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(error("Required request parameter '" + ex.getParameterName() + "' of type " + ex.getParameterType() + " is missing."));
    }

    // ── HTTP-Level Exceptions ─────────────────────────────────────────────────

    // 404 – URL does not match any endpoint
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, String>> handleNoResourceFound(NoResourceFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(error("The requested URL was not found: " + ex.getResourcePath()));
    }

    // 405 – correct URL but wrong HTTP method (e.g. GET on a POST-only endpoint)
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<Map<String, String>> handleMethodNotAllowed(HttpRequestMethodNotSupportedException ex) {
        String supported = ex.getSupportedMethods() != null
                ? String.join(", ", ex.getSupportedMethods())
                : "N/A";
        return ResponseEntity
                .status(HttpStatus.METHOD_NOT_ALLOWED)
                .body(error("HTTP method '" + ex.getMethod() + "' is not allowed here. Supported: " + supported));
    }

    // ── Fallback ──────────────────────────────────────────────────────────────

    // 500 – anything unexpected that was not caught by the handlers above
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGeneric(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(error("An unexpected error occurred. Please try again later."));
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Map<String, String> error(String message) {
        return Map.of("error", message);
    }
}
