package com.broker.onboard.module_6.controller;

import com.broker.onboard.module_6.dto.RiskSuitabilityDTOs;
import com.broker.onboard.module_6.enums.PermissionStatus;
import com.broker.onboard.module_6.model.ProductPermission;
//import com.broker.onboard.module_6.repository.ProductPermissionRepository;
import com.broker.onboard.module_6.service.ProductPermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
 
import java.util.List;
import java.util.stream.Collectors;
 
/**
* Controller for managing Product Suitability and Permissions.
* Path: /api/v1/applications/{applicationId}/permissions
*/
@RestController
@RequestMapping("/api/v1/applications/{applicationId}/permissions")
public class ProductPermissionController {
 
    @Autowired
    private ProductPermissionService permissionService;
    /**
     * GET: Retrieve the list of all granted/restricted permissions for the application.
     */
    @GetMapping
    public ResponseEntity<List<RiskSuitabilityDTOs.PermissionResponse>> getPermissions(@PathVariable String applicationId) {

        List<RiskSuitabilityDTOs.PermissionResponse> response = permissionService.getPermissionsByApplicationId(applicationId);

        if (response.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(response);

    }
 
    private RiskSuitabilityDTOs.PermissionResponse mapToPermissionResponse(ProductPermission p) {
        RiskSuitabilityDTOs.PermissionResponse dto = new RiskSuitabilityDTOs.PermissionResponse();
        dto.setProduct(p.getProduct().name());
        dto.setPermissionStatus(p.getPermissionStatus().name());
        dto.setReason(p.getReason());
        return dto;
    }

    @GetMapping("/permissionStatus")
    public ResponseEntity<List<RiskSuitabilityDTOs.PermissionResponse>> getByStatus(
            @PathVariable String applicationId,
            @RequestParam PermissionStatus status) {

        List<RiskSuitabilityDTOs.PermissionResponse> response = permissionService.getPermissionsByStatus(applicationId, status);

        if (response.isEmpty()) {
            throw new IllegalArgumentException("No permissions found for Application: " + applicationId + " with status: " + status);
        }

        return ResponseEntity.ok(response);
    }

    @DeleteMapping
    public ResponseEntity<Void> deletePermissions(@PathVariable String applicationId) {
        permissionService.deletePermissionsByApplicationId(applicationId);
        return ResponseEntity.ok().build();
    }
}