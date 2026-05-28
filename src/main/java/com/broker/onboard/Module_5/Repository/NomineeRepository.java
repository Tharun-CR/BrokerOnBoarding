package com.broker.onboard.Module_5.Repository;
import com.broker.onboard.Module_5.Entity.Nominee;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface NomineeRepository extends JpaRepository<Nominee, Long> {
    List<Nominee> findByApplicationId(String applicationId);
}