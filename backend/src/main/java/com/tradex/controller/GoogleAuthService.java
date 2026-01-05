package com.tradex.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradex.dto.GoogleProfile;
import com.tradex.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

@Service
public class GoogleAuthService {
    private static final String TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo?id_token=";
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final String clientId;

    public GoogleAuthService(@Value("${app.google.client-id:}") String clientId,
                             ObjectMapper objectMapper) {
        this.clientId = clientId;
        this.httpClient = HttpClient.newHttpClient();
        this.objectMapper = objectMapper;
    }

    public GoogleProfile verify(String credential) {
        if (clientId == null || clientId.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Google sign-in is not configured on the server");
        }
        try {
            URI uri = URI.create(TOKEN_INFO_URL
                    + URLEncoder.encode(credential, StandardCharsets.UTF_8));
            HttpRequest request = HttpRequest.newBuilder(uri)
                    .header("Accept", "application/json")
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid Google credential");
            }

            JsonNode payload = objectMapper.readTree(response.body());
            String issuer = payload.path("iss").asText();
            boolean validIssuer = "accounts.google.com".equals(issuer)
                    || "https://accounts.google.com".equals(issuer);
            if (!validIssuer
                    || !clientId.equals(payload.path("aud").asText())
                    || !"true".equals(payload.path("email_verified").asText())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED,
                        "Google credential does not match this application");
            }
            String email = payload.path("email").asText();
            if (email.isBlank()) {
                throw new ApiException(HttpStatus.UNAUTHORIZED,
                        "Google account email is not verified");
            }
            String name = payload.path("name").asText();
            if (name.isBlank()) {
                name = email;
            }
            return new GoogleProfile(name, email);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unable to verify Google credential");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unable to verify Google credential");
        }
    }

}
