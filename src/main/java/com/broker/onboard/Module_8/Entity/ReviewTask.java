package com.broker.onboard.Module_8.Entity;

import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "review_tasks")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "task_id")
    private Long taskId;

    @Column(name = "application_id", nullable = false, length = 36)
    private String applicationId;

    @Enumerated(EnumType.STRING)
    @Column(name = "task_type", nullable = false, length = 30)
    private ReviewTaskEnums.TaskType taskType;

    /** User ID / employee code / email—whatever identifier your system uses. */
    @Column(name = "assigned_to", length = 100)
    private String assignedTo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 15)
    private ReviewTaskEnums.TaskStatus status;

    @Column(name = "completed_date")
    private LocalDate completedDate;

    @Column(name = "notes", length = 1000)
    private String notes;
}
