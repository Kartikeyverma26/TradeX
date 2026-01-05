package com.tradex.dto;

import com.tradex.entity.User;

import java.time.Instant;

public record AdminUserResponse(Long id, String name, String email, String role,
                                boolean active, boolean verified,
                                Instant createdAt, Instant lastLoginAt) {
    public static AdminUserResponse from(User user) {
        String role = "USER".equalsIgnoreCase(user.getRole()) ? "STAFF" : user.getRole();
        return new AdminUserResponse(user.getId(), user.getName(), user.getEmail(), role,
                user.isActive(), user.isVerified(), user.getCreatedAt(), user.getLastLoginAt());
    }
}
