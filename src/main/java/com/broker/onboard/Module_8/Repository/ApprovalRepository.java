package com.broker.onboard.Module_8.Repository;

import com.broker.onboard.Module_8.Entity.Approval;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApprovalRepository extends JpaRepository<Approval, Long> {

    List<Approval> findByApplicationId(String applicationId);
}