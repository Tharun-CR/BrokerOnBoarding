package com.broker.onboard.Module_5.Entity;

import com.broker.onboard.Module_5.Enums.ProfileEnums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "investor_profile")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvestorProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "investor_id")
    private Long investorId;

    @Column(name = "application_id", length = 36)
    private String applicationId;

    private LocalDate dob;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    private MaritalStatus maritalStatus;

    private String occupation;

    @Column(name = "annual_income_band")
    private String annualIncomeBand;

    @Column(name = "politically_exposed")
    private Boolean politicallyExposed;

    @Enumerated(EnumType.STRING)
    private ResidentialStatus residentialStatus;

    @Enumerated(EnumType.STRING)
    private GenericStatus status;

    // Investment preference fields (populated from applicant portal)
    @Column(name = "investment_goal", length = 100)
    private String investmentGoal;

    @Column(name = "risk_tolerance", length = 50)
    private String riskTolerance;

    @Column(name = "annual_income")
    private Double annualIncome;

    @Column(name = "net_worth")
    private Double netWorth;

    @Column(name = "trading_experience", length = 50)
    private String tradingExperience;

    // Residential address — captured during profile submission, verified by Ops
    @Column(name = "street", length = 200)
    private String street;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "address_state", length = 100)
    private String state;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "country", length = 100)
    private String country;
}