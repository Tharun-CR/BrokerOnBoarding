package com.broker.onboard.module_6.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.broker.onboard.module_6.model.ProductPermission;
import org.springframework.stereotype.Repository;
import com.broker.onboard.module_6.enums.PermissionStatus;
import java.util.List;
 
@Repository
public interface ProductPermissionRepository extends JpaRepository<ProductPermission, String> {
 
    /**
     * Retrieves all product permissions (Equity, F&O, etc.) for a specific application.
     */
    List<ProductPermission> findByApplication_ApplicationId(String applicationId);
 
    /**
     * Useful for clearing old permissions if the risk profile is updated.
     */

    List<ProductPermission> findByApplication_ApplicationIdAndPermissionStatus(String applicationId, PermissionStatus status);



    void deleteByApplication_ApplicationId(String applicationId);
}