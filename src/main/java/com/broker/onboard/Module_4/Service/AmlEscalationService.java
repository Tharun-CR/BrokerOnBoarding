package com.broker.onboard.Module_4.Service;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_4.Entity.AmlEscalation;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationDecision;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationSeverity;
import com.broker.onboard.Module_4.Exception.AmlEscalationNotFoundException;
import com.broker.onboard.Module_4.Exception.ApplicationNotFoundException;
import com.broker.onboard.Module_4.Exception.ApplicationNotSubmittedException;
import com.broker.onboard.Module_4.Exception.ApplicationStatusUpdateFailedException;
import com.broker.onboard.Module_4.Exception.DecisionAlreadyRecordedException;
import com.broker.onboard.Module_4.Exception.DuplicateEscalationException;
import com.broker.onboard.Module_4.Exception.EscalationClosedException;
import com.broker.onboard.Module_4.Exception.EscalationDeleteNotAllowedException;
import com.broker.onboard.Module_4.Exception.InvalidStatusTransitionException;
import com.broker.onboard.Module_4.Exception.TerminalStatusException;
import com.broker.onboard.Module_4.Repository.AmlEscalationRepository;
import com.broker.onboard.Module_4.DTO.AmlEscalationRequestDTO;
import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import com.broker.onboard.Module_8.Service.ReviewTaskService;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class AmlEscalationService {

    private static final String STATUS_DRAFT        = "DRAFT";
    private static final String STATUS_APPROVED     = "APPROVED";
    private static final String STATUS_REJECTED     = "REJECTED";
    private static final String STATUS_WITHDRAWN    = "WITHDRAWN";
    private static final String STATUS_UNDER_REVIEW = "UNDER_REVIEW";
    private static final String STATUS_SUBMITTED    = "SUBMITTED";

    @Autowired
    private AmlEscalationRepository amlEscalationRepository;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    @Autowired
    private ReviewTaskService reviewTaskService;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AmlEscalation create(AmlEscalationRequestDTO request) {
        Application app = amlEscalationRepository.findApplicationById(request.getApplicationId())
                .orElseThrow(() -> new ApplicationNotFoundException(request.getApplicationId()));

        String currentStatus = amlEscalationRepository.findApplicationStatusById(request.getApplicationId());

        // Block terminal statuses
        if (isTerminal(currentStatus)) {
            throw new TerminalStatusException(currentStatus);
        }

        // Block DRAFT — application must be SUBMITTED or UNDER_REVIEW to be escalated
        if (STATUS_DRAFT.equals(currentStatus)) {
            throw new ApplicationNotSubmittedException(request.getApplicationId(), currentStatus);
        }

        // Block duplicate open escalation for the same application
        if (amlEscalationRepository.existsByApplication_ApplicationIdAndDecisionIsNull(request.getApplicationId())) {
            throw new DuplicateEscalationException(request.getApplicationId());
        }

        AmlEscalation entity = AmlEscalation.builder()
                .application(app)
                .severity(request.getSeverity())
                .assignedTo(request.getAssignedTo())
                .notes(request.getNotes())
                .build();

        AmlEscalation saved = amlEscalationRepository.save(entity);

        updateStatus(request.getApplicationId(), currentStatus, STATUS_UNDER_REVIEW);

        workflowNotifier.notifyByApplicationId(
                request.getApplicationId(),
                "AML escalation raised (severity " + request.getSeverity()
                        + "). Application is now under review.",
                NotificationCategory.AML);
        reviewTaskService.autoCreate(
                request.getApplicationId(),
                ReviewTaskEnums.TaskType.AMLReview,
                "Resolve AML escalation (severity " + request.getSeverity() + ")");

        return saved;
    }

    @Transactional(readOnly = true)
    public AmlEscalation getById(Long id) {
        return amlEscalationRepository.findById(id)
                .orElseThrow(() -> new AmlEscalationNotFoundException(id));
    }

    @Transactional(readOnly = true)
    public List<AmlEscalation> listAll() {
        return amlEscalationRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<AmlEscalation> listByApplicationId(String applicationId) {
        return amlEscalationRepository.findByApplication_ApplicationId(applicationId);
    }

    @Transactional(readOnly = true)
    public List<AmlEscalation> listBySeverity(EscalationSeverity severity) {
        return amlEscalationRepository.findBySeverity(severity);
    }

    @Transactional(readOnly = true)
    public List<AmlEscalation> listByAssignedTo(Long assignedTo) {
        return amlEscalationRepository.findByAssignedTo(assignedTo);
    }

    @Transactional
    public AmlEscalation update(Long id, AmlEscalationRequestDTO request) {
        AmlEscalation existing = amlEscalationRepository.findById(id)
                .orElseThrow(() -> AmlEscalationNotFoundException.forUpdate(id));

        // Cannot update a closed (decided) escalation
        if (existing.getDecision() != null) {
            throw new EscalationClosedException(id, existing.getDecision());
        }

        if (request.getApplicationId() != null && !request.getApplicationId().isBlank()) {
            Application app = amlEscalationRepository.findApplicationById(request.getApplicationId())
                    .orElseThrow(() -> new ApplicationNotFoundException(request.getApplicationId()));

            // Cannot reassign escalation to an application in terminal or DRAFT status
            String newAppStatus = amlEscalationRepository.findApplicationStatusById(request.getApplicationId());
            if (isTerminal(newAppStatus)) {
                throw new TerminalStatusException(newAppStatus);
            }
            if (STATUS_DRAFT.equals(newAppStatus)) {
                throw new ApplicationNotSubmittedException(request.getApplicationId(), newAppStatus);
            }

            existing.setApplication(app);
        }
        if (request.getSeverity() != null) {
            existing.setSeverity(request.getSeverity());
        }
        if (request.getAssignedTo() != null) {
            existing.setAssignedTo(request.getAssignedTo());
        }
        if (request.getNotes() != null) {
            existing.setNotes(request.getNotes());
        }
        if (request.getDecision() != null) {
            existing.setDecision(request.getDecision());
            if (existing.getDecisionDate() == null) {
                existing.setDecisionDate(Instant.now());
            }
            applyDecision(existing.getApplication().getApplicationId(), request.getDecision());
        }

        return amlEscalationRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        AmlEscalation existing = amlEscalationRepository.findById(id)
                .orElseThrow(() -> AmlEscalationNotFoundException.forDelete(id));

        // Cannot delete a decided escalation — it is a permanent audit record
        if (existing.getDecision() != null) {
            throw new EscalationDeleteNotAllowedException(id, existing.getDecision());
        }

        amlEscalationRepository.delete(existing);
    }

    @Transactional
    public AmlEscalation decide(Long id, EscalationDecision decision) {
        AmlEscalation escalation = amlEscalationRepository.findById(id)
                .orElseThrow(() -> AmlEscalationNotFoundException.forDecide(id));

        if (escalation.getDecision() != null) {
            throw new DecisionAlreadyRecordedException(escalation.getDecision());
        }

        escalation.setDecision(decision);
        escalation.setDecisionDate(Instant.now());
        AmlEscalation saved = amlEscalationRepository.save(escalation);

        applyDecision(saved.getApplication().getApplicationId(), decision);

        workflowNotifier.notifyByApplicationId(
                saved.getApplication().getApplicationId(),
                "AML escalation decision recorded: " + decision + ".",
                NotificationCategory.AML);

        return saved;
    }

    private void applyDecision(String applicationId, EscalationDecision decision) {
        String currentStatus = amlEscalationRepository.findApplicationStatusById(applicationId);
        switch (decision) {
            case Clear:
                updateStatus(applicationId, currentStatus, STATUS_SUBMITTED);
                break;
            case Reject:
                updateStatus(applicationId, currentStatus, STATUS_REJECTED);
                break;
            case RequestInfo:
                updateStatus(applicationId, currentStatus, STATUS_UNDER_REVIEW);
                break;
        }
    }

    // Validates the transition is legal, then applies it — throws if the update affects 0 rows
    private void updateStatus(String applicationId, String fromStatus, String toStatus) {
        if (!isValidTransition(fromStatus, toStatus)) {
            throw new InvalidStatusTransitionException(applicationId, fromStatus, toStatus);
        }
        int rows = amlEscalationRepository.updateApplicationStatus(applicationId, toStatus);
        if (rows == 0) {
            throw new ApplicationStatusUpdateFailedException(applicationId, toStatus);
        }
    }

    private boolean isTerminal(String status) {
        return STATUS_APPROVED.equals(status)
                || STATUS_REJECTED.equals(status)
                || STATUS_WITHDRAWN.equals(status);
    }

    private boolean isValidTransition(String from, String to) {
        if (from == null) return true;
        // UNDER_REVIEW → UNDER_REVIEW is allowed (RequestInfo keeps it in review)
        if (from.equals(to)) return true;
        // Use the same terminal check — terminal statuses cannot move anywhere
        if (isTerminal(from)) return false;
        // DRAFT cannot jump straight to UNDER_REVIEW, SUBMITTED, APPROVED etc.
        if (STATUS_DRAFT.equals(from) && !STATUS_WITHDRAWN.equals(to)) return false;
        return true;
    }
}
