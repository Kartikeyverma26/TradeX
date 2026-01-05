package com.tradex.service;

import com.tradex.dto.AdminUserResponse;
import com.tradex.entity.AdminAudit;
import com.tradex.entity.LoginActivity;
import com.tradex.entity.User;
import com.tradex.exception.ApiException;
import com.tradex.repository.AdminAuditRepository;
import com.tradex.repository.LoginActivityRepository;
import com.tradex.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AdminService {
    private static final List<String> ROLES = List.of("ADMIN", "MANAGER", "STAFF");
    private final UserRepository userRepository;
    private final LoginActivityRepository activityRepository;
    private final AdminAuditRepository auditRepository;

    public AdminService(UserRepository userRepository, LoginActivityRepository activityRepository,
                        AdminAuditRepository auditRepository) {
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
        this.auditRepository = auditRepository;
    }

    public Map<String, Long> statistics() {
        Instant now = Instant.now();
        return Map.of(
                "totalUsers", userRepository.count(),
                "activeUsers", userRepository.countByActiveTrue(),
                "newRegistrations", userRepository.countByCreatedAtAfter(now.minusSeconds(30L * 24 * 60 * 60)),
                "verifiedUsers", userRepository.countByVerifiedTrue(),
                "totalAdministrators", userRepository.countByRole("ADMIN"),
                "totalManagers", userRepository.countByRole("MANAGER"),
                "totalStaff", userRepository.countByRoleIn(List.of("STAFF", "USER")),
                "recentLogins", activityRepository.countBySuccessfulTrueAndLoginAtAfter(now.minusSeconds(24 * 60 * 60))
        );
    }

    public Page<AdminUserResponse> users(String search, String role, Boolean active, Pageable pageable) {
        String normalizedRole = role == null || role.isBlank() ? null : role.trim().toUpperCase(Locale.ROOT);
        if (normalizedRole != null && !ROLES.contains(normalizedRole)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Role must be ADMIN, MANAGER, or STAFF");
        }
        String normalizedSearch = search == null || search.isBlank() ? null : search.trim();
        return userRepository.search(normalizedSearch, normalizedRole, active, pageable).map(AdminUserResponse::from);
    }

    public AdminUserResponse user(long id) {
        return AdminUserResponse.from(requireUser(id));
    }

    @Transactional
    public AdminUserResponse updateRole(long id, String role, String actorEmail) {
        String nextRole = role == null ? "" : role.trim().toUpperCase(Locale.ROOT);
        if (!ROLES.contains(nextRole)) throw new ApiException(HttpStatus.BAD_REQUEST, "Role must be ADMIN, MANAGER, or STAFF");
        List<User> administrators = userRepository.lockAdministrators().stream().filter(User::isActive).toList();
        User user = requireUser(id);
        String currentRole = "USER".equalsIgnoreCase(user.getRole()) ? "STAFF" : user.getRole();
        if ("ADMIN".equals(currentRole) && !"ADMIN".equals(nextRole) && administrators.size() <= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "The last active administrator cannot be demoted");
        }
        if (!currentRole.equals(nextRole)) {
            user.setRole(nextRole);
            auditRepository.save(new AdminAudit(actorEmail, "ROLE_CHANGED", id,
                    "Changed role from " + currentRole + " to " + nextRole));
        }
        return AdminUserResponse.from(user);
    }

    @Transactional
    public AdminUserResponse updateStatus(long id, boolean active, String actorEmail) {
        List<User> administrators = userRepository.lockAdministrators().stream().filter(User::isActive).toList();
        User user = requireUser(id);
        if (!active && user.isActive() && "ADMIN".equalsIgnoreCase(user.getRole()) && administrators.size() <= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "The last active administrator cannot be deactivated");
        }
        if (user.isActive() != active) {
            user.setActive(active);
            auditRepository.save(new AdminAudit(actorEmail, active ? "ACCOUNT_ACTIVATED" : "ACCOUNT_DEACTIVATED",
                    id, (active ? "Activated" : "Deactivated") + " account for " + user.getEmail()));
        }
        return AdminUserResponse.from(user);
    }

    public Page<LoginActivity> activities(String search, LocalDate from, LocalDate to, Pageable pageable) {
        if (from != null && to != null && to.isBefore(from)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End date must be on or after start date");
        }
        Instant fromTime = from == null ? null : from.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant toTime = to == null ? null : to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        String email = search == null || search.isBlank() ? null : search.trim();
        return activityRepository.search(email, fromTime, toTime, pageable);
    }

    public List<AdminUserResponse> allUsersForExport() {
        return userRepository.findAll().stream().map(AdminUserResponse::from).toList();
    }

    public Page<AdminAudit> audit(Pageable pageable) {
        return auditRepository.findAll(pageable);
    }

    private User requireUser(long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
