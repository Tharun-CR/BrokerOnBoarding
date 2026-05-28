package com.broker.onboard.Module_4.Repository;

import com.broker.onboard.Module_4.Entity.AmlCheck;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AmlCheckRepository extends JpaRepository<AmlCheck, Long> {

    List<AmlCheck> findByApplicationId(String applicationId);
}