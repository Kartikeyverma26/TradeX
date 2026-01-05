package com.tradex.config;

import com.tradex.entity.User;
import com.tradex.repository.UserRepository;
import com.tradex.service.LoginActivityService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

public class AccountStatusFilter extends OncePerRequestFilter {
    private final UserRepository userRepository;
    private final LoginActivityService loginActivityService;

    public AccountStatusFilter(UserRepository userRepository, LoginActivityService loginActivityService) {
        this.userRepository = userRepository;
        this.loginActivityService = loginActivityService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !"anonymousUser".equals(authentication.getName())) {
            User user = userRepository.findByEmail(authentication.getName()).orElse(null);
            String requestPath = request.getRequestURI().substring(request.getContextPath().length());
            boolean adminRequest = requestPath.equals("/api/admin") || requestPath.startsWith("/api/admin/");
            boolean administrator = user != null && "ADMIN".equalsIgnoreCase(user.getRole());
            if (user == null || !user.isActive()) {
                SecurityContextHolder.clearContext();
                var session = request.getSession(false);
                if (session != null) {
                    Object reference = session.getAttribute("TRADEX_LOGIN_ACTIVITY_REFERENCE");
                    if (reference instanceof String value) loginActivityService.recordLogout(value);
                    session.invalidate();
                }
                response.sendError(HttpServletResponse.SC_FORBIDDEN, "Account is deactivated");
                return;
            }
            if (adminRequest && !administrator) {
                response.sendError(HttpServletResponse.SC_FORBIDDEN, "Administrator role required");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
