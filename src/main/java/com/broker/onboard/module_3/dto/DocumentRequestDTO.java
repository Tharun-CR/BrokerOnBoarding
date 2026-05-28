package com.broker.onboard.module_3.dto;

import com.broker.onboard.module_3.enums.DocType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentRequestDTO {

    private String applicationId;
    private DocType docType;
    private String fileUri;
}