package com.broker.onboard.Module_1.dto;

import com.broker.onboard.Module_1.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Carries the saved user plus the auto-created Prospect/Application context
 * (when the registrant is an Applicant or Agent). The controller flattens
 * this into the JSON response.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegisterResponse {
    private User user;
    private String applicationId;
    private String prospectId;
}
