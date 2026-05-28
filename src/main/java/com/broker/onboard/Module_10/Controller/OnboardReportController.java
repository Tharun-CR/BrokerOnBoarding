package com.broker.onboard.Module_10.Controller;

import com.broker.onboard.Module_10.DTO.OnboardReportDTO;
import com.broker.onboard.Module_10.Enums.ReportStatusEnum.ReportStatus;
import com.broker.onboard.Module_10.Enums.ScopeTypeEnum.ScopeType;
import com.broker.onboard.Module_10.Service.OnboardReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class OnboardReportController {

    private final OnboardReportService service;

    // POST /api/v1/reports — Create a new report
    @PostMapping
    public ResponseEntity<OnboardReportDTO.Response> create(
            @Valid @RequestBody OnboardReportDTO.CreateRequest request) {
        return new ResponseEntity<>(service.createReport(request), HttpStatus.CREATED);
    }

    // GET /api/v1/reports — Get all reports
    @GetMapping
    public ResponseEntity<List<OnboardReportDTO.Response>> getAll() {
        return ResponseEntity.ok(service.getAllReports());
    }

    // GET /api/v1/reports/{id} — Get report by ID
    @GetMapping("/{id}")
    public ResponseEntity<OnboardReportDTO.Response> getById(@PathVariable String id) {
        return ResponseEntity.ok(service.getReportById(id));
    }

    // GET /api/v1/reports/scope/{scopeType} — Get by scope type
    @GetMapping("/scope/{scopeType}")
    public ResponseEntity<List<OnboardReportDTO.Response>> getByScopeType(
            @PathVariable ScopeType scopeType) {
        return ResponseEntity.ok(service.getReportsByScopeType(scopeType));
    }

    // GET /api/v1/reports/scope/{scopeType}/{scopeValue} — Get by scope type + value
    @GetMapping("/scope/{scopeType}/{scopeValue}")
    public ResponseEntity<List<OnboardReportDTO.Response>> getByScopeTypeAndValue(
            @PathVariable ScopeType scopeType,
            @PathVariable String scopeValue) {
        return ResponseEntity.ok(service.getReportsByScopeTypeAndValue(scopeType, scopeValue));
    }

    // GET /api/v1/reports/status/{status} — Get by report status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<OnboardReportDTO.Response>> getByStatus(
            @PathVariable ReportStatus status) {
        return ResponseEntity.ok(service.getReportsByStatus(status));
    }

    // GET /api/v1/reports/date-range?from=...&to=... — Get by date range
    @GetMapping("/date-range")
    public ResponseEntity<List<OnboardReportDTO.Response>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(service.getReportsByDateRange(from, to));
    }

    // PUT /api/v1/reports/{id} — Update report
    @PutMapping("/{id}")
    public ResponseEntity<OnboardReportDTO.Response> update(
            @PathVariable String id,
            @Valid @RequestBody OnboardReportDTO.UpdateRequest request) {
        return ResponseEntity.ok(service.updateReport(id, request));
    }

    // PATCH /api/v1/reports/{id}/publish — Publish report
    @PatchMapping("/{id}/publish")
    public ResponseEntity<OnboardReportDTO.Response> publish(@PathVariable String id) {
        return ResponseEntity.ok(service.publishReport(id));
    }

    // DELETE /api/v1/reports/{id} — Delete report
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        service.deleteReport(id);
        return ResponseEntity.noContent().build();
    }

    // GET /api/v1/reports/analytics/funnel?scopeType=CHANNEL — Funnel analytics
    @GetMapping("/analytics/funnel")
    public ResponseEntity<OnboardReportDTO.FunnelSummary> getFunnel(
            @RequestParam(defaultValue = "CHANNEL") ScopeType scopeType) {
        return ResponseEntity.ok(service.getFunnelSummary(scopeType));
    }

    // GET /api/v1/reports/analytics/tat?scopeValue=ONLINE — TAT summary
    @GetMapping("/analytics/tat")
    public ResponseEntity<OnboardReportDTO.TATSummary> getTAT(
            @RequestParam String scopeValue) {
        return ResponseEntity.ok(service.getTATSummary(scopeValue));
    }

    // GET /api/v1/reports/analytics/dropoffs — Drop-off summary
    @GetMapping("/analytics/dropoffs")
    public ResponseEntity<List<OnboardReportDTO.DropOffSummary>> getDropOffs() {
        return ResponseEntity.ok(service.getDropOffSummary());
    }
}
