package com.broker.onboard.Module_2.Repository;

import com.broker.onboard.Module_2.model.Prospect;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProspectRepository extends JpaRepository<Prospect, String> {
    Optional<Prospect> findByEmailOrPhone(String email, String phone);
    Optional<Prospect> findByEmail(String email);
}