package com.broker.onboard.Module_4.Repository;

import com.broker.onboard.Module_4.Entity.AmlChecker;
import com.broker.onboard.Module_4.Enums.AmlEnums.AmlCheckType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AmlCheckerRepository extends JpaRepository<AmlChecker, Long> {

    @Query("SELECT a FROM AmlChecker a WHERE LOWER(a.name) LIKE :namePattern AND a.involvedIn = :involvedIn")
    List<AmlChecker> findMatchesByNameAndCategory(@Param("namePattern") String namePattern, @Param("involvedIn") AmlCheckType involvedIn);

    @Query("SELECT a FROM AmlChecker a WHERE LOWER(a.name) LIKE :namePattern")
    List<AmlChecker> findMatchesByName(@Param("namePattern") String namePattern);

    @Query("SELECT a FROM AmlChecker a WHERE a.involvedIn = :involvedIn")
    List<AmlChecker> findByCategory(@Param("involvedIn") AmlCheckType involvedIn);

    boolean existsByName(String name);
}
