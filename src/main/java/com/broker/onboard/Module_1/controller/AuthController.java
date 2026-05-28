package com.broker.onboard.Module_1.controller;
import com.broker.onboard.Module_1.entity.User;
import com.broker.onboard.Module_1.dto.LoginRequest;
import com.broker.onboard.Module_1.dto.LoginResponse;
import com.broker.onboard.Module_1.dto.RegisterResponse;
import com.broker.onboard.Module_1.service.AuthService;
import com.broker.onboard.Module_2.Enums.ApplicantType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173") // Matches your architecture doc
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            LoginResponse response = authService.authenticateUser(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @RequestBody User user,
            @RequestParam(required = false, defaultValue = "INDIVIDUAL")
            ApplicantType applicantType) {
        try {
            RegisterResponse result = authService.registerUser(user, applicantType);
            User saved = result.getUser();

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("message", "User registered successfully!");
            body.put("userId", saved.getUserId());
            body.put("name", saved.getName());
            body.put("email", saved.getEmail());
            body.put("phone", saved.getPhone());
            body.put("role", saved.getRole());
            body.put("status", saved.getStatus());
            // Null for non-applicant roles; populated for self-service applicants
            // so the SPA can navigate straight into the wizard.
            body.put("applicationId", result.getApplicationId());
            body.put("prospectId", result.getProspectId());
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        }
    }
}
