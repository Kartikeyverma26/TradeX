package com.tradex.config;

import com.tradex.entity.User;
import com.tradex.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {
    @Bean
    public CommandLineRunner initializeAdmin(UserRepository userRepository,
                                             PasswordEncoder passwordEncoder,
                                             @Value("${app.admin.email}") String email,
                                             @Value("${app.admin.password}") String password) {
        return args -> {
            String normalized = email.trim().toLowerCase();
            if (userRepository.existsByEmail(normalized)) {
                return;
            }
            User admin = new User();
            admin.setName("TradeX Admin");
            admin.setEmail(normalized);
            admin.setPasswordHash(passwordEncoder.encode(password));
            admin.setRole("ADMIN");
            admin.setVerified(true);
            userRepository.save(admin);
        };
    }
}
