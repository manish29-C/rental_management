package com.escaperentals.backend.dto.response;

import com.escaperentals.backend.enums.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String tokenType;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;
    private Boolean isVerified;
    private String profileImage;
}
