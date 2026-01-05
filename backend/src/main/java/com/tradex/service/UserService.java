package com.tradex.service;

import com.tradex.dto.AuthResponse;
import com.tradex.dto.RegisterRequest;
import com.tradex.entity.User;
import com.tradex.exception.ApiException;
import com.tradex.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole("STAFF");
        return response(userRepository.save(user));
    }

    public AuthResponse registerOrFindGoogleUser(String name, String email) {
        String normalizedEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail).orElseGet(() -> {
            User newUser = new User();
            newUser.setName(name.trim());
            newUser.setEmail(normalizedEmail);
            newUser.setPasswordHash(passwordEncoder.encode(java.util.UUID.randomUUID().toString()));
            newUser.setRole("STAFF");
            newUser.setVerified(true);
            return userRepository.save(newUser);
        });
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account is deactivated");
        }
        if (!user.isVerified()) {
            user.setVerified(true);
            user = userRepository.save(user);
        }
        return response(user);
    }

    public AuthResponse response(User user) {
        String role = "USER".equalsIgnoreCase(user.getRole()) ? "STAFF" : user.getRole();
        return new AuthResponse(user.getId(), user.getName(), user.getEmail(), role);
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
    }
}
