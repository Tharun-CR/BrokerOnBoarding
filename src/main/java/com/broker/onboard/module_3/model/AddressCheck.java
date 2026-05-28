package com.broker.onboard.module_3.model;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.enums.MatchResult;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "AddressCheck")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressCheck {

    @Id
    @Column(name = "AddressCheckID", length = 36, updatable = false, nullable = false)
    private String addressCheckId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ApplicationID", nullable = false)
    private Application application;

    // Storing JSON as a String in Java is the standard approach for simple JSON columns
    @Column(name = "AddressJSON", columnDefinition = "JSON")
    private String addressJson;

    @Enumerated(EnumType.STRING)
    @Column(name = "MatchResult", length = 50)
    private MatchResult matchResult; // Exact, Partial, NoMatch

    @Column(name = "CheckedDate")
    private LocalDateTime checkedDate;

    @PrePersist
    public void generateId() {
        if (this.addressCheckId == null) {
            this.addressCheckId = UUID.randomUUID().toString();
        }
        if (this.checkedDate == null) {
            this.checkedDate = LocalDateTime.now();
        }
    }

}