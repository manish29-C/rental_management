package com.escaperentals.backend.dto.response;

import com.escaperentals.backend.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String profileImage;
    private Role role;
    private Boolean isVerified;
    private Boolean isActive;
    private String businessName;
    private String businessDescription;
    private LocalDateTime createdAt;
}
