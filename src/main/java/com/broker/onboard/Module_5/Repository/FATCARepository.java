package com.broker.onboard.Module_5.Repository;
import com.broker.onboard.Module_5.Entity.FATCA;
import org.springframework.data.jpa.repository.JpaRepository;
public interface FATCARepository extends JpaRepository<FATCA, Long> {
    FATCA findByApplicationId(String applicationId);
}