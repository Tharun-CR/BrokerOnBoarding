package com.broker.onboard.module_6.model;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_6.enums.PermissionStatus;
import com.broker.onboard.module_6.enums.Product;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ProductPermission")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductPermission {
 
    @Id
    private String permissionId;
 
    // Replaced applicationId with the actual entity mapping
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;
 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Product product;
 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PermissionStatus permissionStatus;
 
    @Column(length = 500)
    private String reason;
}