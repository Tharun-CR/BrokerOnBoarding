package com.broker.onboard.Module_10.Service;

import com.broker.onboard.Module_10.DTO.OnboardReportDTO;
import com.broker.onboard.Module_10.Entity.OnboardReport;
import com.broker.onboard.Module_10.Enums.DropOffStageEnum.DropOffStage;
import com.broker.onboard.Module_10.Enums.ReportStatusEnum.ReportStatus;
import com.broker.onboard.Module_10.Enums.ScopeTypeEnum.ScopeType;
import com.broker.onboard.Module_10.Exception.*;
import com.broker.onboard.Module_10.Repository.OnboardReportRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OnboardReportService {

    private final OnboardReportRepository repository;

    // ─── CREATE ────────────────────────────────────────────────────────────────
    @Transactional
    public OnboardReportDTO.Response createReport(OnboardReportDTO.CreateRequest request) {
        validateMetrics(request.getStarts(), request.getSubmissions(),
                request.getApprovals(), request.getRejections());

        OnboardReport report = OnboardReport.builder()
                .reportId("RPT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .scopeType(request.getScopeType())
                .scopeValue(request.getScopeValue().trim().toUpperCase())
                .starts(request.getStarts())
                .submissions(request.getSubmissions())
                .eSignRate(request.getESignRate())
                .approvals(request.getApprovals())
                .rejections(request.getRejections())
                .tat(request.getTat())
                .dropOffStage(request.getDropOffStage() != null ? request.getDropOffStage() : DropOffStage.NONE)
                .rejectionReasons(request.getRejectionReasons())
                .generatedDate(LocalDateTime.now())
                .generatedBy(request.getGeneratedBy())
                .reportStatus(ReportStatus.GENERATED)
                .build();

        return toResponse(repository.save(report));
    }

    // ─── READ: by ID ───────────────────────────────────────────────────────────
    public OnboardReportDTO.Response getReportById(String reportId) {
        return toResponse(findOrThrow(reportId));
    }

    // ─── READ: all ─────────────────────────────────────────────────────────────
    public List<OnboardReportDTO.Response> getAllReports() {
        return repository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ─── READ: by scope type ───────────────────────────────────────────────────
    public List<OnboardReportDTO.Response> getReportsByScopeType(ScopeType scopeType) {
        return repository.findByScopeType(scopeType).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    // ─── READ: by scope type + value ───────────────────────────────────────────
    public List<OnboardReportDTO.Response> getReportsByScopeTypeAndValue(ScopeType scopeType, String scopeValue) {
        if (scopeValue == null || scopeValue.isBlank()) {
            throw new InvalidReportScopeException("Scope value cannot be blank.");
        }
        return repository.findByScopeTypeAndScopeValue(scopeType, scopeValue.trim().toUpperCase())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ─── READ: by status ───────────────────────────────────────────────────────
    public List<OnboardReportDTO.Response> getReportsByStatus(ReportStatus status) {
        return repository.findByReportStatus(status).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    // ─── READ: by date range ───────────────────────────────────────────────────
    public List<OnboardReportDTO.Response> getReportsByDateRange(LocalDateTime from, LocalDateTime to) {
        if (from.isAfter(to)) {
            throw new InvalidDateRangeException("'from' date must be before 'to' date.");
        }
        return repository.findByGeneratedDateBetween(from, to).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    // ─── UPDATE ────────────────────────────────────────────────────────────────
    @Transactional
    public OnboardReportDTO.Response updateReport(String reportId, OnboardReportDTO.UpdateRequest request) {
        OnboardReport report = findOrThrow(reportId);

        if (report.getReportStatus() == ReportStatus.PUBLISHED) {
            throw new ReportAlreadyPublishedException(
                    "Report " + reportId + " is already published and cannot be modified.");
        }

        if (request.getScopeType() != null) report.setScopeType(request.getScopeType());
        if (request.getScopeValue() != null) report.setScopeValue(request.getScopeValue().trim().toUpperCase());
        if (request.getStarts() >= 0) report.setStarts(request.getStarts());
        if (request.getSubmissions() >= 0) report.setSubmissions(request.getSubmissions());
        if (request.getESignRate() >= 0) report.setESignRate(request.getESignRate());
        if (request.getApprovals() >= 0) report.setApprovals(request.getApprovals());
        if (request.getRejections() >= 0) report.setRejections(request.getRejections());
        if (request.getTat() >= 0) report.setTat(request.getTat());
        if (request.getDropOffStage() != null) report.setDropOffStage(request.getDropOffStage());
        if (request.getRejectionReasons() != null) report.setRejectionReasons(request.getRejectionReasons());

        return toResponse(repository.save(report));
    }

    // ─── PUBLISH ───────────────────────────────────────────────────────────────
    @Transactional
    public OnboardReportDTO.Response publishReport(String reportId) {
        OnboardReport report = findOrThrow(reportId);

        if (report.getReportStatus() == ReportStatus.PUBLISHED) {
            throw new ReportAlreadyPublishedException(
                    "Report " + reportId + " is already published.");
        }
        if (report.getReportStatus() == ReportStatus.DRAFT) {
            throw new InvalidReportScopeException(
                    "Report " + reportId + " is in DRAFT state. Generate it first before publishing.");
        }

        report.setReportStatus(ReportStatus.PUBLISHED);
        return toResponse(repository.save(report));
    }

    // ─── DELETE ────────────────────────────────────────────────────────────────
    @Transactional
    public void deleteReport(String reportId) {
        OnboardReport report = findOrThrow(reportId);

        if (report.getReportStatus() == ReportStatus.PUBLISHED) {
            throw new ReportAlreadyPublishedException(
                    "Published report " + reportId + " cannot be deleted.");
        }

        repository.deleteById(reportId);
        log.info("Deleted report: {}", reportId);
    }

    // ─── ANALYTICS: Funnel Summary ─────────────────────────────────────────────
    public OnboardReportDTO.FunnelSummary getFunnelSummary(ScopeType scopeType) {
        Integer starts = repository.sumStartsByScopeType(scopeType);
        Integer submissions = repository.sumSubmissionsByScopeType(scopeType);
        Integer approvals = repository.sumApprovalsByScopeType(scopeType);
        Integer rejections = repository.sumRejectionsByScopeType(scopeType);
        Double avgTat = repository.avgTatByScopeType(scopeType);
        Double avgESign = repository.avgESignRateByScopeType(scopeType);

        int s = starts != null ? starts : 0;
        int sub = submissions != null ? submissions : 0;
        int app = approvals != null ? approvals : 0;
        int rej = rejections != null ? rejections : 0;

        List<Object[]> dropOffData = repository.countByDropOffStage();
        String primaryDropOff = dropOffData.isEmpty() ? "NONE" :
                dropOffData.stream()
                        .max((a, b) -> Long.compare((Long) a[1], (Long) b[1]))
                        .map(row -> row[0].toString())
                        .orElse("NONE");

        OnboardReportDTO.FunnelSummary summary = new OnboardReportDTO.FunnelSummary();
        summary.setTotalStarts(s);
        summary.setTotalSubmissions(sub);
        summary.setTotalApprovals(app);
        summary.setTotalRejections(rej);
        summary.setAvgESignRate(avgESign != null ? Math.round(avgESign * 100.0) / 100.0 : 0.0);
        summary.setAvgTAT(avgTat != null ? Math.round(avgTat * 100.0) / 100.0 : 0.0);
        summary.setOverallSubmissionRate(s > 0 ? Math.round((sub * 100.0 / s) * 100.0) / 100.0 : 0.0);
        summary.setOverallApprovalRate(sub > 0 ? Math.round((app * 100.0 / sub) * 100.0) / 100.0 : 0.0);
        summary.setOverallRejectionRate(sub > 0 ? Math.round((rej * 100.0 / sub) * 100.0) / 100.0 : 0.0);
        summary.setPrimaryDropOffStage(primaryDropOff);
        return summary;
    }

    // ─── ANALYTICS: TAT Summary ────────────────────────────────────────────────
    public OnboardReportDTO.TATSummary getTATSummary(String scopeValue) {
        if (scopeValue == null || scopeValue.isBlank()) {
            throw new InvalidReportScopeException("Scope value is required for TAT summary.");
        }
        String value = scopeValue.trim().toUpperCase();
        Double avg = repository.avgTatByScopeValue(value);
        Double min = repository.minTatByScopeValue(value);
        Double max = repository.maxTatByScopeValue(value);
        long count = repository.findAll().stream()
                .filter(r -> r.getScopeValue().equals(value)).count();

        OnboardReportDTO.TATSummary summary = new OnboardReportDTO.TATSummary();
        summary.setScopeValue(value);
        summary.setAverageTAT(avg != null ? avg : 0.0);
        summary.setMinTAT(min != null ? min : 0.0);
        summary.setMaxTAT(max != null ? max : 0.0);
        summary.setTotalReports((int) count);
        return summary;
    }

    // ─── ANALYTICS: Drop-Off Summary ──────────────────────────────────────────
    public List<OnboardReportDTO.DropOffSummary> getDropOffSummary() {
        List<Object[]> data = repository.countByDropOffStage();
        long total = data.stream().mapToLong(row -> (Long) row[1]).sum();

        return data.stream().map(row -> {
            OnboardReportDTO.DropOffSummary d = new OnboardReportDTO.DropOffSummary();
            d.setDropOffStage(row[0].toString());
            d.setCount((Long) row[1]);
            d.setPercentage(total > 0 ? Math.round(((Long) row[1] * 100.0 / total) * 100.0) / 100.0 : 0.0);
            return d;
        }).collect(Collectors.toList());
    }

    // ─── HELPERS ───────────────────────────────────────────────────────────────
    private OnboardReport findOrThrow(String reportId) {
        return repository.findById(reportId)
                .orElseThrow(() -> new ReportNotFoundException("Report not found with ID: " + reportId));
    }

    private void validateMetrics(int starts, int submissions, int approvals, int rejections) {
        if (submissions > starts) {
            throw new InvalidReportScopeException(
                    "Submissions (" + submissions + ") cannot exceed starts (" + starts + ").");
        }
        if ((approvals + rejections) > submissions) {
            throw new InvalidReportScopeException(
                    "Approvals + Rejections cannot exceed total submissions.");
        }
    }

    private OnboardReportDTO.Response toResponse(OnboardReport r) {
        OnboardReportDTO.Response res = new OnboardReportDTO.Response();
        res.setReportId(r.getReportId());
        res.setScopeType(r.getScopeType());
        res.setScopeValue(r.getScopeValue());
        res.setStarts(r.getStarts());
        res.setSubmissions(r.getSubmissions());
        res.setESignRate(r.getESignRate());
        res.setApprovals(r.getApprovals());
        res.setRejections(r.getRejections());
        res.setTat(r.getTat());
        res.setDropOffStage(r.getDropOffStage());
        res.setRejectionReasons(r.getRejectionReasons());
        res.setGeneratedDate(r.getGeneratedDate());
        res.setGeneratedBy(r.getGeneratedBy());
        res.setReportStatus(r.getReportStatus());
        res.setSubmissionRate(r.getStarts() > 0
                ? Math.round((r.getSubmissions() * 100.0 / r.getStarts()) * 100.0) / 100.0 : 0.0);
        res.setApprovalRate(r.getSubmissions() > 0
                ? Math.round((r.getApprovals() * 100.0 / r.getSubmissions()) * 100.0) / 100.0 : 0.0);
        res.setRejectionRate(r.getSubmissions() > 0
                ? Math.round((r.getRejections() * 100.0 / r.getSubmissions()) * 100.0) / 100.0 : 0.0);
        return res;
    }
}
