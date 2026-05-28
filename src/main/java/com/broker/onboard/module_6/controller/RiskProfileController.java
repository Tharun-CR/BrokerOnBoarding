package com.broker.onboard.module_6.controller;

import com.broker.onboard.module_6.dto.RiskSuitabilityDTOs;
import com.broker.onboard.module_6.model.RiskProfile;
import com.broker.onboard.module_6.repository.RiskProfileRepository;
import com.broker.onboard.module_6.service.RiskProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
 
/**
* Controller for handling Risk Assessment and Profile retrieval.
* Path: /api/v1/applications/{applicationId}/risk-profile
*/
@RestController
@RequestMapping("/api/v1/applications/{applicationId}/risk-profile")
public class RiskProfileController {
 
    @Autowired
    private RiskProfileService riskProfileService;
 
    @Autowired
    private RiskProfileRepository riskProfileRepository;
 
    /**
     * POST: Submit the questionnaire and calculate risk class.
     * This triggers the internal logic to also generate permissions.
     */
    @PostMapping
    public ResponseEntity<RiskSuitabilityDTOs.RiskProfileResponse> submitAssessment(
            @PathVariable String applicationId,
            @RequestBody RiskSuitabilityDTOs.AssessmentRequest request) {

        String json = request.getQuestionnaireJson();
        if ((json == null || json.isBlank()) && request.getRiskScore() != null) {
            json = String.format("{\"answers\":[{\"question\":\"overall\",\"points\":%d}]}", request.getRiskScore());
        }
        RiskProfile profile = riskProfileService.processAssessment(applicationId, json);
 
        RiskSuitabilityDTOs.RiskProfileResponse response = mapToResponse(profile);
        return ResponseEntity.ok(response);
    }
    @PutMapping
    public ResponseEntity<RiskSuitabilityDTOs.RiskProfileResponse> updateAssessment(
            @PathVariable String applicationId,
            @RequestBody RiskSuitabilityDTOs.AssessmentRequest request) {

        RiskProfile updateprofile = riskProfileService.updateAssessment(applicationId, request.getQuestionnaireJson());

        RiskSuitabilityDTOs.RiskProfileResponse response = mapToResponse(updateprofile);
        return ResponseEntity.ok(response);
    }
 
    /**
     * GET: Retrieve the existing risk profile result.
     */
    @GetMapping
    public ResponseEntity<RiskSuitabilityDTOs.RiskProfileResponse> getProfile(@PathVariable String applicationId) {
        RiskProfile profile = riskProfileRepository.findByApplication_ApplicationId(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Risk Profile not found for ID: " + applicationId));

        return ResponseEntity.ok(mapToResponse(profile));
    }
    private RiskSuitabilityDTOs.RiskProfileResponse mapToResponse(RiskProfile profile) {
        RiskSuitabilityDTOs.RiskProfileResponse response = new RiskSuitabilityDTOs.RiskProfileResponse();
        response.setRiskId(profile.getRiskId());
        response.setScore(profile.getScore());
        response.setRiskClass(profile.getRiskClass().name());
        response.setAssessedDate(profile.getAssessedDate());
        return response;
    }
}