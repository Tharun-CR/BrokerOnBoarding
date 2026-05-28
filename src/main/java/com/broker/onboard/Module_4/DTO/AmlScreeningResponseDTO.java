package com.broker.onboard.Module_4.DTO;

import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AmlScreeningResponseDTO {
    private String applicationId;
    private String applicantName;
    private AmlCheckType involvementCategory;
    private List<AmlCheckerDTO> matches;
    private boolean hasMatches;
}
