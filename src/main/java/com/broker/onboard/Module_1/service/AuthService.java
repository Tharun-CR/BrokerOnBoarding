package com.broker.onboard.Module_1.service;

import com.broker.onboard.Module_1.config.JwtUtils;
import com.broker.onboard.Module_1.dto.LoginRequest;
import com.broker.onboard.Module_1.dto.LoginResponse;
import com.broker.onboard.Module_1.dto.RegisterResponse;
import com.broker.onboard.Module_1.entity.AuditLog;
import com.broker.onboard.Module_1.entity.User;
import com.broker.onboard.Module_1.enums.UserEnums.Role;
import com.broker.onboard.Module_1.enums.UserEnums.Status;
import com.broker.onboard.Module_1.repository.AuditLogRepository;
import com.broker.onboard.Module_1.repository.UserRepository;
import com.broker.onboard.Module_2.DTO.ProspectRequestDTO;
import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.Enums.Channel;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_2.Repository.ProspectRepository;
import com.broker.onboard.Module_2.Service.ProspectService;
import com.broker.onboard.Module_2.exception.DuplicateResourceException;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_2.model.Prospect;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired private UserRepository userRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtils jwtUtils;

    // Cross-module wiring: applicant self-service register auto-creates a
    // prospect + application; login looks them up so the SPA can resume.
    @Autowired private ProspectService prospectService;
    @Autowired private ProspectRepository prospectRepository;
    @Autowired private ApplicationRepository applicationRepository;
    @Autowired private WorkflowNotifier workflowNotifier;

    public LoginResponse authenticateUser(LoginRequest request) throws Exception {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    logAttempt(0L, "LOGIN_FAILED", "Email not found: " + request.getEmail());
                    return new Exception("User not found");
                });

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            logAttempt(user.getUserId(), "LOGIN_FAILED", "Invalid password attempt");
            throw new Exception("Invalid credentials");
        }

        if (user.getStatus() != Status.Active) {
            logAttempt(user.getUserId(), "LOGIN_FAILED", "Account state: " + user.getStatus());
            throw new Exception("Account is not active");
        }

        logAttempt(user.getUserId(), "LOGIN_SUCCESS", "JWT Issued for role: " + user.getRole());
        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());
        LoginResponse response = LoginResponse.from(token, user);

        attachApplicationContext(response, user);
        return response;
    }

    /**
     * Registers a User and, for applicant/agent roles, atomically creates the
     * paired Prospect + DRAFT Application so the SPA can drop them straight
     * into the wizard.
     *
     * Wrapped in @Transactional so a failed prospect creation rolls the
     * User row back too — we never want to land in the half-state user2 was
     * in (User exists but no Prospect → "Application not found" forever).
     */
    @Transactional(rollbackFor = Exception.class)
    public RegisterResponse registerUser(User user, ApplicantType applicantType) throws Exception {
        // 1. Check if email already exists.
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new Exception("Email is already registered");
        }

        // 2. Hash the password.
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // 3. Default status if not provided.
        if (user.getStatus() == null) {
            user.setStatus(Status.Active);
        }

        // 4. Persist the user.
        User savedUser = userRepository.save(user);
        logAttempt(savedUser.getUserId(), "USER_REGISTERED", "Role: " + savedUser.getRole());
        workflowNotifier.notifyByUserId(
                savedUser.getUserId().intValue(),
                "Welcome " + savedUser.getName() + "! Your account has been created.",
                NotificationCategory.APPROVAL);

        // 5. Non-applicant roles (Ops/Compliance/Admin) don't need a prospect
        //    — return early with nulls.
        if (!isApplicantRole(savedUser.getRole())) {
            return new RegisterResponse(savedUser, null, null);
        }

        // 6. Self-service applicants/agents get a Prospect + DRAFT Application
        //    created automatically so they can step right into the wizard.
        String applicationId;
        String prospectId;
        try {
            ProspectRequestDTO req = new ProspectRequestDTO();
            req.setName(savedUser.getName());
            req.setEmail(savedUser.getEmail());
            req.setPhone(savedUser.getPhone());
            req.setChannel(Channel.DIRECT);
            ApplicantType resolvedType =
                    applicantType != null ? applicantType : ApplicantType.INDIVIDUAL;
            Application app = prospectService.createProspectAndApplication(
                    req, resolvedType);
            applicationId = app.getApplicationId();
            prospectId = app.getProspect().getProspectId();
            logAttempt(savedUser.getUserId(), "PROSPECT_AUTO_CREATED",
                    "applicationId=" + applicationId);
        } catch (DuplicateResourceException existing) {
            // Prospect already exists (e.g. created earlier via the public
            // /api/intake/prospect endpoint). Surface its application so the
            // SPA can still resume — registration succeeds and the user lands
            // on their pre-existing application.
            Prospect prospect = prospectRepository
                    .findByEmail(savedUser.getEmail())
                    .orElseThrow(() -> new Exception(
                            "Email or phone already in use; could not link to an existing application."));
            prospectId = prospect.getProspectId();
            Optional<Application> latest = applicationRepository
                    .findFirstByProspect_ProspectIdOrderByStartDateDesc(prospectId);
            applicationId = latest
                    .map(Application::getApplicationId)
                    .orElseThrow(() -> new Exception(
                            "Existing prospect has no application — please contact support."));
            logAttempt(savedUser.getUserId(), "PROSPECT_REUSED",
                    "applicationId=" + applicationId);
        }
        // Any other exception bubbles up — @Transactional rolls back the User
        // insert so we never persist an orphan applicant account.

        return new RegisterResponse(savedUser, applicationId, prospectId);
    }

    private boolean isApplicantRole(Role role) {
        return role == Role.Applicant || role == Role.Agent;
    }

    /**
     * For applicant/agent logins, populate applicationId + prospectId on the
     * response so the frontend can resume the wizard without a follow-up call.
     *
     * Also backfills the Prospect + DRAFT Application for legacy applicant
     * accounts created before auto-prospect-on-register shipped. Without
     * this, those users had no applicationId on login and the SPA fell back
     * to the placeholder TEST_APP_ID, producing "Application not found".
     */
    private void attachApplicationContext(LoginResponse response, User user) {
        if (!isApplicantRole(user.getRole())) return;

        Optional<Prospect> prospect = prospectRepository.findByEmail(user.getEmail());
        Application resolvedApp = null;

        if (prospect.isPresent()) {
            response.setProspectId(prospect.get().getProspectId());
            Optional<Application> latest = applicationRepository
                    .findFirstByProspect_ProspectIdOrderByStartDateDesc(prospect.get().getProspectId());
            if (latest.isPresent()) {
                resolvedApp = latest.get();
            } else {
                List<Application> apps = applicationRepository
                        .findByProspect_ProspectId(prospect.get().getProspectId());
                if (!apps.isEmpty()) resolvedApp = apps.get(0);
            }
        }

        if (resolvedApp == null) {
            try {
                ProspectRequestDTO req = new ProspectRequestDTO();
                req.setName(user.getName());
                req.setEmail(user.getEmail());
                req.setPhone(user.getPhone());
                req.setChannel(Channel.DIRECT);
                resolvedApp = prospectService.createProspectAndApplication(
                        req, ApplicantType.INDIVIDUAL);
                response.setProspectId(resolvedApp.getProspect().getProspectId());
                logAttempt(user.getUserId(), "PROSPECT_BACKFILLED",
                        "applicationId=" + resolvedApp.getApplicationId());
            } catch (Exception e) {
                logAttempt(user.getUserId(), "PROSPECT_BACKFILL_FAILED",
                        e.getMessage());
                return;
            }
        }

        response.setApplicationId(resolvedApp.getApplicationId());
    }

    private void logAttempt(Long userId, String action, String metadata) {
        AuditLog log = AuditLog.builder()
                .userId(userId)
                .action(action)
                .resource("IDENTITY_ACCESS_MGMT")
                .metadata(metadata)
                .timestamp(LocalDateTime.now())
                .build();
        auditLogRepository.save(log);
    }
}
