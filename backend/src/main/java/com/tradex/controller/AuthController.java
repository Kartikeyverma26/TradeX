package com.tradex.controller;

import com.tradex.dto.AuthResponse;
import com.tradex.dto.GoogleLoginRequest;
import com.tradex.dto.GoogleProfile;
import com.tradex.dto.LoginRequest;
import com.tradex.dto.RegisterRequest;
import com.tradex.entity.User;
import com.tradex.exception.ApiException;
import com.tradex.service.UserService;
import com.tradex.service.LoginActivityService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String LOGIN_ACTIVITY_REFERENCE = "TRADEX_LOGIN_ACTIVITY_REFERENCE";
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final GoogleAuthService googleAuthService;
    private final LoginActivityService loginActivityService;

    public AuthController(UserService userService, PasswordEncoder passwordEncoder,
                          AuthenticationManager authenticationManager,
                          UserDetailsService userDetailsService,
                          GoogleAuthService googleAuthService,
                          LoginActivityService loginActivityService) {
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.googleAuthService = googleAuthService;
        this.loginActivityService = loginActivityService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request,
                                                  HttpServletRequest httpRequest) {
        AuthResponse response = userService.register(request);
        authenticate(response.email(), request.password(), httpRequest);
        httpRequest.getSession(true).setAttribute(LOGIN_ACTIVITY_REFERENCE, loginActivityService.recordSuccess(response.email()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request,
                                              HttpServletRequest httpRequest) {
        User user;
        try {
            user = userService.findByEmail(request.email());
            if (!user.isActive()) throw new ApiException(HttpStatus.FORBIDDEN, "This account is deactivated");
            if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
            }
        } catch (ApiException error) {
            loginActivityService.recordFailure(request.email());
            throw error;
        }
        authenticate(user.getEmail(), request.password(), httpRequest);
        httpRequest.getSession(true).setAttribute(LOGIN_ACTIVITY_REFERENCE, loginActivityService.recordSuccess(user.getEmail()));
        return ResponseEntity.ok(userService.response(user));
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest request,
                                                    HttpServletRequest httpRequest) {
        GoogleProfile profile = googleAuthService.verify(request.credential());
        AuthResponse response = userService.registerOrFindGoogleUser(profile.name(), profile.email());
        authenticatePrincipal(response.email(), httpRequest);
        httpRequest.getSession(true).setAttribute(LOGIN_ACTIVITY_REFERENCE, loginActivityService.recordSuccess(response.email()));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User user = userService.findByEmail(authentication.getName());
        return ResponseEntity.ok(userService.response(user));
    }

    private void authenticate(String email, String password, HttpServletRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password));
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        request.getSession(true).setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
    }

    private void authenticatePrincipal(String email, HttpServletRequest request) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities());
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        request.getSession(true).setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
    }
}
