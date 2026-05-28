package com.broker.onboard.Module_8.Repository;

import com.broker.onboard.Module_2.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ApprovalApplicationRepository extends JpaRepository<Application, String> {

    @Query(value = "SELECT Status FROM Application WHERE ApplicationID = :id", nativeQuery = true)
    String findStatusById(@Param("id") String id);

    @Modifying
    @Query(value = "UPDATE Application SET Status = :status WHERE ApplicationID = :id", nativeQuery = true)
    int updateStatusById(@Param("id") String id, @Param("status") String status);
}
