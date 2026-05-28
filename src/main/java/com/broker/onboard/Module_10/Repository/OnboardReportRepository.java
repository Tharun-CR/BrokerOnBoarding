package com.broker.onboard.Module_10.Repository;

import com.broker.onboard.Module_10.Entity.OnboardReport;
import com.broker.onboard.Module_10.Enums.DropOffStageEnum.DropOffStage;
import com.broker.onboard.Module_10.Enums.ReportStatusEnum.ReportStatus;
import com.broker.onboard.Module_10.Enums.ScopeTypeEnum.ScopeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OnboardReportRepository extends JpaRepository<OnboardReport, String> {

    List<OnboardReport> findByScopeType(ScopeType scopeType);

    List<OnboardReport> findByScopeTypeAndScopeValue(ScopeType scopeType, String scopeValue);

    List<OnboardReport> findByReportStatus(ReportStatus reportStatus);

    List<OnboardReport> findByGeneratedBy(String generatedBy);

    List<OnboardReport> findByDropOffStage(DropOffStage dropOffStage);

    List<OnboardReport> findByGeneratedDateBetween(LocalDateTime from, LocalDateTime to);

    boolean existsByScopeTypeAndScopeValueAndGeneratedDateBetween(
            ScopeType scopeType, String scopeValue,
            LocalDateTime from, LocalDateTime to);

    @Query("SELECT SUM(r.starts) FROM OnboardReport r WHERE r.scopeType = :scopeType")
    Integer sumStartsByScopeType(@Param("scopeType") ScopeType scopeType);

    @Query("SELECT SUM(r.submissions) FROM OnboardReport r WHERE r.scopeType = :scopeType")
    Integer sumSubmissionsByScopeType(@Param("scopeType") ScopeType scopeType);

    @Query("SELECT SUM(r.approvals) FROM OnboardReport r WHERE r.scopeType = :scopeType")
    Integer sumApprovalsByScopeType(@Param("scopeType") ScopeType scopeType);

    @Query("SELECT SUM(r.rejections) FROM OnboardReport r WHERE r.scopeType = :scopeType")
    Integer sumRejectionsByScopeType(@Param("scopeType") ScopeType scopeType);

    @Query("SELECT AVG(r.tat) FROM OnboardReport r WHERE r.scopeType = :scopeType")
    Double avgTatByScopeType(@Param("scopeType") ScopeType scopeType);

    @Query("SELECT AVG(r.eSignRate) FROM OnboardReport r WHERE r.scopeType = :scopeType")
    Double avgESignRateByScopeType(@Param("scopeType") ScopeType scopeType);

    @Query("SELECT r.dropOffStage, COUNT(r) FROM OnboardReport r GROUP BY r.dropOffStage")
    List<Object[]> countByDropOffStage();

    @Query("SELECT MIN(r.tat) FROM OnboardReport r WHERE r.scopeValue = :scopeValue")
    Double minTatByScopeValue(@Param("scopeValue") String scopeValue);

    @Query("SELECT MAX(r.tat) FROM OnboardReport r WHERE r.scopeValue = :scopeValue")
    Double maxTatByScopeValue(@Param("scopeValue") String scopeValue);

    @Query("SELECT AVG(r.tat) FROM OnboardReport r WHERE r.scopeValue = :scopeValue")
    Double avgTatByScopeValue(@Param("scopeValue") String scopeValue);
}
