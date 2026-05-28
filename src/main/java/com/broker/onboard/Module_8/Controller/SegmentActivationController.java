package com.broker.onboard.Module_8.Controller;

import com.broker.onboard.Module_8.Service.SegmentActivationService;
import com.broker.onboard.Module_8.dto.SegmentActivationRequestDTO;
import com.broker.onboard.Module_8.dto.SegmentActivationResponseDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/segment-activations")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class SegmentActivationController {

    private final SegmentActivationService segmentActivationService;

    // POST /api/segment-activations
    // Body: { "applicationId": "...", "segment": "Equity" }
    @PostMapping
    public ResponseEntity<SegmentActivationResponseDTO> activate(
            @RequestBody SegmentActivationRequestDTO request) {
        return ResponseEntity.ok(segmentActivationService.activate(request));
    }

    // POST /api/segment-activations/application/{applicationId}/activate-all
    @PostMapping("/application/{applicationId}/activate-all")
    public ResponseEntity<List<SegmentActivationResponseDTO>> activateAll(
            @PathVariable String applicationId) {
        return ResponseEntity.ok(segmentActivationService.activateAll(applicationId));
    }

    // GET /api/segment-activations/application/{applicationId}
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<List<SegmentActivationResponseDTO>> listByApplication(
            @PathVariable String applicationId) {
        return ResponseEntity.ok(segmentActivationService.listByApplicationId(applicationId));
    }

    // GET /api/segment-activations/application/{applicationId}/active
    @GetMapping("/application/{applicationId}/active")
    public ResponseEntity<List<SegmentActivationResponseDTO>> listActive(
            @PathVariable String applicationId) {
        return ResponseEntity.ok(segmentActivationService.listActiveByApplicationId(applicationId));
    }

    // GET /api/segment-activations/{segmentId}
    @GetMapping("/{segmentId}")
    public ResponseEntity<SegmentActivationResponseDTO> getById(@PathVariable String segmentId) {
        return ResponseEntity.ok(segmentActivationService.getById(segmentId));
    }

    // PUT /api/segment-activations/application/{applicationId}/deactivate/{segment}
    @PutMapping("/application/{applicationId}/deactivate/{segment}")
    public ResponseEntity<SegmentActivationResponseDTO> deactivate(
            @PathVariable String applicationId,
            @PathVariable String segment) {
        return ResponseEntity.ok(segmentActivationService.deactivate(applicationId, segment));
    }

    // DELETE /api/segment-activations/{segmentId}
    @DeleteMapping("/{segmentId}")
    public ResponseEntity<Void> delete(@PathVariable String segmentId) {
        segmentActivationService.delete(segmentId);
        return ResponseEntity.noContent().build();
    }
}
