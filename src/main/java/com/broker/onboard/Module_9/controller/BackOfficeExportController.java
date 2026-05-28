package com.broker.onboard.Module_9.controller;

import com.broker.onboard.Module_9.dto.BackOfficeExportDTO;
import com.broker.onboard.Module_9.service.BackOfficeExportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/backoffice-exports")
@RequiredArgsConstructor
public class BackOfficeExportController {

    private final BackOfficeExportService service;

    @PostMapping
    public ResponseEntity<BackOfficeExportDTO.Response> create(
            @Valid @RequestBody BackOfficeExportDTO.CreateRequest request) {
        return new ResponseEntity<>(service.createBackOfficeExport(request), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BackOfficeExportDTO.Response> getById(@PathVariable String id) {
        return ResponseEntity.ok(service.getByExportId(id));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<List<BackOfficeExportDTO.Response>> getByApplicationId(
            @PathVariable String applicationId) {
        return ResponseEntity.ok(service.getByApplicationId(applicationId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<BackOfficeExportDTO.Response> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody BackOfficeExportDTO.StatusUpdateRequest request) {
        return ResponseEntity.ok(service.updateBackOfficeExportStatus(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        service.deleteBackOfficeExport(id);
        return ResponseEntity.noContent().build();
    }
}