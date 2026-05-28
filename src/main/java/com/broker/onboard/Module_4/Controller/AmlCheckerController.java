package com.broker.onboard.Module_4.Controller;

import com.broker.onboard.Module_4.DTO.AmlCheckerDTO;
import com.broker.onboard.Module_4.DTO.AmlCheckerDecisionDTO;
import com.broker.onboard.Module_4.DTO.AmlCheckDTO;
import com.broker.onboard.Module_4.DTO.AmlScreeningResponseDTO;
import com.broker.onboard.Module_4.Service.AmlCheckerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/aml/checker")
@CrossOrigin(origins = "*")
public class AmlCheckerController {

    @Autowired
    private AmlCheckerService amlCheckerService;

    /** Compliance: run the AML screening for a given application */
    @GetMapping("/screen/{applicationId}")
    public ResponseEntity<AmlScreeningResponseDTO> screen(@PathVariable String applicationId) {
        return ResponseEntity.ok(amlCheckerService.screenApplicant(applicationId));
    }

    /** Compliance: record CLEAR / REVIEW / MATCH decision */
    @PostMapping("/screen/{applicationId}/decision")
    public ResponseEntity<AmlCheckDTO> decide(
            @PathVariable String applicationId,
            @RequestBody AmlCheckerDecisionDTO body) {
        return ResponseEntity.ok(amlCheckerService.recordDecision(
                applicationId, body.getDecision(), body.getMatchId()));
    }

    /** Admin: list all records in the amlchecker screening database */
    @GetMapping
    public ResponseEntity<List<AmlCheckerDTO>> getAll() {
        return ResponseEntity.ok(amlCheckerService.getAll());
    }

    /** Admin: add a record to the screening database */
    @PostMapping
    public ResponseEntity<AmlCheckerDTO> create(@RequestBody AmlCheckerDTO dto) {
        return ResponseEntity.ok(amlCheckerService.create(dto));
    }

    /** Admin: delete a record from the screening database */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        amlCheckerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
