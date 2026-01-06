package com.tradex;

import com.tradex.entity.User;
import com.tradex.controller.AdminController;
import com.tradex.service.AdminService;
import com.tradex.service.LoginActivityService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageRequest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipInputStream;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Transactional
class AdminContextTest {
    @Autowired AdminService adminService;
    @Autowired com.tradex.repository.UserRepository userRepository;
    @Autowired MockMvc mockMvc;
    @Autowired LoginActivityService loginActivityService;
    @Autowired AdminController adminController;

    @Test
    void adminStatsAndUserSearchReadDatabaseRows() {
        User staff = new User();
        staff.setName("Morgan Sample");
        staff.setEmail("morgan@example.test");
        staff.setPasswordHash("test-only-hash");
        staff.setRole("STAFF");
        userRepository.save(staff);

        var stats = adminService.statistics();
        var users = adminService.users("morgan", "STAFF", true, PageRequest.of(0, 10));

        assertEquals(2L, stats.get("totalUsers"));
        assertEquals(1L, stats.get("totalAdministrators"));
        assertEquals(1, users.getTotalElements());
        assertEquals("morgan@example.test", users.getContent().getFirst().email());
    }

    @Test
    void adminApiRequiresAdministratorRole() throws Exception {
        User staff = new User();
        staff.setName("Role Check");
        staff.setEmail("role-check@example.test");
        staff.setPasswordHash("test-only-hash");
        staff.setRole("STAFF");
        userRepository.save(staff);

        mockMvc.perform(get("/api/admin/stats").session(session("admin@example.com", "ROLE_ADMIN")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/stats").session(session(staff.getEmail(), "ROLE_STAFF")))
                .andExpect(status().isForbidden());
    }

    @Test
    void deactivatedAccountCannotReuseAnExistingSession() throws Exception {
        User staff = new User();
        staff.setName("Disabled Staff");
        staff.setEmail("disabled@example.test");
        staff.setPasswordHash("test-only-hash");
        staff.setRole("STAFF");
        staff.setActive(false);
        userRepository.save(staff);

        mockMvc.perform(get("/api/products").session(session(staff.getEmail(), "ROLE_STAFF")))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginActivityStoresLoginAndLogoutTimestampsWithoutSessionTokens() {
        String reference = loginActivityService.recordSuccess("admin@example.com");
        assertNotNull(reference);
        var activity = adminService.activities("admin@example.com", null, null, PageRequest.of(0, 10))
                .getContent().getFirst();
        assertTrue(activity.isSuccessful());
        assertEquals("OPEN", activity.getSessionStatus());

        loginActivityService.recordLogout(reference);

        var closed = adminService.activities("admin@example.com", null, null, PageRequest.of(0, 10))
                .getContent().getFirst();
        assertNotNull(closed.getLogoutAt());
        assertEquals("CLOSED", closed.getSessionStatus());
    }

    @Test
    void excelExportIsAWorkbookAndContainsNoPasswordFields() throws Exception {
        byte[] workbook = adminController.usersExcel().getBody();
        assertNotNull(workbook);
        StringBuilder sheetXml = new StringBuilder();
        boolean foundSheet = false;
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(workbook), StandardCharsets.UTF_8)) {
            for (var entry = zip.getNextEntry(); entry != null; entry = zip.getNextEntry()) {
                if ("xl/worksheets/sheet1.xml".equals(entry.getName())) {
                    foundSheet = true;
                    sheetXml.append(new String(zip.readAllBytes(), StandardCharsets.UTF_8));
                }
            }
        }
        assertTrue(foundSheet);
        assertTrue(sheetXml.toString().contains("Email Address"));
        assertFalse(sheetXml.toString().toLowerCase().contains("password"));
    }

    private MockHttpSession session(String email, String authority) {
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(new UsernamePasswordAuthenticationToken(email, "not-a-password",
                List.of(new SimpleGrantedAuthority(authority))));
        MockHttpSession session = new MockHttpSession();
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
        return session;
    }
}
