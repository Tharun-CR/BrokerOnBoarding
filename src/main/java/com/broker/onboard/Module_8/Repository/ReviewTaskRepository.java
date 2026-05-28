package com.broker.onboard.Module_8.Repository;

import com.broker.onboard.Module_8.Entity.ReviewTask;
import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewTaskRepository extends JpaRepository<ReviewTask, Long> {

    List<ReviewTask> findByApplicationId(String applicationId);

    List<ReviewTask> findByApplicationIdAndStatus(String applicationId, ReviewTaskEnums.TaskStatus status);

    List<ReviewTask> findByAssignedTo(String assignedTo);

    List<ReviewTask> findByTaskType(ReviewTaskEnums.TaskType taskType);

    List<ReviewTask> findByStatusOrderByTaskIdDesc(ReviewTaskEnums.TaskStatus status);

    List<ReviewTask> findAllByOrderByTaskIdDesc();
}
