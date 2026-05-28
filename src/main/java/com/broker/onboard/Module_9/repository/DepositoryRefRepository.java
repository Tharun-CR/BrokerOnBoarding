package com.broker.onboard.Module_9.repository;

import com.broker.onboard.Module_9.model.DepositoryRef;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DepositoryRefRepository extends JpaRepository<DepositoryRef, String> {
    List<DepositoryRef> findByApplicationId(String applicationId);
}