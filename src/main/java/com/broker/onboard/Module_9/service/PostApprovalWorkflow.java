package com.broker.onboard.Module_9.service;

import com.broker.onboard.Module_8.Service.SegmentActivationService;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

/**
 * Phase-7 post-approval automation. Runs on a background thread so:
 *   1) the approval HTTP response returns immediately,
 *   2) each inner @Transactional gets a clean transaction context (no
 *      entanglement with the request-scoped EntityManager / parent txn that
 *      caused INSERTs to be silently dropped when this work was deferred to
 *      `afterCommit` on the calling thread),
 *   3) downstream failures cannot mark the approval transaction rollback-only.
 *
 * The owning approval txn must already be committed before this fires —
 * callers should invoke this from `TransactionSynchronization.afterCommit()`
 * so that segment activation reads the application as APPROVED.
 *
 * This bean lives under Module 9 because the work it orchestrates is
 * primarily Module-9 territory (depository + back-office), even though it's
 * triggered by Module 8's ApprovalService.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PostApprovalWorkflow {

    private final SegmentActivationService segmentActivationService;
    private final DepositoryRefService depositoryRefService;
    private final BackOfficeExportService backOfficeExportService;
    private final WorkflowNotifier workflowNotifier;

    /**
     * Provisions an APPROVED application end-to-end:
     *   - activate every trading segment allowed by the applicant's
     *     ProductPermission (set by Module 6 risk profile)
     *   - open a depository reference (PENDING -> CDSL mock async maps
     *     DPID + BOID)
     *   - generate a back-office export (GENERATED -> mock posts to BackOffice)
     *
     * Each step is wrapped in `catch (Throwable)` so a failure in one step
     * does not abort the others. Ops can retry the failing step from the
     * 360° tabs without re-approving.
     */
    @Async
    public void run(String applicationId) {
        log.info("Post-approval workflow started for applicationId={}", applicationId);

        try {
            segmentActivationService.activateAll(applicationId);
        } catch (Throwable ex) {
            log.error("Segment activation failed for applicationId={}", applicationId, ex);
        }

        try {
            depositoryRefService.createDepositoryRefForApplication(applicationId);
        } catch (Throwable ex) {
            log.error("Depository reference creation failed for applicationId={}", applicationId, ex);
        }

        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("applicationId", applicationId);
            payload.put("approvedAt", LocalDate.now().toString());
            payload.put("source", "PostApprovalWorkflow.run");
            backOfficeExportService.createBackOfficeExportForApplication(applicationId, payload);
        } catch (Throwable ex) {
            log.error("Back-office export failed for applicationId={}", applicationId, ex);
        }

        try {
            // Delegates to WorkflowNotifier — it owns the application -> prospect
            // -> email -> user resolution chain and is @Transactional(readOnly)
            // so the LAZY Application.prospect association loads safely on this
            // async thread. Inlining the lookup here previously threw
            // LazyInitializationException because findById's transaction closed
            // before getProspect() was called.
            workflowNotifier.notifyByApplicationId(
                    applicationId,
                    "Your application " + applicationId + " has been approved. "
                            + "Trading segments are activated and your demat reference is being mapped.",
                    NotificationCategory.APPROVAL);
        } catch (Throwable ex) {
            log.error("Approval notification failed for applicationId={}", applicationId, ex);
        }

        log.info("Post-approval workflow completed for applicationId={}", applicationId);
    }
}
