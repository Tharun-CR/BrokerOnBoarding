package com.broker.onboard.Module_2.Controller;

import com.broker.onboard.Module_2.DTO.ProspectRequestDTO;
import com.broker.onboard.Module_2.Enums.ApplicantType;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_2.Service.ProspectService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/intake")
public class ProspectController {

    @Autowired
    private ProspectService prospectService;

    @PostMapping("/prospect")
    public ResponseEntity<?> createProspect(
            @Valid @RequestBody ProspectRequestDTO request,
            @RequestParam ApplicantType applicantType) {

        Application createdApp = prospectService.createProspectAndApplication(request, applicantType);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Prospect and Application created successfully!",
                "prospectId", createdApp.getProspect().getProspectId(),
                "applicationId", createdApp.getApplicationId(),
                "statusApplication", createdApp.getStatusApplication()
        ));
    }
}