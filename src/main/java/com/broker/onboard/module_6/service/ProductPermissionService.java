package com.broker.onboard.module_6.service;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_6.dto.RiskSuitabilityDTOs;
import com.broker.onboard.module_6.enums.PermissionStatus;
import com.broker.onboard.module_6.enums.Product;
import com.broker.onboard.module_6.enums.RiskClass;
import com.broker.onboard.module_6.model.ProductPermission;
import com.broker.onboard.module_6.repository.ProductPermissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ProductPermissionService {

    @Autowired
    private ProductPermissionRepository permissionRepository;

    /**
     * Clears old permissions and assigns new ones based on the applicant's Risk Class.
     */

    public List<RiskSuitabilityDTOs.PermissionResponse> getPermissionsByApplicationId(String applicationId) {
        List<ProductPermission> permissions = permissionRepository.findByApplication_ApplicationId(applicationId);

        return permissions.stream()
                .map(this::mapToPermissionResponse)
                .collect(Collectors.toList());
    }

    private RiskSuitabilityDTOs.PermissionResponse mapToPermissionResponse(ProductPermission p) {
        RiskSuitabilityDTOs.PermissionResponse dto = new RiskSuitabilityDTOs.PermissionResponse();
        dto.setProduct(p.getProduct().name());
        dto.setPermissionStatus(p.getPermissionStatus().name());
        dto.setReason(p.getReason());
        return dto;
    }

    @Transactional
    public void assignPermissions(Application application, RiskClass riskClass) {
        // 1. Clear existing permissions to prevent duplicates if the user re-takes the assessment
        permissionRepository.deleteByApplication_ApplicationId(application.getApplicationId());

        List<ProductPermission> permissions = new ArrayList<>();

        // 2. Standard Segments (Usually allowed for all investors)
        permissions.add(buildPermission(application, Product.EQUITY, PermissionStatus.ALLOWED, "Standard segment"));
        permissions.add(buildPermission(application, Product.MF, PermissionStatus.ALLOWED, "Standard segment"));
        permissions.add(buildPermission(application, Product.BONDS, PermissionStatus.ALLOWED, "Standard segment"));

        // 3. High-Risk Segments (Derivatives, Currency, Commodity)
        if (riskClass == RiskClass.CONSERVATIVE) {
            permissions.add(buildPermission(application, Product.FO, PermissionStatus.RESTRICTED, "Risk profile too conservative for Derivatives"));
            permissions.add(buildPermission(application, Product.CURRENCY, PermissionStatus.RESTRICTED, "Risk profile too conservative for Currency"));
            permissions.add(buildPermission(application, Product.COMMODITY, PermissionStatus.RESTRICTED, "Risk profile too conservative for Commodity"));
        } else {
            // Moderate and Aggressive profiles get access
            permissions.add(buildPermission(application, Product.FO, PermissionStatus.ALLOWED, "Risk appetite matches segment"));
            permissions.add(buildPermission(application, Product.CURRENCY, PermissionStatus.ALLOWED, "Risk appetite matches segment"));
            permissions.add(buildPermission(application, Product.COMMODITY, PermissionStatus.ALLOWED, "Risk appetite matches segment"));
        }

        // 4. Bulk save the permissions
        permissionRepository.saveAll(permissions);
    }

    private ProductPermission buildPermission(Application app, Product product, PermissionStatus status, String reason) {

        ProductPermission permission = new ProductPermission();
        permission.setPermissionId(UUID.randomUUID().toString());
        permission.setApplication(app);
        permission.setProduct(product);
        permission.setPermissionStatus(status);
        permission.setReason(reason);
        return permission;
    }

    public List<RiskSuitabilityDTOs.PermissionResponse> getPermissionsByStatus(String applicationId, PermissionStatus status) {
        List<ProductPermission> permissions = permissionRepository.findByApplication_ApplicationIdAndPermissionStatus(applicationId, status);
        return mapListToDto(permissions);
    }
    private List<RiskSuitabilityDTOs.PermissionResponse> mapListToDto(List<ProductPermission> permissions) {
        return permissions.stream()
                .map(this::mapToPermissionResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deletePermissionsByApplicationId(String applicationId) {
        permissionRepository.deleteByApplication_ApplicationId(applicationId);
    }
}