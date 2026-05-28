package com.broker.onboard.Module_11.Repository;

import com.broker.onboard.Module_11.Entity.Notification;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    // Explicit JPQL — the entity uses PascalCase field names (UserID, Status),
    // and Hibernate's metamodel registers the field name verbatim. Spring
    // Data's derived-query parser would lowercase the first letter
    // (UserID -> userID) and Hibernate would then fail with
    // "Could not resolve attribute 'userID'". Spell the path out so the
    // attribute name matches the field exactly.
    @Query("SELECT n FROM Notification n WHERE n.UserID = :userID AND n.Status = :status ORDER BY n.CreatedDate DESC")
    List<Notification> findByUserIDAndStatus(@Param("userID") int userID,
                                             @Param("status") NotificationStatus status);
}