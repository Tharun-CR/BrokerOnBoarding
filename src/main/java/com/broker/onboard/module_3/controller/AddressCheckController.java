package com.broker.onboard.module_3.controller;

import com.broker.onboard.module_3.dto.AddressCheckRequestDTO;
import com.broker.onboard.module_3.enums.MatchResult;
import com.broker.onboard.module_3.service.AddressCheckService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/kyc/address-check")
@CrossOrigin(origins = "*") // Allow frontend Angular/React to connect
public class AddressCheckController {
    @Autowired
    private AddressCheckService addressCheckService;

    private ObjectMapper objectMapper;

    // 1. Record an address-verification result.
    //
    // The Ops Maker visually compares the address declared by the applicant
    // against the supporting documents on file (Aadhaar, utility bill, etc.)
    // and submits their verdict: EXACT, PARTIAL, or NO_MATCH. The whole
    // payload (captured address + the chosen matchResult) is persisted on
    // AddressCheck.addressJson so the decision is auditable.
    @PostMapping("/{applicationId}")
    public ResponseEntity<?> verifyAddress(
            @PathVariable String applicationId,
            @RequestBody Map<String, Object> addressPayload) {

        Object rawMatch = addressPayload.get("matchResult");
        if (rawMatch == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "matchResult is required (EXACT, PARTIAL, or NO_MATCH)")
            );
        }

        MatchResult matchResult;
        try {
            matchResult = MatchResult.valueOf(rawMatch.toString());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid matchResult: " + rawMatch)
            );
        }

        String addressJsonString;
        try {
            objectMapper = new ObjectMapper();
            addressJsonString = objectMapper.writeValueAsString(addressPayload);
        } catch (JsonProcessingException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error processing address data.");
        }

        AddressCheckRequestDTO requestDTO = new AddressCheckRequestDTO(applicationId, addressJsonString, matchResult);

        return ResponseEntity.ok(addressCheckService.saveAddressCheck(requestDTO));
    }

    // 2. Fetch Address Verification Result (Ops Maker/Compliance Action)
    @GetMapping("/{applicationId}")
    public ResponseEntity<?> getAddressCheckResult(@PathVariable String applicationId) {
        return ResponseEntity.ok(addressCheckService.getAddressCheckByApplicationId(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Address Check not found for Application ID: " + applicationId)));
    }
}
