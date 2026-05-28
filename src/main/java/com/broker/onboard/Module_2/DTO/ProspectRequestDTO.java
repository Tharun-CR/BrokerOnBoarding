package com.broker.onboard.Module_2.DTO;

import com.broker.onboard.Module_2.Enums.Status_Prospect;
import com.broker.onboard.Module_2.Enums.Channel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ProspectRequestDTO {

    @NotBlank(message = "Name cannot be blank")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^\\d{10}$", message = "Phone number must be exactly 10 digits")
    private String phone;

    private String referralCode;
    private Channel channel;
    private Status_Prospect statusProspect;
}