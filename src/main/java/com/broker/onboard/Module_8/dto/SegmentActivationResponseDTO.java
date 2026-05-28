package com.broker.onboard.Module_8.dto;

import com.broker.onboard.Module_8.Entity.SegmentActivation;
import com.broker.onboard.Module_8.Enums.SegmentActivationEnums;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SegmentActivationResponseDTO {

    private String segmentId;
    private String applicationId;
    private SegmentActivationEnums.Segment segment;
    private SegmentActivationEnums.ActivationStatus activationStatus;
    private LocalDateTime activatedDate;

    public static SegmentActivationResponseDTO from(SegmentActivation sa) {
        return SegmentActivationResponseDTO.builder()
                .segmentId(sa.getSegmentId())
                .applicationId(sa.getApplication().getApplicationId())
                .segment(sa.getSegment())
                .activationStatus(sa.getActivationStatus())
                .activatedDate(sa.getActivatedDate())
                .build();
    }
}
