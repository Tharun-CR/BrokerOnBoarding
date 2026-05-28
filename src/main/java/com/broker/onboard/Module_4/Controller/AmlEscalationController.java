package com.broker.onboard.Module_4.Controller;

import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationDecision;
import com.broker.onboard.Module_4.Enums.AmlEnums.EscalationSeverity;
import com.broker.onboard.Module_4.Service.AmlEscalationService;
import com.broker.onboard.Module_4.DTO.AmlEscalationRequestDTO;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/aml/escalations")
@CrossOrigin(origins = "*")
public class AmlEscalationController {

    @Autowired
    private AmlEscalationService amlEscalationService;

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody AmlEscalationRequestDTO request) {
        var saved = amlEscalationService.create(request);
        return ResponseEntity.ok(Map.of(
                "message", "AML Escalation created successfully",
                "escalationId", saved.getEscalationId(),
                "applicationId", request.getApplicationId(),
                "severity", saved.getSeverity()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return ResponseEntity.ok(amlEscalationService.getById(id));
    }

    @GetMapping
    public ResponseEntity<?> listAll() {
        return ResponseEntity.ok(amlEscalationService.listAll());
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<?> byApplication(@PathVariable String applicationId) {
        return ResponseEntity.ok(amlEscalationService.listByApplicationId(applicationId));
    }

    @GetMapping("/severity/{severity}")
    public ResponseEntity<?> bySeverity(@PathVariable EscalationSeverity severity) {
        return ResponseEntity.ok(amlEscalationService.listBySeverity(severity));
    }

    @GetMapping("/assigned/{userId}")
    public ResponseEntity<?> byAssignedTo(@PathVariable Long userId) {
        return ResponseEntity.ok(amlEscalationService.listByAssignedTo(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody AmlEscalationRequestDTO request) {
        return ResponseEntity.ok(amlEscalationService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        amlEscalationService.delete(id);
        return ResponseEntity.ok(Map.of("message", "AML Escalation deleted successfully"));
    }

    @PostMapping("/{id}/decision/{decision}")
    public ResponseEntity<?> decide(@PathVariable Long id, @PathVariable EscalationDecision decision) {
        var updated = amlEscalationService.decide(id, decision);
        return ResponseEntity.ok(Map.of(
                "message", "Decision recorded successfully",
                "escalationId", updated.getEscalationId(),
                "applicationId", updated.getApplicationId(),
                "decision", updated.getDecision()
        ));
    }
}
