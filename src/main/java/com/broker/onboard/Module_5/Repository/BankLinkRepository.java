package com.broker.onboard.Module_5.Repository;
import com.broker.onboard.Module_5.Entity.BankLink;
import org.springframework.data.jpa.repository.JpaRepository;
public interface BankLinkRepository extends JpaRepository<BankLink, Long> {
    BankLink findByApplicationId(String applicationId);
}