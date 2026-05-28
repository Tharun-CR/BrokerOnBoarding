package com.broker.onboard.Module_5.DTO;

import com.broker.onboard.Module_5.Entity.*;
import lombok.Data;
import java.util.List;

@Data
public class ProfileRequestDTO {
    private String applicationId;
    private InvestorProfile investorProfile;
    private FATCA fatca;
    private List<Nominee> nominees;
    private BankLink bankLink;

    // Flat fields sent directly from the ApplicantPortal Investment Profile step
    private String investmentGoal;
    private String riskTolerance;
    private Double annualIncome;
    private Double netWorth;
    private String tradingExperience;
}