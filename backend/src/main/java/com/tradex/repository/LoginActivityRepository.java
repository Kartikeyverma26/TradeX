package com.tradex.repository;

import com.tradex.entity.LoginActivity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

public interface LoginActivityRepository extends JpaRepository<LoginActivity, Long> {
    long countBySuccessfulTrueAndLoginAtAfter(Instant since);
    java.util.Optional<LoginActivity> findBySessionReference(String sessionReference);

    @Query("select a from LoginActivity a where " +
            "(:email is null or lower(a.userEmail) like lower(concat('%', :email, '%'))) and " +
            "(:fromTime is null or a.loginAt >= :fromTime) and " +
            "(:toTime is null or a.loginAt < :toTime)")
    Page<LoginActivity> search(@Param("email") String email,
                               @Param("fromTime") Instant fromTime,
                               @Param("toTime") Instant toTime,
                               Pageable pageable);
}
