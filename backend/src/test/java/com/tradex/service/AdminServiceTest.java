package com.tradex.service;

import com.tradex.entity.AdminAudit;
import com.tradex.entity.User;
import com.tradex.exception.ApiException;
import com.tradex.repository.AdminAuditRepository;
import com.tradex.repository.LoginActivityRepository;
import com.tradex.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {
    @Mock UserRepository userRepository;
    @Mock LoginActivityRepository activityRepository;
    @Mock AdminAuditRepository auditRepository;
    @InjectMocks AdminService adminService;

    @Test
    void refusesDemotionOfLastActiveAdministrator() {
        User admin = new User();
        admin.setId(7L);
        admin.setEmail("admin@example.com");
        admin.setRole("ADMIN");
        admin.setActive(true);
        when(userRepository.lockAdministrators()).thenReturn(List.of(admin));
        when(userRepository.findById(7L)).thenReturn(Optional.of(admin));

        ApiException error = assertThrows(ApiException.class,
                () -> adminService.updateRole(7L, "MANAGER", "admin@example.com"));

        assertEquals(409, error.getStatus().value());
        verify(auditRepository, never()).save(any(AdminAudit.class));
        assertEquals("ADMIN", admin.getRole());
    }

    @Test
    void refusesDeactivationOfLastActiveAdministrator() {
        User admin = new User();
        admin.setId(9L);
        admin.setEmail("admin@example.com");
        admin.setRole("ADMIN");
        admin.setActive(true);
        when(userRepository.lockAdministrators()).thenReturn(List.of(admin));
        when(userRepository.findById(9L)).thenReturn(Optional.of(admin));

        ApiException error = assertThrows(ApiException.class,
                () -> adminService.updateStatus(9L, false, "admin@example.com"));

        assertEquals(409, error.getStatus().value());
        verify(auditRepository, never()).save(any(AdminAudit.class));
        assertTrue(admin.isActive());
    }

    @Test
    void userResponseDoesNotExposePasswordHash() {
        User user = new User();
        user.setId(3L);
        user.setName("Sample Staff");
        user.setEmail("staff@example.com");
        user.setPasswordHash("sensitive-hash");
        user.setRole("USER");

        var response = com.tradex.dto.AdminUserResponse.from(user);

        assertEquals("STAFF", response.role());
        assertFalse(java.util.Arrays.stream(response.getClass().getRecordComponents())
                .anyMatch(component -> component.getName().toLowerCase().contains("password")));
    }
}
