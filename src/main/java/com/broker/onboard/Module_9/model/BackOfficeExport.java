package com.broker.onboard.Module_9.model;

import com.broker.onboard.Module_9.enums.BackOfficeExportStatus;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "back_office_export")
@Data
public class BackOfficeExport {

    @Id
    @Column(name = "export_id", length = 50)
    private String exportId;

    @Column(name = "application_id", length = 50, nullable = false)
    private String applicationId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "payload_json", columnDefinition = "json")
    private JsonNode payloadJSON;

    @Column(name = "export_date")
    private LocalDateTime exportDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    private BackOfficeExportStatus status;
}
