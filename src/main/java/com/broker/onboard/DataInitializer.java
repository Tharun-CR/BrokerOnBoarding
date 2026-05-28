package com.broker.onboard;

import com.broker.onboard.Module_1.entity.User;
import com.broker.onboard.Module_1.enums.UserEnums.Role;
import com.broker.onboard.Module_1.enums.UserEnums.Status;
import com.broker.onboard.Module_1.repository.UserRepository;
import com.broker.onboard.Module_4.Entity.AmlChecker;
import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import com.broker.onboard.Module_4.Repository.AmlCheckerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AmlCheckerRepository amlCheckerRepository;

    @Override
    public void run(String... args) {
        seedUsers();
        seedAmlChecker();
    }

    private void seedUsers() {
        List<UserSeed> seeds = List.of(
            new UserSeed("Admin User",      "admin@broker.com",      "Admin@1234",   Role.Admin),
            new UserSeed("Ops User",        "ops@broker.com",        "Ops@1234",     Role.Ops),
            new UserSeed("Compliance User", "compliance@broker.com", "Comply@1234",  Role.Compliance),
            new UserSeed("Agent User",      "agent@broker.com",      "Agent@1234",   Role.Agent),
            new UserSeed("Applicant User",  "applicant@broker.com",  "Apply@1234",   Role.Applicant)
        );

        for (UserSeed s : seeds) {
            if (userRepository.findByEmail(s.email()).isEmpty()) {
                User user = User.builder()
                    .name(s.name())
                    .email(s.email())
                    .password(passwordEncoder.encode(s.password()))
                    .role(s.role())
                    .status(Status.Active)
                    .build();
                userRepository.save(user);
                log.info("Seeded user: {} ({})", s.email(), s.role());
            } else {
                log.info("User already exists, skipping: {}", s.email());
            }
        }
    }

    private void seedAmlChecker() {
        List<AmlCheckerSeed> seeds = List.of(
            new AmlCheckerSeed("Viktor Petrov",    8, AmlCheckType.Sanctions,    "Russia",       "OFAC SDN list — arms procurement"),
            new AmlCheckerSeed("Maria Santos",     7, AmlCheckType.PEP,          "Brazil",       "Former finance minister, 2019-2022"),
            new AmlCheckerSeed("Ahmed Al-Rashid",  9, AmlCheckType.Sanctions,    "Iran",         "UN Security Council designation"),
            new AmlCheckerSeed("Zhang Wei",        6, AmlCheckType.AdverseMedia, "China",        "Linked to fraudulent investment scheme"),
            new AmlCheckerSeed("Olga Kovalenko",   5, AmlCheckType.PEP,          "Ukraine",      "Regional governor, family member flag"),
            new AmlCheckerSeed("Carlos Reyes",     7, AmlCheckType.AdverseMedia, "Mexico",       "Narco-trafficking adverse media hits"),
            new AmlCheckerSeed("Fatima Al-Hassan", 8, AmlCheckType.Sanctions,    "Syria",        "EU Consolidated List"),
            new AmlCheckerSeed("Dmitri Volkov",    6, AmlCheckType.PEP,          "Russia",       "State-owned enterprise director"),
            new AmlCheckerSeed("Priya Sharma",     3, AmlCheckType.AdverseMedia, "India",        "Minor regulatory fine, 2021"),
            new AmlCheckerSeed("James Okafor",     4, AmlCheckType.AdverseMedia, "Nigeria",      "Adverse media — money laundering allegation"),
            new AmlCheckerSeed("test3",            6, AmlCheckType.PEP,          "India",        "PEP — test account"),
            new AmlCheckerSeed("test4",            6, AmlCheckType.PEP,          "India",        "PEP — test account")
        );

        int added = 0;
        for (AmlCheckerSeed s : seeds) {
            if (amlCheckerRepository.existsByName(s.name())) {
                log.info("AML record already exists, skipping: {}", s.name());
                continue;
            }
            AmlChecker record = new AmlChecker();
            record.setName(s.name());
            record.setRiskFactor(s.riskFactor());
            record.setInvolvedIn(s.involvedIn());
            record.setCountry(s.country());
            record.setRemarks(s.remarks());
            amlCheckerRepository.save(record);
            added++;
        }
        if (added > 0) log.info("Seeded {} new AML checker records", added);
    }

    private record UserSeed(String name, String email, String password, Role role) {}
    private record AmlCheckerSeed(String name, int riskFactor, AmlCheckType involvedIn, String country, String remarks) {}
}
