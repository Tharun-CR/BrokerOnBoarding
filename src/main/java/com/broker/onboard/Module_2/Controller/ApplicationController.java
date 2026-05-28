package com.broker.onboard.Module_2.Controller;

import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.Enums.Status_Application;
import com.broker.onboard.Module_2.Service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @GetMapping
    public ResponseEntity<?> getAllApplications() {
        return ResponseEntity.ok(applicationService.getAllApplications());
    }

    @GetMapping("/{applicationId}")
    public ResponseEntity<?> getApplicationById(@PathVariable String applicationId) {
        return applicationService.getApplicationById(applicationId)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new com.broker.onboard.Module_2.exception.ResourceNotFoundException("Application not found with ID: " + applicationId));
    }

    @GetMapping("/prospect/{prospectId}")
    public ResponseEntity<?> getApplicationsByProspectId(@PathVariable String prospectId) {
        return ResponseEntity.ok(applicationService.getApplicationsByProspectId(prospectId));
    }

    @GetMapping("/status/{statusApplication}")
    public ResponseEntity<?> getApplicationsByStatus(@PathVariable Status_Application statusApplication) {
        return ResponseEntity.ok(applicationService.getApplicationsByStatus(statusApplication));
    }

    @GetMapping("/query")
    public ResponseEntity<?> getApplicationsByApplicantTypeAndStatus(
            @RequestParam ApplicantType applicantType,
            @RequestParam Status_Application statusApplication) {
        return ResponseEntity.ok(applicationService.getApplicationsByApplicantTypeAndStatus(applicantType, statusApplication));
    }

    @PutMapping("/{applicationId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable String applicationId,
            @RequestBody Map<String, String> payload) {

        String statusStr = payload.get("status");
        if (statusStr == null || statusStr.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "status field is required"));
        }
        try {
            Status_Application statusApplication = Status_Application.valueOf(statusStr.toUpperCase());
            return ResponseEntity.ok(applicationService.updateApplicationStatus(applicationId, statusApplication));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status: " + statusStr));
        }
    }

    @DeleteMapping("/{applicationId}")
    public ResponseEntity<?> deleteApplication(@PathVariable String applicationId) {
        applicationService.deleteApplication(applicationId);
        return ResponseEntity.ok(Map.of("message", "Application deleted"));
    }
}