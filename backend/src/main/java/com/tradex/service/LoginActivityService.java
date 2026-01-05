package com.tradex.service;

import com.tradex.entity.LoginActivity;
import com.tradex.entity.User;
import com.tradex.repository.LoginActivityRepository;
import com.tradex.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Service
public class LoginActivityService {
    private final LoginActivityRepository activityRepository;
    private final UserRepository userRepository;

    public LoginActivityService(LoginActivityRepository activityRepository, UserRepository userRepository) {
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public String recordSuccess(String email) {
        String normalized = normalize(email);
        User user = userRepository.findByEmail(normalized).orElse(null);
        if (user == null || !user.isActive()) return null;
        user.setLastLoginAt(Instant.now());
        String reference = UUID.randomUUID().toString();
        LoginActivity activity = activity(normalized, true);
        activity.setSessionReference(reference);
        activityRepository.save(activity);
        return reference;
    }

    public void recordFailure(String email) {
        activityRepository.save(activity(normalize(email), false));
    }

    @Transactional
    public void recordLogout(String sessionReference) {
        if (sessionReference == null) return;
        activityRepository.findBySessionReference(sessionReference)
                .ifPresent(activity -> {
                    activity.setLogoutAt(Instant.now());
                    activityRepository.save(activity);
                });
    }

    private LoginActivity activity(String email, boolean success) {
        LoginActivity activity = new LoginActivity();
        activity.setUserEmail(email);
        activity.setSuccessful(success);
        activity.setLoginAt(Instant.now());
        return activity;
    }

    private String normalize(String email) {
        return email == null ? "unknown" : email.trim().toLowerCase(Locale.ROOT);
    }
}
