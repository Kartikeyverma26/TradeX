package com.tradex.dto;

import jakarta.validation.constraints.NotBlank;

public record AdminRoleUpdateRequest(@NotBlank String role) {}
