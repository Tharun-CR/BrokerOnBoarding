package com.broker.onboard.Module_5.Repository;
import com.broker.onboard.Module_5.Entity.InvestorProfile;
import org.springframework.data.jpa.repository.JpaRepository;
public interface InvestorProfileRepository extends JpaRepository<InvestorProfile, Long> {
    InvestorProfile findByApplicationId(String applicationId);
}