package com.broker.onboard.Module_5.Controller;

import com.broker.onboard.Module_5.DTO.ProfileRequestDTO;
import com.broker.onboard.Module_5.Service.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @PostMapping("/submit")
    public ResponseEntity<?> submitProfile(@RequestBody ProfileRequestDTO request) {
        profileService.saveCompleteProfile(request);
        return ResponseEntity.ok().body(Map.of("message", "Complete Investor Profile saved successfully!"));
    }

    @GetMapping("/{applicationId}")
    public ResponseEntity<ProfileRequestDTO> getProfile(@PathVariable String applicationId) {
        ProfileRequestDTO fullProfile = profileService.getProfileByApplicationId(applicationId);
        return ResponseEntity.ok(fullProfile);
    }
}