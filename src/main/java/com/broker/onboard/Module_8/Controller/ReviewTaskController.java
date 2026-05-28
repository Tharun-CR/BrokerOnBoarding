package com.broker.onboard.Module_8.Controller;

import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import com.broker.onboard.Module_8.Service.ReviewTaskService;
import com.broker.onboard.Module_8.dto.ReviewTaskRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/review-tasks")
@CrossOrigin(origins = "*")
public class ReviewTaskController {

    @Autowired
    private ReviewTaskService reviewTaskService;

    @GetMapping
    public ResponseEntity<?> listAll() {
        return ResponseEntity.ok(reviewTaskService.listAll());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> listByStatus(@PathVariable ReviewTaskEnums.TaskStatus status) {
        return ResponseEntity.ok(reviewTaskService.listByStatus(status));
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<?> getById(@PathVariable Long taskId) {
        return ResponseEntity.ok(reviewTaskService.getById(taskId));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<?> listByApplication(@PathVariable String applicationId) {
        return ResponseEntity.ok(reviewTaskService.listByApplicationId(applicationId));
    }

    @GetMapping("/application/{applicationId}/status/{status}")
    public ResponseEntity<?> listByApplicationAndStatus(@PathVariable String applicationId,
                                                        @PathVariable ReviewTaskEnums.TaskStatus status) {
        return ResponseEntity.ok(reviewTaskService.listByApplicationIdAndStatus(applicationId, status));
    }

    @GetMapping("/assigned/{assignedTo}")
    public ResponseEntity<?> listByAssignedTo(@PathVariable String assignedTo) {
        return ResponseEntity.ok(reviewTaskService.listByAssignedTo(assignedTo));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody ReviewTaskRequestDTO request) {
        try {
            var saved = reviewTaskService.create(request);
            return ResponseEntity.ok(Map.of(
                    "message", "Review task created successfully",
                    "taskId", saved.getTaskId(),
                    "applicationId", saved.getApplicationId(),
                    "taskType", saved.getTaskType(),
                    "status", saved.getStatus()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{taskId}")
    public ResponseEntity<?> update(@PathVariable Long taskId,
                                    @RequestBody ReviewTaskRequestDTO request) {
        try {
            return ResponseEntity.ok(reviewTaskService.update(taskId, request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{taskId}/complete")
    public ResponseEntity<?> complete(@PathVariable Long taskId) {
        try {
            var completed = reviewTaskService.complete(taskId);
            return ResponseEntity.ok(Map.of(
                    "message", "Task marked as completed",
                    "taskId", completed.getTaskId(),
                    "completedDate", completed.getCompletedDate().toString()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<?> delete(@PathVariable Long taskId) {
        try {
            reviewTaskService.delete(taskId);
            return ResponseEntity.ok(Map.of("message", "Review task deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
