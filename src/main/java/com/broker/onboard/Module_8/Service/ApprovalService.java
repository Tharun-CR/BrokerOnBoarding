package com.broker.onboard.Module_8.Service;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_8.Entity.Approval;
import com.broker.onboard.Module_8.Repository.ApprovalApplicationRepository;
import com.broker.onboard.Module_8.Repository.ApprovalRepository;
import com.broker.onboard.Module_8.Exception.ApprovalApplicationNotFoundException;
import com.broker.onboard.Module_8.Exception.ApprovalDecisionLockedException;
import com.broker.onboard.Module_8.Exception.ApprovalFieldRequiredException;
import com.broker.onboard.Module_8.Exception.ApprovalMismatchException;
import com.broker.onboard.Module_8.Exception.ApprovalNotFoundException;
import com.broker.onboard.Module_8.Exception.ApprovalTerminalStatusException;
import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import com.broker.onboard.Module_8.dto.ApprovalRequestDTO;
import com.broker.onboard.Module_9.service.PostApprovalWorkflow;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
public class ApprovalService {

    private static final String STATUS_APPROVED     = "APPROVED";
    private static final String STATUS_REJECTED     = "REJECTED";
    private static final String STATUS_UNDER_REVIEW = "UNDER_REVIEW";

    @Autowired
    private ApprovalRepository approvalRepository;

    @Autowired
    private ApprovalApplicationRepository applicationRepository;

    // Phase-7 hand-off. Owns the segment / depository / back-office wiring
    // that fires once an application is APPROVED. Invoked from afterCommit
    // so the approval row + status flip are durable first; the bean's @Async
    // method then runs the rest on a background thread with clean
    // transaction contexts (the inner @Transactional services were silently
    // dropping INSERTs when called inline from afterCommit on the request
    // thread).
    @Autowired
    private PostApprovalWorkflow postApprovalWorkflow;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    @Autowired
    private ReviewTaskService reviewTaskService;

    @Transactional
    public Approval create(String applicationId, ApprovalRequestDTO request) {
        if (request.getDecision() == null) {
            throw new ApprovalFieldRequiredException("decision");
        }
        if (request.getDecisionBy() == null || request.getDecisionBy().isBlank()) {
            throw new ApprovalFieldRequiredException("decisionBy");
        }

        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ApprovalApplicationNotFoundException(applicationId));

        String currentStatus = applicationRepository.findStatusById(applicationId);
        if ("APPROVED".equals(currentStatus) || "REJECTED".equals(currentStatus) || "WITHDRAWN".equals(currentStatus)) {
            throw new ApprovalTerminalStatusException(currentStatus);
        }

        Approval approval = new Approval();
        approval.setApplicationId(applicationId);
        approval.setApplication(app);
        approval.setDecision(request.getDecision());
        approval.setDecisionBy(request.getDecisionBy());
        approval.setDecisionDate(request.getDecisionDate() != null ? request.getDecisionDate() : LocalDate.now());
        approval.setRemarks(request.getRemarks());

        Approval saved = approvalRepository.save(approval);

        // Update application status based on approval decision.
        // Approve goes through PostApprovalWorkflow which fires its own
        // APPROVAL notification once the segments + depository steps run, so
        // only Reject / Query need a notification here.
        switch (request.getDecision()) {
            case Approve:
                applicationRepository.updateStatusById(applicationId, STATUS_APPROVED);
                triggerPostApprovalWorkflow(applicationId);
                break;
            case Reject:
                applicationRepository.updateStatusById(applicationId, STATUS_REJECTED);
                workflowNotifier.notifyByApplicationId(
                        applicationId,
                        "Your application " + applicationId + " has been rejected. "
                                + (request.getRemarks() != null ? request.getRemarks() : ""),
                        NotificationCategory.APPROVAL);
                break;
            case Query:
                applicationRepository.updateStatusById(applicationId, STATUS_UNDER_REVIEW);
                workflowNotifier.notifyByApplicationId(
                        applicationId,
                        "Reviewer has raised a query on application " + applicationId
                                + ". Please respond to proceed.",
                        NotificationCategory.PENDENCY);
                reviewTaskService.autoCreate(
                        applicationId,
                        ReviewTaskEnums.TaskType.ComplianceReview,
                        request.getRemarks() != null
                                ? request.getRemarks()
                                : "Compliance query awaiting response");
                break;
        }

        return saved;
    }

    /**
     * Defer the post-approval workflow until the approval transaction has
     * actually committed, then dispatch it on a background thread (the
     * @Async lives on PostApprovalWorkflow itself). This ordering matters:
     *
     *   - The approval row + the application's APPROVED status need to be
     *     durably committed before SegmentActivationService validates the
     *     application — otherwise it reads UNDER_REVIEW and refuses.
     *   - The actual provisioning has to run on a fresh thread, NOT inside
     *     afterCommit on the request thread, because the request-scoped
     *     EntityManager / OSIV state silently swallows INSERTs from inner
     *     @Transactional methods invoked there.
     */
    private void triggerPostApprovalWorkflow(String applicationId) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    postApprovalWorkflow.run(applicationId);
                }
            });
        } else {
            postApprovalWorkflow.run(applicationId);
        }
    }

    @Transactional(readOnly = true)
    public List<Approval> list(String applicationId) {
        return approvalRepository.findByApplicationId(applicationId);
    }

    @Transactional(readOnly = true)
    public Approval get(String applicationId, Long approvalId) {
        Approval approval = approvalRepository.findById(approvalId)
                .orElseThrow(() -> new ApprovalNotFoundException(approvalId));

        if (!approval.getApplicationId().equals(applicationId)) {
            throw new ApprovalMismatchException(approvalId, applicationId);
        }

        return approval;
    }

    @Transactional
    public Approval update(String applicationId, Long approvalId, ApprovalRequestDTO request) {
        Approval existing = get(applicationId, approvalId);

        if (request.getDecision() != null) {
            throw new ApprovalDecisionLockedException(existing.getDecision());
        }
        if (request.getDecisionBy() != null) {
            existing.setDecisionBy(request.getDecisionBy());
        }
        if (request.getDecisionDate() != null) {
            existing.setDecisionDate(request.getDecisionDate());
        }
        if (request.getRemarks() != null) {
            existing.setRemarks(request.getRemarks().trim());
        }

        return approvalRepository.save(existing);
    }

    @Transactional
    public void delete(String applicationId, Long approvalId) {
        Approval approval = get(applicationId, approvalId);
        approvalRepository.delete(approval);
    }
}
