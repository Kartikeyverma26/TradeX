package com.tradex.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "admin_audit", indexes = @Index(name = "idx_admin_audit_time", columnList = "created_at"))
public class AdminAudit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "actor_email", nullable = false, length = 255)
    private String actorEmail;

    @Column(name = "action_name", nullable = false, length = 80)
    private String action;

    @Column(name = "target_user_id")
    private Long targetUserId;

    @Column(nullable = false, length = 500)
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public AdminAudit() {}
    public AdminAudit(String actorEmail, String action, Long targetUserId, String description) {
        this.actorEmail = actorEmail;
        this.action = action;
        this.targetUserId = targetUserId;
        this.description = description;
    }
    public Long getId() { return id; }
    public String getActorEmail() { return actorEmail; }
    public String getAction() { return action; }
    public Long getTargetUserId() { return targetUserId; }
    public String getDescription() { return description; }
    public Instant getCreatedAt() { return createdAt; }
}
