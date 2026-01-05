package com.tradex.repository;

import com.tradex.entity.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Collection;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByActiveTrue();
    long countByVerifiedTrue();
    long countByRole(String role);
    long countByRoleIn(Collection<String> roles);
    long countByCreatedAtAfter(Instant since);

    @Query("select u from User u where " +
            "(:search is null or lower(u.name) like lower(concat('%', :search, '%')) or " +
            "lower(u.email) like lower(concat('%', :search, '%'))) and " +
            "(:role is null or (:role = 'STAFF' and u.role in ('STAFF', 'USER')) or u.role = :role) and " +
            "(:active is null or u.active = :active)")
    Page<User> search(@Param("search") String search, @Param("role") String role,
                      @Param("active") Boolean active, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.role = 'ADMIN'")
    List<User> lockAdministrators();
}
