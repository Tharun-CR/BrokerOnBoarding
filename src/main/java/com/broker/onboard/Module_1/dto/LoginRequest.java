package com.broker.onboard.Module_1.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
}