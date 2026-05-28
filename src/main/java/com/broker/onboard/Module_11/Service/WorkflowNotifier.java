package com.broker.onboard.Module_11.Service;

import com.broker.onboard.Module_1.entity.User;
import com.broker.onboard.Module_1.repository.UserRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_2.model.Application;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Cross-module helper that fires a workflow-step notification for a given
 * applicationId. Resolves the applicant userId via
 * application -> prospect -> email -> user (matches PostApprovalWorkflow).
 *
 * All failures are swallowed and logged — a notification miss must never
 * abort the underlying workflow step.
 */
@Slf4j
@Service
public class WorkflowNotifier {

    @Autowired private NotificationService notificationService;
    @Autowired private ApplicationRepository applicationRepository;
    @Autowired private UserRepository userRepository;

    // @Transactional opens a session for the duration of this method so that
    // the LAZY `Application.prospect` association can be traversed safely.
    // Critical when called from @Async PostApprovalWorkflow — the async thread
    // has no inherited session, and accessing getProspect() outside a session
    // would throw LazyInitializationException. NotificationService.createNotification
    // is annotated REQUIRES_NEW so the actual write happens in its own
    // transaction regardless of this read-only outer one.
    @Transactional(readOnly = true)
    public void notifyByApplicationId(String applicationId, String message, NotificationCategory category) {
        if (applicationId == null || applicationId.isBlank()) return;
        try {
            Optional<Application> appOpt = applicationRepository.findById(applicationId);
            if (appOpt.isEmpty() || appOpt.get().getProspect() == null) {
                log.warn("Notification skipped — application/prospect missing for {}", applicationId);
                return;
            }
            String email = appOpt.get().getProspect().getEmail();
            if (email == null || email.isBlank()) return;

            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                log.warn("Notification skipped — no user with email {} for application {}", email, applicationId);
                return;
            }
            int userId = userOpt.get().getUserId().intValue();
            notificationService.createNotification(userId, message, category);
        } catch (Throwable ex) {
            log.error("Workflow notification failed for applicationId={}: {}", applicationId, ex.getMessage());
        }
    }

    public void notifyByUserId(int userId, String message, NotificationCategory category) {
        try {
            notificationService.createNotification(userId, message, category);
        } catch (Throwable ex) {
            log.error("Workflow notification failed for userId={}: {}", userId, ex.getMessage());
        }
    }
}