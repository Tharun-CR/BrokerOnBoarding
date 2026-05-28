package com.broker.onboard.Module_8.Service;

import com.broker.onboard.Module_8.Entity.ReviewTask;
import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import com.broker.onboard.Module_8.Repository.ReviewTaskRepository;
import com.broker.onboard.Module_8.dto.ReviewTaskRequestDTO;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
public class ReviewTaskService {

    @Autowired
    private ReviewTaskRepository reviewTaskRepository;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    @Transactional
    public ReviewTask create(ReviewTaskRequestDTO request) {
        if (request.getApplicationId() == null || request.getApplicationId().isBlank()) {
            throw new IllegalArgumentException("applicationId is required");
        }
        if (request.getTaskType() == null) {
            throw new IllegalArgumentException("taskType is required");
        }

        ReviewTask task = new ReviewTask();
        task.setApplicationId(request.getApplicationId());
        task.setTaskType(request.getTaskType());
        task.setAssignedTo(request.getAssignedTo());
        task.setStatus(request.getStatus() != null ? request.getStatus() : ReviewTaskEnums.TaskStatus.Open);
        task.setNotes(request.getNotes());

        ReviewTask saved = reviewTaskRepository.save(task);
        workflowNotifier.notifyByApplicationId(
                request.getApplicationId(),
                "Review task created (" + request.getTaskType() + ").",
                NotificationCategory.PENDENCY);
        return saved;
    }

    @Transactional(readOnly = true)
    public ReviewTask getById(Long taskId) {
        return reviewTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("ReviewTask not found: " + taskId));
    }

    @Transactional(readOnly = true)
    public List<ReviewTask> listByApplicationId(String applicationId) {
        return reviewTaskRepository.findByApplicationId(applicationId);
    }

    @Transactional(readOnly = true)
    public List<ReviewTask> listByApplicationIdAndStatus(String applicationId, ReviewTaskEnums.TaskStatus status) {
        return reviewTaskRepository.findByApplicationIdAndStatus(applicationId, status);
    }

    @Transactional(readOnly = true)
    public List<ReviewTask> listAll() {
        return reviewTaskRepository.findAllByOrderByTaskIdDesc();
    }

    @Transactional(readOnly = true)
    public List<ReviewTask> listByStatus(ReviewTaskEnums.TaskStatus status) {
        return reviewTaskRepository.findByStatusOrderByTaskIdDesc(status);
    }

    @Transactional(readOnly = true)
    public List<ReviewTask> listByAssignedTo(String assignedTo) {
        return reviewTaskRepository.findByAssignedTo(assignedTo);
    }

    @Transactional
    public ReviewTask update(Long taskId, ReviewTaskRequestDTO request) {
        ReviewTask existing = getById(taskId);

        if (request.getTaskType() != null) {
            existing.setTaskType(request.getTaskType());
        }
        if (request.getAssignedTo() != null) {
            existing.setAssignedTo(request.getAssignedTo());
        }
        if (request.getNotes() != null) {
            existing.setNotes(request.getNotes());
        }
        if (request.getStatus() != null) {
            // Business rule: once Completed, cannot revert
            if (existing.getStatus() == ReviewTaskEnums.TaskStatus.Completed) {
                throw new IllegalStateException("Cannot change status of a completed task");
            }
            existing.setStatus(request.getStatus());

            // Auto-set completion date when marked complete
            if (request.getStatus() == ReviewTaskEnums.TaskStatus.Completed) {
                existing.setCompletedDate(LocalDate.now());
            }
        }

        return reviewTaskRepository.save(existing);
    }

    @Transactional
    public ReviewTask complete(Long taskId) {
        ReviewTask task = getById(taskId);

        if (task.getStatus() == ReviewTaskEnums.TaskStatus.Completed) {
            throw new IllegalStateException("Task is already completed");
        }

        task.setStatus(ReviewTaskEnums.TaskStatus.Completed);
        task.setCompletedDate(LocalDate.now());

        ReviewTask saved = reviewTaskRepository.save(task);
        workflowNotifier.notifyByApplicationId(
                saved.getApplicationId(),
                "Review task " + saved.getTaskType() + " completed.",
                NotificationCategory.APPROVAL);
        return saved;
    }

    @Transactional
    public void delete(Long taskId) {
        ReviewTask task = getById(taskId);
        reviewTaskRepository.delete(task);
    }

    /**
     * Workflow-driven auto-creation. Creates a fresh Open task for the given
     * application + type only if no Open task of that exact type already exists
     * (idempotent — safe to call from re-tried workflow steps).
     *
     * Runs in its own transaction so a task-creation failure cannot taint the
     * caller's workflow transaction. Failures are logged, not thrown.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void autoCreate(String applicationId, ReviewTaskEnums.TaskType taskType, String notes) {
        try {
            if (applicationId == null || applicationId.isBlank() || taskType == null) return;

            boolean alreadyOpen = reviewTaskRepository
                    .findByApplicationIdAndStatus(applicationId, ReviewTaskEnums.TaskStatus.Open)
                    .stream()
                    .anyMatch(t -> t.getTaskType() == taskType);
            if (alreadyOpen) return;

            ReviewTask task = new ReviewTask();
            task.setApplicationId(applicationId);
            task.setTaskType(taskType);
            task.setStatus(ReviewTaskEnums.TaskStatus.Open);
            task.setNotes(notes);
            reviewTaskRepository.save(task);

            workflowNotifier.notifyByApplicationId(
                    applicationId,
                    "Review task created (" + taskType + ").",
                    NotificationCategory.PENDENCY);
        } catch (Throwable ex) {
            log.error("Auto-create review task failed for applicationId={} type={}: {}",
                    applicationId, taskType, ex.getMessage());
        }
    }
}
