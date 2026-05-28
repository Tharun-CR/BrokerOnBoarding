package com.broker.onboard.Module_1.dto;

import com.broker.onboard.Module_1.entity.User;
import com.broker.onboard.Module_1.enums.UserEnums.Role;
import com.broker.onboard.Module_1.enums.UserEnums.Status;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private String type;

    private Long userId;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private Status status;

    // Populated on login for self-service applicants/agents so the SPA can
    // jump straight into the wizard without an extra lookup. Null for ops,
    // compliance, admin, and for applicants who don't yet have a prospect.
    private String applicationId;
    private String prospectId;

    public static LoginResponse from(String token, User user) {
        return LoginResponse.builder()
                .token(token)
                .type("Bearer")
                .userId(user.getUserId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }
}