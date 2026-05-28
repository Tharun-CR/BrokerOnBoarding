package com.broker.onboard.module_3.controller;

import com.broker.onboard.module_3.dto.DigiLockerDTO;
import com.broker.onboard.module_3.service.DigiLockerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/kyc/digilocker")
@RequiredArgsConstructor
public class DigiLockerController {

    private final DigiLockerService digiLockerService;

    /** POST /api/kyc/digilocker/request — create a mock DigiLocker session */
    @PostMapping("/request")
    public ResponseEntity<DigiLockerDTO.CreateRequestResponse> createRequest(
            @RequestBody DigiLockerDTO.CreateRequestBody body) {
        return ResponseEntity.ok(
            digiLockerService.createRequest(body.getApplicationId(), body.getPurpose())
        );
    }

    /** GET /api/kyc/digilocker/request/{requestId}/status — fetch session status + documents */
    @GetMapping("/request/{requestId}/status")
    public ResponseEntity<DigiLockerDTO.StatusResponse> getStatus(
            @PathVariable String requestId) {
        return ResponseEntity.ok(digiLockerService.getRequestStatus(requestId));
    }

    /**
     * GET /api/kyc/digilocker/simulate-auth?requestId=&key=
     * Simulates the user completing DigiLocker authentication.
     * In a real flow this would be the OAuth callback URL.
     * Accessible without auth so the browser redirect works.
     */
    @GetMapping("/simulate-auth")
    public ResponseEntity<String> simulateAuth(
            @RequestParam String requestId,
            @RequestParam(required = false) String key) {
        String msg = digiLockerService.simulateAuthorize(requestId, key);
        return ResponseEntity.ok(
            "<html><body style='font-family:sans-serif;text-align:center;padding:60px'>" +
            "<h2 style='color:#2e7d32'>&#10003; " + msg + "</h2>" +
            "<p>Return to the KYC Workbench and click <b>Check Verification Status</b>.</p>" +
            "</body></html>"
        );
    }
}
