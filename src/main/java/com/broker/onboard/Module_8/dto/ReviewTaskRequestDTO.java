package com.broker.onboard.Module_8.dto;

import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import lombok.Data;

@Data
public class ReviewTaskRequestDTO {
    private String applicationId;
    private ReviewTaskEnums.TaskType taskType;
    private String assignedTo;
    private ReviewTaskEnums.TaskStatus status;
    private String notes;
}
