package com.broker.onboard.Module_5.Service;

import com.broker.onboard.Module_5.DTO.ProfileRequestDTO;
import com.broker.onboard.Module_5.Entity.FATCA;
import com.broker.onboard.Module_5.Entity.InvestorProfile;
import com.broker.onboard.Module_5.Entity.Nominee;
import com.broker.onboard.Module_5.Exception.NomineeAllocationMismatchException;
import com.broker.onboard.Module_5.Exception.ResourceNotFoundException;
import com.broker.onboard.Module_5.Repository.*;
import com.broker.onboard.Module_8.Enums.ReviewTaskEnums;
import com.broker.onboard.Module_8.Service.ReviewTaskService;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ProfileService {

    @Autowired private InvestorProfileRepository profileRepo;
    @Autowired private FATCARepository fatcaRepo;
    @Autowired private NomineeRepository nomineeRepo;
    @Autowired private BankLinkRepository bankRepo;
    @Autowired private WorkflowNotifier workflowNotifier;
    @Autowired private ReviewTaskService reviewTaskService;

    @Transactional
    public void saveCompleteProfile(ProfileRequestDTO request) {
        String appId = request.getApplicationId();

        if (request.getNominees() != null && !request.getNominees().isEmpty()) {
            double totalAllocation = request.getNominees().stream()
                    .mapToDouble(Nominee::getSharePct)
                    .sum();
            if (Math.abs(totalAllocation - 100.0) > 0.01) {
                throw new NomineeAllocationMismatchException(
                        "Total nominee share percentage must equal exactly 100%. Current total is: " + totalAllocation + "%"
                );
            }
        }

        // Accept either a full InvestorProfile object or flat investment-preference fields
        if (request.getInvestorProfile() != null) {
            request.getInvestorProfile().setApplicationId(appId);
            profileRepo.save(request.getInvestorProfile());
        } else if (request.getInvestmentGoal() != null || request.getAnnualIncome() != null) {
            InvestorProfile ip = new InvestorProfile();
            ip.setApplicationId(appId);
            ip.setInvestmentGoal(request.getInvestmentGoal());
            ip.setRiskTolerance(request.getRiskTolerance());
            ip.setAnnualIncome(request.getAnnualIncome());
            ip.setNetWorth(request.getNetWorth());
            ip.setTradingExperience(request.getTradingExperience());
            if (request.getAnnualIncome() != null) {
                ip.setAnnualIncomeBand(String.valueOf(request.getAnnualIncome().longValue()));
            }
            profileRepo.save(ip);
        }

        // Upsert FATCA — update if exists, insert if new
        if (request.getFatca() != null) {
            FATCA existing = fatcaRepo.findByApplicationId(appId);
            FATCA fatcaToSave = existing != null ? existing : request.getFatca();
            if (existing != null) {
                if (request.getFatca().getTaxResidencyJSON() != null)
                    existing.setTaxResidencyJSON(request.getFatca().getTaxResidencyJSON());
                if (request.getFatca().getTiNsJSON() != null)
                    existing.setTiNsJSON(request.getFatca().getTiNsJSON());
                if (request.getFatca().getDeclarationsJSON() != null)
                    existing.setDeclarationsJSON(request.getFatca().getDeclarationsJSON());
            } else {
                fatcaToSave.setApplicationId(appId);
            }
            fatcaToSave.setSubmittedDate(LocalDateTime.now());
            fatcaRepo.save(fatcaToSave);
        }

        if (request.getNominees() != null && !request.getNominees().isEmpty()) {
            for (Nominee nominee : request.getNominees()) {
                nominee.setApplicationId(appId);
                nomineeRepo.save(nominee);
            }
        }

        if (request.getBankLink() != null) {
            request.getBankLink().setApplicationId(appId);
            request.getBankLink().setVerifiedDate(LocalDateTime.now());
            bankRepo.save(request.getBankLink());
            reviewTaskService.autoCreate(
                    appId,
                    ReviewTaskEnums.TaskType.BankVerify,
                    "Verify bank link for application " + appId);
        }

        workflowNotifier.notifyByApplicationId(
                appId,
                "Investor profile, FATCA, nominees and bank details saved.",
                NotificationCategory.PENDENCY);
    }

    public ProfileRequestDTO getProfileByApplicationId(String applicationId) {

        if (profileRepo.findByApplicationId(applicationId) == null) {
            throw new ResourceNotFoundException("No profile found for Application ID: " + applicationId);
        }

        ProfileRequestDTO response = new ProfileRequestDTO();
        response.setApplicationId(applicationId);
        response.setInvestorProfile(profileRepo.findByApplicationId(applicationId));
        response.setFatca(fatcaRepo.findByApplicationId(applicationId));
        response.setNominees(nomineeRepo.findByApplicationId(applicationId));
        response.setBankLink(bankRepo.findByApplicationId(applicationId));

        return response;
    }
}