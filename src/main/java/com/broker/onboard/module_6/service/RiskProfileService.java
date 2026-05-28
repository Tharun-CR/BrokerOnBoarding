package com.broker.onboard.module_6.service;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_6.enums.RiskClass;
import com.broker.onboard.module_6.model.RiskProfile;
import com.broker.onboard.module_6.repository.RiskProfileRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
 
import java.time.LocalDateTime;
import java.util.UUID;
 
@Service
public class RiskProfileService {
 
    @Autowired
    private RiskProfileRepository riskProfileRepository;

    @Autowired
    private ProductPermissionService productPermissionService;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Main entry point for processing a submitted risk questionnaire.
     */
    @Transactional
    public RiskProfile processAssessment(String applicationId, String questionnaireJson) {
        // 1. Fetch the Application
        Application application = riskProfileRepository.findApplicationById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found for ID: " + applicationId));
 
        // 2. Parse JSON and Calculate Score
        int score = calculateScoreFromJson(questionnaireJson);
        RiskClass riskClass = determineRiskClass(score);
 
        // 3. Find existing profile or create a new one
        RiskProfile profile = riskProfileRepository.findByApplication_ApplicationId(applicationId)
                .orElseGet(RiskProfile::new);
 
        if (profile.getRiskId() == null) {
            profile.setRiskId(UUID.randomUUID().toString());
            profile.setApplication(application);
        }
        profile.setQuestionnaireJson(questionnaireJson);
        profile.setScore(score);
        profile.setRiskClass(riskClass);
        profile.setAssessedDate(LocalDateTime.now());
 
        // 4. Save the Risk Profile
        RiskProfile savedProfile = riskProfileRepository.save(profile);
 
        // 5. Delegate to ProductPermissionService to generate access rights
        productPermissionService.assignPermissions(application, riskClass);

        workflowNotifier.notifyByApplicationId(
                applicationId,
                "Risk profile assessed: " + riskClass + " (score " + score
                        + "). Product permissions updated.",
                NotificationCategory.PENDENCY);

        return savedProfile;
    }
 
    /**
     * Mocks the parsing of the JSON questionnaire to generate a score.
     */
    private int calculateScoreFromJson(String json) {
        // Implement actual JSON parsing logic (e.g., using Jackson ObjectMapper)

        try {
            // Read the JSON string into a structured tree
            JsonNode rootNode = objectMapper.readTree(json);
            JsonNode answersNode = rootNode.path("answers");
            int totalScore = 0;
            // Loop through the "answers" array and sum up the "points"
            if (answersNode.isArray()) {
                for (JsonNode answer : answersNode) {
                    totalScore += answer.path("points").asInt(0);
                }
            }
            return totalScore;
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid Questionnaire JSON format", e);
        }
    }
 
    /**
     * Maps the numerical score to a predefined Risk Class.
     */
    private RiskClass determineRiskClass(int score) {
        if (score < 40) return RiskClass.CONSERVATIVE;
        if (score < 70) return RiskClass.MODERATE;
        return RiskClass.AGGRESSIVE;
    }

    public RiskProfile updateAssessment(String applicationId, String questionnaireJson) {
        // Verify existence first
        riskProfileRepository.findByApplication_ApplicationId(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("No existing risk profile found to update for ID: " + applicationId));

        // Re-use the processing logic (which handles overwriting the fields)
        return processAssessment(applicationId, questionnaireJson);
    }
}