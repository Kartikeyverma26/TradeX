package com.tradex.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "login_activity", indexes = {
        @Index(name = "idx_login_activity_time", columnList = "login_at"),
        @Index(name = "idx_login_activity_email", columnList = "user_email")
})
public class LoginActivity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false, length = 255)
    private String userEmail;

    @Column(name = "login_at", nullable = false, updatable = false)
    private Instant loginAt = Instant.now();

    @Column(nullable = false)
    private boolean successful;

    @Column(name = "logout_at")
    private Instant logoutAt;

    @Column(name = "session_reference", unique = true, length = 36)
    private String sessionReference;

    public Long getId() { return id; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public Instant getLoginAt() { return loginAt; }
    public void setLoginAt(Instant loginAt) { this.loginAt = loginAt; }
    public boolean isSuccessful() { return successful; }
    public void setSuccessful(boolean successful) { this.successful = successful; }
    public Instant getLogoutAt() { return logoutAt; }
    public void setLogoutAt(Instant logoutAt) { this.logoutAt = logoutAt; }
    public void setSessionReference(String sessionReference) { this.sessionReference = sessionReference; }
    @Transient
    public String getSessionStatus() {
        if (!successful) return "FAILED";
        return logoutAt == null ? "OPEN" : "CLOSED";
    }
}
