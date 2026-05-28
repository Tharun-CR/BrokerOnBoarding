package com.broker.onboard.Module_9.controller;

import com.broker.onboard.Module_9.dto.DepositoryRefDTO;
import com.broker.onboard.Module_9.service.DepositoryRefService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/depository-refs")
@RequiredArgsConstructor
public class DepositoryRefController {

    private final DepositoryRefService service;

    @PostMapping
    public ResponseEntity<DepositoryRefDTO.Response> create(
            @Valid @RequestBody DepositoryRefDTO.CreateRequest request) {
        return new ResponseEntity<>(service.createDepositoryRef(request), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DepositoryRefDTO.Response> getById(@PathVariable String id) {
        return ResponseEntity.ok(service.getByDpRefId(id));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<List<DepositoryRefDTO.Response>> getByApplicationId(
            @PathVariable String applicationId) {
        return ResponseEntity.ok(service.getByApplicationId(applicationId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<DepositoryRefDTO.Response> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody DepositoryRefDTO.StatusUpdateRequest request) {
        return ResponseEntity.ok(service.updateDepositoryStatus(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        service.deleteDepository(id);
        return ResponseEntity.noContent().build();
    }
}